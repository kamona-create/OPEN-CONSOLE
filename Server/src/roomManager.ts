import { randomUUID } from 'node:crypto'
import type { Server, Socket } from 'socket.io'
import type {
  ClientToServerEvents,
  ErrorCode,
  GameId,
  Lang,
  PhoneView,
  PublicPlayer,
  RoomSummary,
  ScreenView,
  ServerToClientEvents,
} from '../../shared/types.ts'
import { createDrawGuess } from './games/drawguess.ts'
import { createFastio } from './games/fastio.ts'
import { createImposter } from './games/imposter.ts'
import type { GameRuntime, Player, Room } from './types.ts'
import { clampName, makeCode } from './util.ts'

type SocketData = {
  role?: 'screen' | 'player'
  code?: string
  playerId?: string
}

type GameServer = Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>
type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>

const MIN_PLAYERS: Record<GameId, number> = {
  imposter: 3,
  fastio: 2,
  drawguess: 2,
}

const MAX_PLAYERS = 12
const DISCONNECT_GRACE_MS = 120_000
const EMPTY_ROOM_TTL_MS = 10 * 60_000

export function attachRoomManager(io: GameServer): void {
  const rooms = new Map<string, Room>()

  function notice(socket: GameSocket, code: ErrorCode): void {
    socket.emit('notice', { code })
  }

  function summary(room: Room): RoomSummary {
    const players: PublicPlayer[] = room.players.map((player) => ({
      id: player.id,
      name: player.name,
      isHost: player.id === room.hostId,
      isReady: player.isReady,
      connected: player.connected,
      score: player.score,
    }))
    return {
      code: room.code,
      gameId: room.gameId,
      phase: room.phase,
      lang: room.lang,
      hostId: room.hostId,
      players,
    }
  }

  function broadcast(room: Room): void {
    const base = summary(room)

    if (room.screenSocketId) {
      const screenSocket = io.sockets.sockets.get(room.screenSocketId)
      const view: ScreenView = {
        ...base,
        game: room.game ? room.game.screen() : null,
      }
      screenSocket?.emit('screen:view', view)
    }

    for (const player of room.players) {
      if (!player.socketId) continue
      const playerSocket = io.sockets.sockets.get(player.socketId)
      if (!playerSocket) continue
      const view: PhoneView = {
        ...base,
        meId: player.id,
        isHost: room.hostId === player.id,
        game: room.game ? room.game.phone(player.id) : null,
      }
      playerSocket.emit('phone:view', view)
    }
  }

  function toLobby(room: Room): void {
    if (room.game) {
      room.game.dispose()
      room.game = null
    }
    room.phase = 'lobby'
    for (const player of room.players) {
      player.score = 0
      player.isReady = false
    }
    broadcast(room)
  }

  function buildRuntime(room: Room): GameRuntime {
    const ctx = { broadcast, toLobby }
    switch (room.gameId) {
      case 'imposter':
        return createImposter(room, ctx)
      case 'fastio':
        return createFastio(room, ctx)
      case 'drawguess':
        return createDrawGuess(room, ctx)
      default:
        return createFastio(room, ctx)
    }
  }

  function uniqueCode(): string {
    for (let i = 0; i < 40; i += 1) {
      const code = makeCode(4)
      if (!rooms.has(code)) return code
    }
    return makeCode(5)
  }

  function uniqueName(room: Room, wanted: string): string {
    const lower = wanted.toLowerCase()
    const exists = room.players.some((player) => player.name.toLowerCase() === lower)
    if (!exists) return wanted
    for (let i = 2; i < 99; i += 1) {
      const candidate = `${wanted.slice(0, 13)} ${i}`
      const taken = room.players.some((player) => player.name.toLowerCase() === candidate.toLowerCase())
      if (!taken) return candidate
    }
    return `${wanted.slice(0, 10)} ${Math.floor(Math.random() * 90) + 10}`
  }

  function connectedCount(room: Room): number {
    return room.players.filter((player) => player.connected).length
  }

  function ensureHost(room: Room): void {
    if (room.hostId && room.players.some((player) => player.id === room.hostId)) return
    const next = room.players.find((player) => player.connected) ?? room.players[0] ?? null
    room.hostId = next?.id ?? null
  }

  function deleteRoom(room: Room): void {
    room.game?.dispose()
    rooms.delete(room.code)
  }



  function roomForSocket(socket: GameSocket): Room | undefined {
    const code = socket.data.code
    if (!code) return undefined
    return rooms.get(code)
  }

  function attachScreen(socket: GameSocket, room: Room): void {
    const currentCode = socket.data.code
    if (currentCode && currentCode !== room.code) {
      leaveCurrent(socket)
    }
    // if this socket was a player in same room, ignore (shouldn't happen)
    if (room.screenSocketId && room.screenSocketId !== socket.id) {
      const old = io.sockets.sockets.get(room.screenSocketId)
      if (old && old.id !== socket.id) {
        old.leave(room.code)
        old.data.code = undefined
        old.data.role = undefined
      }
    }
    room.screenSocketId = socket.id
    room.screenSeenAt = Date.now()
    socket.data.role = 'screen'
    socket.data.code = room.code
    socket.data.playerId = undefined
    void socket.join(room.code)
  }

  function leaveCurrent(socket: GameSocket): void {
    const room = roomForSocket(socket)
    if (!room) {
      socket.data.role = undefined
      socket.data.code = undefined
      socket.data.playerId = undefined
      return
    }

    if (socket.data.role === 'screen' && room.screenSocketId === socket.id) {
      void socket.leave(room.code)
      room.screenSocketId = null
      room.screenSeenAt = Date.now()
      socket.data.role = undefined
      socket.data.code = undefined
      // keep room alive for reconnect / players still there
      if (connectedCount(room) === 0) {
        // give screen a chance to reconnect; sweep will clean up
      }
      return
    }

    if (socket.data.role === 'player' && socket.data.playerId) {
      void socket.leave(room.code)
      removePlayer(room, socket.data.playerId)
      socket.data.role = undefined
      socket.data.code = undefined
      socket.data.playerId = undefined
    }
  }

  function removePlayer(room: Room, playerId: string): void {
    const index = room.players.findIndex((player) => player.id === playerId)
    if (index < 0) return
    const [removed] = room.players.splice(index, 1)
    if (removed?.socketId) {
      const socket = io.sockets.sockets.get(removed.socketId)
      if (socket && socket.data.playerId === playerId) {
        socket.leave(room.code)
        socket.data.role = undefined
        socket.data.code = undefined
        socket.data.playerId = undefined
      }
    }

    if (room.hostId === playerId) {
      ensureHost(room)
    }

    if (room.players.length === 0) {
      // No players left: close the room (screen will get room:closed).
      io.to(room.code).emit('room:closed')
      const screenSocket = room.screenSocketId ? io.sockets.sockets.get(room.screenSocketId) : undefined
      if (screenSocket) {
        screenSocket.leave(room.code)
        screenSocket.data.code = undefined
        screenSocket.data.role = undefined
      }
      deleteRoom(room)
      return
    }

    if (room.game) {
      room.game.playersChanged()
    } else {
      broadcast(room)
    }
  }

  function startGame(room: Room, socket: GameSocket): void {
    if (socket.data.role !== 'player' || !socket.data.playerId) return
    if (room.hostId !== socket.data.playerId) {
      notice(socket, 'onlyHost')
      return
    }
    if (room.phase !== 'lobby') return
    if (!room.gameId) {
      notice(socket, 'gameNotSelected')
      return
    }
    const min = MIN_PLAYERS[room.gameId]
    if (connectedCount(room) < min) {
      notice(socket, 'needPlayers')
      return
    }

    room.phase = 'playing'
    for (const player of room.players) {
      player.score = 0
      player.isReady = false
    }
    room.game = buildRuntime(room)
    room.game.begin?.()
    if (!room.game.begin) broadcast(room)
  }

  io.on('connection', (socket) => {
    socket.on('room:create', (payload, ack) => {
      if (typeof ack !== 'function') return
      const lang: Lang = payload?.lang === 'ar' ? 'ar' : 'en'
      const token = typeof payload?.token === 'string' ? payload.token : undefined

      if (token) {
        const existing = [...rooms.values()].find((room) => room.screenToken === token)
        if (existing) {
          attachScreen(socket, existing)
          ack({ ok: true, code: existing.code, token: existing.screenToken })
          broadcast(existing)
          return
        }
      }

      const code = uniqueCode()
      const room: Room = {
        code,
        screenToken: randomUUID(),
        screenSocketId: null,
        screenSeenAt: Date.now(),
        lang,
        gameId: null,
        phase: 'lobby',
        hostId: null,
        players: [],
        game: null,
        createdAt: Date.now(),
      }
      rooms.set(code, room)
      attachScreen(socket, room)
      ack({ ok: true, code, token: room.screenToken })
      broadcast(room)
    })

    socket.on('screen:rejoin', (payload, ack) => {
      if (typeof ack !== 'function') return
      const code = String(payload?.code ?? '').toUpperCase().trim()
      const token = String(payload?.token ?? '')
      const room = rooms.get(code)
      if (!room || room.screenToken !== token) {
        ack({ ok: false, error: 'roomNotFound' })
        return
      }
      attachScreen(socket, room)
      ack({ ok: true, code: room.code })
      broadcast(room)
    })

    socket.on('room:join', (payload, ack) => {
      if (typeof ack !== 'function') return
      const code = String(payload?.code ?? '').toUpperCase().trim()
      const room = rooms.get(code)
      if (!room) {
        ack({ ok: false, error: 'roomNotFound' })
        return
      }

      const token = typeof payload?.token === 'string' ? payload.token : undefined
      if (token) {
        const existing = room.players.find((player) => player.token === token)
        if (existing) {
          // rejoin (even if game in progress)
          const currentCode = socket.data.code
          if (currentCode && currentCode !== room.code) leaveCurrent(socket)
          existing.connected = true
          existing.disconnectedAt = null
          existing.socketId = socket.id
          socket.data.role = 'player'
          socket.data.code = room.code
          socket.data.playerId = existing.id
          void socket.join(room.code)
          ack({ ok: true, code: room.code, playerId: existing.id, token: existing.token })
          if (room.game) room.game.playersChanged()
          else broadcast(room)
          return
        }
      }

      if (room.phase !== 'lobby') {
        ack({ ok: false, error: 'gameInProgress' })
        return
      }
      if (room.players.length >= MAX_PLAYERS) {
        ack({ ok: false, error: 'roomFull' })
        return
      }

      const name = clampName(String(payload?.name ?? ''))
      if (name.length < 1) {
        ack({ ok: false, error: 'invalidName' })
        return
      }

      const currentCode = socket.data.code
      if (currentCode && currentCode !== room.code) leaveCurrent(socket)

      const player: Player = {
        id: randomUUID(),
        token: randomUUID(),
        name: uniqueName(room, name),
        isHost: room.hostId === null,
        isReady: false,
        connected: true,
        score: 0,
        socketId: socket.id,
        disconnectedAt: null,
      }
      room.players.push(player)
      if (room.hostId === null) room.hostId = player.id

      socket.data.role = 'player'
      socket.data.code = room.code
      socket.data.playerId = player.id
      void socket.join(room.code)

      ack({ ok: true, code: room.code, playerId: player.id, token: player.token })
      broadcast(room)
    })

    socket.on('room:leave', () => {
      leaveCurrent(socket)
    })

    socket.on('room:setGame', (payload) => {
      const room = roomForSocket(socket)
      if (!room || room.phase !== 'lobby') return
      if (socket.data.role !== 'player' || socket.data.playerId !== room.hostId) {
        notice(socket, 'onlyHost')
        return
      }
      const gameId = payload?.gameId
      if (gameId !== 'imposter' && gameId !== 'fastio' && gameId !== 'drawguess') return
      room.gameId = gameId
      broadcast(room)
    })

    socket.on('room:setLang', (payload) => {
      const room = roomForSocket(socket)
      if (!room || room.phase !== 'lobby') return
      if (socket.data.role !== 'player' || socket.data.playerId !== room.hostId) return
      room.lang = payload?.lang === 'ar' ? 'ar' : 'en'
      broadcast(room)
    })

    socket.on('player:ready', (payload) => {
      const room = roomForSocket(socket)
      if (!room || room.phase !== 'lobby') return
      if (socket.data.role !== 'player' || !socket.data.playerId) return
      const player = room.players.find((entry) => entry.id === socket.data.playerId)
      if (!player) return
      player.isReady = payload?.ready === true
      broadcast(room)
    })

    socket.on('game:start', () => {
      const room = roomForSocket(socket)
      if (!room) return
      startGame(room, socket)
    })

    socket.on('game:action', (payload) => {
      const room = roomForSocket(socket)
      if (!room || room.phase !== 'playing' || !room.game) return
      if (socket.data.role !== 'player' || !socket.data.playerId) return
      const player = room.players.find((entry) => entry.id === socket.data.playerId)
      if (!player || !player.connected) return
      try {
        room.game.action(player.id, payload)
      } catch (err) {
        console.error('[game:action]', err)
      }
    })

    socket.on('room:lobby', () => {
      const room = roomForSocket(socket)
      if (!room) return
      if (socket.data.role !== 'player' || socket.data.playerId !== room.hostId) {
        notice(socket, 'onlyHost')
        return
      }
      toLobby(room)
    })

    socket.on('disconnect', () => {
      const room = roomForSocket(socket)
      if (!room) return

      if (socket.data.role === 'screen' && room.screenSocketId === socket.id) {
        room.screenSocketId = null
        room.screenSeenAt = Date.now()
        return
      }

      if (socket.data.role === 'player' && socket.data.playerId) {
        const player = room.players.find((entry) => entry.id === socket.data.playerId)
        if (!player) return
        player.connected = false
        player.socketId = null
        player.disconnectedAt = Date.now()

        // If host disconnected, keep hostId (they may rejoin). Only reassign when removed.
        if (room.game) {
          room.game.playersChanged()
        } else {
          broadcast(room)
        }
      }
    })
  })

  const sweep = setInterval(() => {
    const now = Date.now()
    for (const room of [...rooms.values()]) {
      for (const player of [...room.players]) {
        if (!player.connected && player.disconnectedAt && now - player.disconnectedAt > DISCONNECT_GRACE_MS) {
          removePlayer(room, player.id)
        }
      }

      const current = rooms.get(room.code)
      if (!current) continue
      if (
        !current.screenSocketId &&
        connectedCount(current) === 0 &&
        now - current.screenSeenAt > EMPTY_ROOM_TTL_MS
      ) {
        deleteRoom(current)
      }
    }
  }, 30_000)
  sweep.unref()
}



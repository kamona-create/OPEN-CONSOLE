import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { io as connect, type Socket } from 'socket.io-client'
import type {
  ClientToServerEvents,
  PhoneView,
  ScreenView,
  ServerToClientEvents,
} from '../../shared/types.ts'
import { attachRoomManager } from '../src/roomManager.ts'

type C = Socket<ServerToClientEvents, ClientToServerEvents>

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function main() {
  const httpServer = createServer()
  const io = new Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>>(httpServer, {
    cors: { origin: true },
  })
  attachRoomManager(io)
  await new Promise<void>((resolve) => httpServer.listen(0, '127.0.0.1', resolve))
  const addr = httpServer.address()
  const port = typeof addr === 'object' && addr ? addr.port : 0
  const url = `http://127.0.0.1:${port}`

  const screen: C = connect(url, { transports: ['websocket'], forceNew: true })
  const host: C = connect(url, { transports: ['websocket'], forceNew: true })
  const guest: C = connect(url, { transports: ['websocket'], forceNew: true })

  let screenView: ScreenView | null = null
  let hostView: PhoneView | null = null
  let guestView: PhoneView | null = null
  screen.on('screen:view', (v) => {
    screenView = v
  })
  host.on('phone:view', (v) => {
    hostView = v
  })
  guest.on('phone:view', (v) => {
    guestView = v
  })

  await Promise.all(
    [screen, host, guest].map(
      (s) =>
        new Promise<void>((resolve) => {
          s.on('connect', () => resolve())
        }),
    ),
  )

  const created = await new Promise<{ ok: boolean; code?: string; token?: string; error?: string }>((resolve) => {
    screen.emit('room:create', { lang: 'en' }, (r) => resolve(r))
  })
  if (!created.ok || !created.code) throw new Error('create failed: ' + created.error)
  const code = created.code

  const joinedHost = await new Promise<{ ok: boolean; playerId?: string; token?: string; error?: string }>((resolve) => {
    host.emit('room:join', { code, name: 'Host', lang: 'en' }, (r) => resolve(r))
  })
  if (!joinedHost.ok) throw new Error('host join failed: ' + joinedHost.error)

  const joinedGuest = await new Promise<{ ok: boolean; playerId?: string; token?: string; error?: string }>((resolve) => {
    guest.emit('room:join', { code, name: 'Guest', lang: 'en' }, (r) => resolve(r))
  })
  if (!joinedGuest.ok) throw new Error('guest join failed: ' + joinedGuest.error)

  await wait(250)
  const sv1 = screenView as ScreenView | null
  const hv1 = hostView as PhoneView | null
  const gv1 = guestView as PhoneView | null
  if (!sv1 || sv1.code !== code) throw new Error('screen view missing')
  if (!hv1 || hv1.isHost !== true) throw new Error('host flag missing')
  if (!gv1 || gv1.isHost !== false) throw new Error('guest should not be host')
  if (sv1.players.length !== 2) throw new Error('player count wrong')

  // Fastio run
  host.emit('room:setGame', { gameId: 'fastio' })
  await wait(100)
  host.emit('game:start')
  await wait(350)
  const sv2 = screenView as ScreenView | null
  const hv2 = hostView as PhoneView | null
  if (!sv2?.game || sv2.game.kind !== 'fastio') throw new Error('fastio did not start')
  if (!hv2?.game || hv2.game.kind !== 'fastio') throw new Error('host did not receive fastio')
  host.emit('game:action', { type: 'fastio:answer', index: 0 })
  guest.emit('game:action', { type: 'fastio:answer', index: 1 })
  await wait(900)
  const sv2b = screenView as ScreenView | null
  if (!sv2b?.game || sv2b.game.kind !== 'fastio') throw new Error('fastio lost')
  if (!['question', 'reveal', 'final'].includes(sv2b.game.stage)) throw new Error('unexpected fastio stage')

  // back to lobby and test drawguess
  host.emit('room:lobby')
  await wait(150)
  host.emit('room:setGame', { gameId: 'drawguess' })
  await wait(100)
  host.emit('game:start')
  await wait(350)
  const sv3 = screenView as ScreenView | null
  if (!sv3?.game || sv3.game.kind !== 'drawguess') throw new Error('drawguess did not start')
  const drawerId = sv3.game.drawerId
  const drawer = drawerId === (hostView as PhoneView | null)?.meId ? host : guest
  const guesser = drawer === host ? guest : host
  drawer.emit('game:action', { type: 'draw:stroke', stroke: { color: '#111', width: 4, points: [[0.1, 0.1], [0.2, 0.2]] } })
  await wait(100)
  guesser.emit('game:action', { type: 'draw:guess', text: 'wrong guess' })
  await wait(150)
  const sv4 = screenView as ScreenView | null
  if (!sv4?.game || sv4.game.kind !== 'drawguess') throw new Error('drawguess lost')
  if (sv4.game.strokes.length < 1) throw new Error('stroke missing')
  if (sv4.game.guesses.length < 1) throw new Error('guess missing')

  // imposter
  host.emit('room:lobby')
  await wait(150)
  const guest2: C = connect(url, { transports: ['websocket'], forceNew: true })
  let guest2View: PhoneView | null = null
  guest2.on('phone:view', (v) => {
    guest2View = v
  })
  await new Promise<void>((resolve) => guest2.on('connect', () => resolve()))
  const j3 = await new Promise<{ ok: boolean; error?: string }>((resolve) => {
    guest2.emit('room:join', { code, name: 'Guest2', lang: 'en' }, (r) => resolve(r))
  })
  if (!j3.ok) throw new Error('guest2 join failed: ' + j3.error)
  await wait(120)
  host.emit('room:setGame', { gameId: 'imposter' })
  await wait(100)
  host.emit('game:start')
  await wait(350)
  const sv5 = screenView as ScreenView | null
  if (!sv5?.game || sv5.game.kind !== 'imposter') throw new Error('imposter did not start')
  host.emit('game:action', { type: 'imposter:seen' })
  guest.emit('game:action', { type: 'imposter:seen' })
  guest2.emit('game:action', { type: 'imposter:seen' })
  await wait(250)
  const sv6 = screenView as ScreenView | null
  if (!sv6?.game || sv6.game.kind !== 'imposter') throw new Error('imposter lost')
  if (sv6.game.stage !== 'discuss') throw new Error('imposter did not advance to discuss, got ' + sv6.game.stage)
  if (!guest2View) throw new Error('guest2 no view')

  console.log('SMOKE OK', { code, players: sv6.players.length, fastio: 'ok', draw: 'ok', imposter: 'ok' })

  screen.close()
  host.close()
  guest.close()
  guest2.close()
  await new Promise<void>((resolve) => io.close(() => resolve()))
  httpServer.close()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})

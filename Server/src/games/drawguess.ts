import { randomUUID } from 'node:crypto'
import type {
  DrawGuessEntry,
  DrawPhone,
  DrawScreen,
  DrawStage,
  GameAction,
  Stroke,
} from '../../../shared/types.ts'
import { DRAW_WORDS, tr, type Bilingual } from '../data/content.ts'
import { addScore, connectedPlayers, playerById, scoreRows } from '../gameUtils.ts'
import type { GameCtx, GameRuntime, Room } from '../types.ts'
import { normalize, pick } from '../util.ts'

const ROUNDS_PER_PLAYER = 2
const DRAW_MS = 90_000
const REVEAL_MS = 8_000
const MAX_STROKES = 600
const MAX_FEED = 50

export function createDrawGuess(room: Room, ctx: GameCtx): GameRuntime {
  const totalRounds = Math.max(2, room.players.length * ROUNDS_PER_PLAYER)

  let stage: DrawStage = 'drawing'
  let round = 0
  let drawerId = ''
  let wordEntry: Bilingual = pick(DRAW_WORDS)
  let strokes: Stroke[] = []
  let guesses: DrawGuessEntry[] = []
  const correctIds = new Set<string>()
  let endsAt: number | null = null
  let timer: ReturnType<typeof setTimeout> | null = null

  function clearTimer() {
    if (timer) clearTimeout(timer)
    timer = null
  }

  function arm(ms: number, next: () => void) {
    clearTimer()
    endsAt = Date.now() + ms
    timer = setTimeout(() => {
      timer = null
      endsAt = null
      next()
    }, ms)
  }

  function drawerName(): string {
    return playerById(room, drawerId)?.name ?? '—'
  }

  function guessers() {
    return connectedPlayers(room).filter((player) => player.id !== drawerId)
  }

  function startRound() {
    clearTimer()
    if (round >= totalRounds) {
      stage = 'final'
      endsAt = null
      ctx.broadcast(room)
      return
    }

    round += 1
    const players = room.players
    drawerId = players[(round - 1) % players.length]!.id
    wordEntry = pick(DRAW_WORDS)
    strokes = []
    guesses = []
    correctIds.clear()
    stage = 'drawing'
    arm(DRAW_MS, reveal)
    ctx.broadcast(room)
  }

  function reveal() {
    if (stage !== 'drawing') return
    clearTimer()
    stage = 'reveal'
    arm(REVEAL_MS, startRound)
    ctx.broadcast(room)
  }

  function acceptGuess(playerId: string, text: string) {
    const player = playerById(room, playerId)
    if (!player) return
    const clean = text.trim().slice(0, 40)
    if (clean.length === 0) return

    if (normalize(clean) === normalize(wordEntry.en) || normalize(clean) === normalize(wordEntry.ar)) {
      if (correctIds.has(playerId)) return
      correctIds.add(playerId)
      guesses.push({ id: randomUUID(), name: player.name, text: clean, correct: true })
      addScore(room, playerId, 2)
      addScore(room, drawerId, 1)
      if (correctIds.size >= guessers().length) {
        arm(1200, reveal)
      } else {
        ctx.broadcast(room)
      }
      return
    }

    guesses.push({ id: randomUUID(), name: player.name, text: clean, correct: false })
    if (guesses.length > MAX_FEED) guesses = guesses.slice(-MAX_FEED)
    ctx.broadcast(room)
  }

  function action(playerId: string, payload: GameAction) {
    if (payload.type === 'draw:stroke') {
      if (stage !== 'drawing' || playerId !== drawerId) return
      const stroke = payload.stroke
      if (!stroke || !Array.isArray(stroke.points) || stroke.points.length === 0) return
      if (stroke.points.length > 2000) return
      const points = stroke.points
        .filter(
          (point) =>
            Array.isArray(point) &&
            point.length === 2 &&
            Number.isFinite(point[0]) &&
            Number.isFinite(point[1]),
        )
        .map<[number, number]>((point) => [
          Math.min(1, Math.max(0, point[0])),
          Math.min(1, Math.max(0, point[1])),
        ])
      if (points.length === 0) return
      strokes.push({
        color: typeof stroke.color === 'string' ? stroke.color.slice(0, 16) : '#111111',
        width: Number.isFinite(stroke.width) ? Math.min(24, Math.max(1, stroke.width)) : 4,
        points,
      })
      if (strokes.length > MAX_STROKES) strokes = strokes.slice(-MAX_STROKES)
      ctx.broadcast(room)
      return
    }

    if (payload.type === 'draw:clear') {
      if (stage !== 'drawing' || playerId !== drawerId) return
      strokes = []
      ctx.broadcast(room)
      return
    }

    if (payload.type === 'draw:guess') {
      if (stage !== 'drawing' || playerId === drawerId) return
      if (correctIds.has(playerId)) return
      acceptGuess(playerId, payload.text)
      return
    }

    if (payload.type === 'host:skip' && room.hostId === playerId) {
      if (stage === 'drawing') reveal()
      else if (stage === 'reveal') startRound()
    }
  }

  function screen(): DrawScreen {
    return {
      kind: 'drawguess',
      stage,
      round,
      totalRounds,
      drawerId,
      drawerName: drawerName(),
      strokes,
      guesses,
      correctCount: correctIds.size,
      totalGuessers: guessers().length,
      endsAt,
      word: stage === 'drawing' ? null : tr(wordEntry, room.lang),
      scores: scoreRows(room),
    }
  }

  function phone(playerId: string): DrawPhone {
    const isDrawer = playerId === drawerId
    return {
      kind: 'drawguess',
      stage,
      round,
      totalRounds,
      isDrawer,
      drawerId,
      drawerName: drawerName(),
      word: isDrawer || stage !== 'drawing' ? tr(wordEntry, room.lang) : null,
      strokes,
      guesses,
      hasGuessed: correctIds.has(playerId),
      correctCount: correctIds.size,
      totalGuessers: guessers().length,
      endsAt,
      isHost: room.hostId === playerId,
      scores: scoreRows(room),
    }
  }

  function playersChanged() {
    if (!playerById(room, drawerId)) {
      clearTimer()
      ctx.toLobby(room)
      return
    }
    if (stage === 'drawing' && correctIds.size >= guessers().length) {
      arm(600, reveal)
      return
    }
    ctx.broadcast(room)
  }

  return {
    kind: 'drawguess',
    begin: startRound,
    screen,
    phone,
    action,
    playersChanged,
    dispose: clearTimer,
  }
}

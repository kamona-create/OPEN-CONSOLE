import type {
  FastioPhone,
  FastioRoundPoint,
  FastioScreen,
  FastioStage,
  GameAction,
} from '../../../shared/types.ts'
import { QUESTIONS, tr, type Question } from '../data/content.ts'
import { addScore, connectedPlayers, playerById, scoreRows } from '../gameUtils.ts'
import type { GameCtx, GameRuntime, Room } from '../types.ts'
import { shuffle } from '../util.ts'

const TOTAL_ROUNDS = 6
const ANSWER_MS = 20_000
const REVEAL_MS = 5_000
const BASE_POINTS = 100
const SPEED_BONUS = 80

export function createFastio(room: Room, ctx: GameCtx): GameRuntime {
  const questions: Question[] = shuffle(QUESTIONS).slice(0, TOTAL_ROUNDS)

  let stage: FastioStage = 'question'
  let round = 0
  let current: Question | null = null
  let endsAt: number | null = null
  let correctIndex: number | null = null
  let roundStart = 0
  let roundPoints: FastioRoundPoint[] = []
  const answers = new Map<string, { index: number; ms: number }>()
  let timer: ReturnType<typeof setTimeout> | null = null
  let soon: ReturnType<typeof setTimeout> | null = null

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

  function latestView(): void {
    ctx.broadcast(room)
  }

  function askNext() {
    clearTimer()
    if (round >= questions.length) {
      stage = 'final'
      endsAt = null
      correctIndex = null
      current = null
      roundPoints = []
      latestView()
      return
    }

    round += 1
    current = questions[round - 1]!
    answers.clear()
    roundPoints = []
    correctIndex = null
    stage = 'question'
    roundStart = Date.now()
    arm(ANSWER_MS, reveal)
    latestView()
  }

  function reveal() {
    if (stage !== 'question' || !current) return
    clearTimer()
    stage = 'reveal'
    endsAt = null
    correctIndex = current.correct
    roundPoints = []

    for (const [playerId, answer] of answers) {
      if (answer.index !== current.correct) continue
      const remaining = Math.max(0, ANSWER_MS - answer.ms)
      const points = BASE_POINTS + Math.round(SPEED_BONUS * (remaining / ANSWER_MS))
      addScore(room, playerId, points)
      const player = playerById(room, playerId)
      if (player) roundPoints.push({ id: player.id, name: player.name, points })
    }

    roundPoints.sort((a, b) => b.points - a.points)
    arm(REVEAL_MS, askNext)
    latestView()
  }

  function action(playerId: string, payload: GameAction) {
    if (payload.type === 'fastio:answer') {
      if (stage !== 'question' || !current) return
      if (answers.has(playerId)) return
      if (!Number.isInteger(payload.index) || payload.index < 0 || payload.index > 3) return
      answers.set(playerId, { index: payload.index, ms: Date.now() - roundStart })

      if (answers.size >= connectedPlayers(room).length) {
        clearTimer()
        connectSoon(reveal)
      }
      latestView()
      return
    }

    if (payload.type === 'host:skip' && room.hostId === playerId) {
      if (stage === 'question') reveal()
      else if (stage === 'reveal') askNext()
    }
  }

  function connectSoon(next: () => void) {
    if (soon) clearTimeout(soon)
    soon = setTimeout(() => {
      soon = null
      next()
    }, 600)
  }

  function phone(playerId: string): FastioPhone {
    return {
      kind: 'fastio',
      stage,
      round,
      totalRounds: questions.length,
      question:
        current && (stage === 'question' || stage === 'reveal')
          ? {
              text: tr(current.q, room.lang),
              options: current.options.map((option) => tr(option, room.lang)),
            }
          : null,
      endsAt,
      myAnswer: answers.get(playerId)?.index ?? null,
      correctIndex,
      answeredCount: answers.size,
      totalPlayers: connectedPlayers(room).length,
      points: roundPoints.find((row) => row.id === playerId)?.points ?? null,
      scores: scoreRows(room),
    }
  }

  function screen(): FastioScreen {
    return {
      kind: 'fastio',
      stage,
      round,
      totalRounds: questions.length,
      question:
        current && (stage === 'question' || stage === 'reveal')
          ? {
              text: tr(current.q, room.lang),
              options: current.options.map((option) => tr(option, room.lang)),
            }
          : null,
      endsAt,
      answeredCount: answers.size,
      totalPlayers: connectedPlayers(room).length,
      correctIndex,
      roundPoints,
      scores: scoreRows(room),
    }
  }

  function playersChanged() {
    if (stage === 'question' && answers.size >= connectedPlayers(room).length) {
      clearTimer()
      connectSoon(reveal)
    }
    latestView()
  }

  function dispose() {
    clearTimer()
    if (soon) clearTimeout(soon)
    soon = null
  }

  return {
    kind: 'fastio',
    begin: askNext,
    screen,
    phone,
    action,
    playersChanged,
    dispose,
  }
}

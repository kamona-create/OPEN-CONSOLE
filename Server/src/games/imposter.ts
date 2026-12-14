import type {
  GameAction,
  ImposterPhone,
  ImposterScreen,
  ImposterStage,
  ImposterVoteRow,
} from '../../../shared/types.ts'
import { IMPOSTER_WORDS, tr } from '../data/content.ts'
import { addScore, connectedPlayers, playerById, scoreRows } from '../gameUtils.ts'
import type { GameCtx, GameRuntime, Room } from '../types.ts'
import { pick } from '../util.ts'

const DISCUSS_MS = 90_000
const VOTE_MS = 60_000

export function createImposter(room: Room, ctx: GameCtx): GameRuntime {
  const entry = pick(IMPOSTER_WORDS)
  const imposter = pick(room.players)

  let stage: ImposterStage = 'reveal'
  let endsAt: number | null = null
  let caught: boolean | null = null
  const seen = new Set<string>()
  const votes = new Map<string, string>()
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

  function startDiscussion() {
    if (stage !== 'reveal') return
    stage = 'discuss'
    arm(DISCUSS_MS, startVote)
    ctx.broadcast(room)
  }

  function startVote() {
    if (stage === 'vote' || stage === 'result') return
    stage = 'vote'
    votes.clear()
    arm(VOTE_MS, tally)
    ctx.broadcast(room)
  }

  function tally() {
    if (stage !== 'vote') return
    clearTimer()
    endsAt = null
    stage = 'result'

    const counts = new Map<string, number>()
    for (const player of room.players) counts.set(player.id, 0)
    for (const targetId of votes.values()) {
      counts.set(targetId, (counts.get(targetId) ?? 0) + 1)
    }

    const imposterVotes = counts.get(imposter.id) ?? 0
    const values = [...counts.values()]
    const max = values.length > 0 ? Math.max(...values) : 0
    const topCount = values.filter((value) => value === max).length
    caught = imposterVotes > 0 && imposterVotes === max && topCount === 1

    if (caught) {
      for (const [voterId, targetId] of votes) {
        if (targetId === imposter.id && voterId !== imposter.id) addScore(room, voterId, 1)
      }
    } else {
      addScore(room, imposter.id, 2)
    }

    ctx.broadcast(room)
  }

  function allConnectedSeen(): boolean {
    const connected = connectedPlayers(room)
    return connected.length > 0 && connected.every((player) => seen.has(player.id))
  }

  function allConnectedVoted(): boolean {
    const connected = connectedPlayers(room)
    return connected.length > 0 && connected.every((player) => votes.has(player.id))
  }

  function screen(): ImposterScreen {
    const rows: ImposterVoteRow[] =
      stage === 'result'
        ? room.players.map((player) => {
            const targetId = votes.get(player.id) ?? null
            return {
              voterId: player.id,
              voterName: player.name,
              targetId,
              targetName: targetId ? (playerById(room, targetId)?.name ?? null) : null,
            }
          })
        : []

    return {
      kind: 'imposter',
      stage,
      category: tr(entry.category, room.lang),
      word: stage === 'result' ? tr(entry.word, room.lang) : null,
      imposterId: stage === 'result' ? imposter.id : null,
      imposterName: stage === 'result' ? imposter.name : null,
      readyCount: seen.size,
      totalPlayers: connectedPlayers(room).length,
      votedCount: votes.size,
      endsAt,
      caught,
      votes: rows,
      scores: scoreRows(room),
    }
  }

  function phone(playerId: string): ImposterPhone {
    const isImposter = playerId === imposter.id
    return {
      kind: 'imposter',
      stage,
      role: isImposter ? 'imposter' : 'crew',
      word: isImposter && stage !== 'result' ? null : tr(entry.word, room.lang),
      category: tr(entry.category, room.lang),
      seen: seen.has(playerId),
      votedFor: votes.get(playerId) ?? null,
      endsAt,
      isHost: room.hostId === playerId,
      imposterId: stage === 'result' ? imposter.id : null,
      imposterName: stage === 'result' ? imposter.name : null,
      caught,
      scores: scoreRows(room),
    }
  }

  function action(playerId: string, payload: GameAction) {
    if (payload.type === 'imposter:seen') {
      if (stage !== 'reveal') return
      seen.add(playerId)
      if (allConnectedSeen()) {
        startDiscussion()
        return
      }
      ctx.broadcast(room)
      return
    }

    if (payload.type === 'imposter:vote') {
      if (stage !== 'vote') return
      if (payload.targetId === playerId) return
      if (!playerById(room, payload.targetId)) return
      votes.set(playerId, payload.targetId)
      if (allConnectedVoted()) {
        tally()
        return
      }
      ctx.broadcast(room)
      return
    }

    if (payload.type === 'host:skip') {
      if (room.hostId !== playerId) return
      if (stage === 'reveal') startDiscussion()
      else if (stage === 'discuss') startVote()
      else if (stage === 'vote') tally()
    }
  }

  function playersChanged() {
    if (!playerById(room, imposter.id)) {
      clearTimer()
      ctx.toLobby(room)
      return
    }
    if (stage === 'reveal' && allConnectedSeen()) startDiscussion()
    else if (stage === 'vote' && allConnectedVoted()) tally()
    else ctx.broadcast(room)
  }

  return {
    kind: 'imposter',
    screen,
    phone,
    action,
    playersChanged,
    dispose: clearTimer,
  }
}

import type {
  GameAction,
  GameId,
  Lang,
  PhoneGame,
  RoomPhase,
  ScreenGame,
} from '../../shared/types.ts'

export type Player = {
  id: string
  token: string
  name: string
  isHost: boolean
  isReady: boolean
  connected: boolean
  score: number
  socketId: string | null
  disconnectedAt: number | null
}

export type Room = {
  code: string
  screenToken: string
  screenSocketId: string | null
  screenSeenAt: number
  lang: Lang
  gameId: GameId | null
  phase: RoomPhase
  hostId: string | null
  players: Player[]
  game: GameRuntime | null
  createdAt: number
}

export type GameCtx = {
  broadcast: (room: Room) => void
  toLobby: (room: Room) => void
}

export type GameRuntime = {
  kind: GameId
  /** Optional first broadcast-safe step, called after the runtime is attached to the room. */
  begin?: () => void
  screen: () => ScreenGame
  phone: (playerId: string) => PhoneGame
  action: (playerId: string, action: GameAction) => void
  /** Called when somebody leaves or reconnects while a game is running. */
  playersChanged: () => void
  dispose: () => void
}

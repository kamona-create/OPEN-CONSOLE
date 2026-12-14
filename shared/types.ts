// Shared contract between the browser client and the game server.
// This file must stay free of runtime values: both sides import it as `type` only.

export type Lang = 'en' | 'ar'

export type GameId = 'imposter' | 'fastio' | 'drawguess'

export type RoomPhase = 'lobby' | 'playing'

export type PublicPlayer = {
  id: string
  name: string
  isHost: boolean
  isReady: boolean
  connected: boolean
  score: number
}

export type ScoreRow = {
  id: string
  name: string
  score: number
}

export type RoomSummary = {
  code: string
  gameId: GameId | null
  phase: RoomPhase
  lang: Lang
  hostId: string | null
  players: PublicPlayer[]
}

/** Normalised (0..1) stroke used by Draw & Guess. */
export type Stroke = {
  color: string
  width: number
  points: Array<[number, number]>
}

export type Ack<T> = ({ ok: true } & T) | { ok: false; error: string }

/* ------------------------------- Imposter ------------------------------- */

export type ImposterStage = 'reveal' | 'discuss' | 'vote' | 'result'

export type ImposterVoteRow = {
  voterId: string
  voterName: string
  targetId: string | null
  targetName: string | null
}

export type ImposterScreen = {
  kind: 'imposter'
  stage: ImposterStage
  category: string
  word: string | null
  imposterId: string | null
  imposterName: string | null
  readyCount: number
  totalPlayers: number
  votedCount: number
  endsAt: number | null
  caught: boolean | null
  votes: ImposterVoteRow[]
  scores: ScoreRow[]
}

export type ImposterPhone = {
  kind: 'imposter'
  stage: ImposterStage
  role: 'imposter' | 'crew'
  word: string | null
  category: string
  seen: boolean
  votedFor: string | null
  endsAt: number | null
  isHost: boolean
  imposterId: string | null
  imposterName: string | null
  caught: boolean | null
  scores: ScoreRow[]
}

/* -------------------------------- Fastio -------------------------------- */

export type FastioStage = 'question' | 'reveal' | 'final'

export type FastioQuestion = {
  text: string
  options: string[]
}

export type FastioRoundPoint = {
  id: string
  name: string
  points: number
}

export type FastioScreen = {
  kind: 'fastio'
  stage: FastioStage
  round: number
  totalRounds: number
  question: FastioQuestion | null
  endsAt: number | null
  answeredCount: number
  totalPlayers: number
  correctIndex: number | null
  roundPoints: FastioRoundPoint[]
  scores: ScoreRow[]
}

export type FastioPhone = {
  kind: 'fastio'
  stage: FastioStage
  round: number
  totalRounds: number
  question: FastioQuestion | null
  endsAt: number | null
  myAnswer: number | null
  correctIndex: number | null
  answeredCount: number
  totalPlayers: number
  points: number | null
  scores: ScoreRow[]
}

/* ----------------------------- Draw & Guess ----------------------------- */

export type DrawStage = 'drawing' | 'reveal' | 'final'

export type DrawGuessEntry = {
  id: string
  name: string
  text: string
  correct: boolean
}

export type DrawScreen = {
  kind: 'drawguess'
  stage: DrawStage
  round: number
  totalRounds: number
  drawerId: string
  drawerName: string
  strokes: Stroke[]
  guesses: DrawGuessEntry[]
  correctCount: number
  totalGuessers: number
  endsAt: number | null
  word: string | null
  scores: ScoreRow[]
}

export type DrawPhone = {
  kind: 'drawguess'
  stage: DrawStage
  round: number
  totalRounds: number
  isDrawer: boolean
  drawerId: string
  drawerName: string
  word: string | null
  strokes: Stroke[]
  guesses: DrawGuessEntry[]
  hasGuessed: boolean
  correctCount: number
  totalGuessers: number
  endsAt: number | null
  isHost: boolean
  scores: ScoreRow[]
}

/* -------------------------------- Views --------------------------------- */

export type ScreenGame = ImposterScreen | FastioScreen | DrawScreen
export type PhoneGame = ImposterPhone | FastioPhone | DrawPhone

export type ScreenView = RoomSummary & {
  game: ScreenGame | null
}

export type PhoneView = RoomSummary & {
  game: PhoneGame | null
  meId: string
  isHost: boolean
}

/* ------------------------------- Actions -------------------------------- */

export type GameAction =
  | { type: 'imposter:seen' }
  | { type: 'imposter:vote'; targetId: string }
  | { type: 'fastio:answer'; index: number }
  | { type: 'draw:stroke'; stroke: Stroke }
  | { type: 'draw:guess'; text: string }
  | { type: 'draw:clear' }
  | { type: 'host:skip' }

/** User-facing error codes, translated on the client. */
export type ErrorCode =
  | 'roomNotFound'
  | 'roomFull'
  | 'gameInProgress'
  | 'gameNotSelected'
  | 'needPlayers'
  | 'onlyHost'
  | 'invalidName'

export interface ServerToClientEvents {
  'screen:view': (view: ScreenView) => void
  'phone:view': (view: PhoneView) => void
  'room:closed': () => void
  notice: (payload: { code: ErrorCode }) => void
}

export interface ClientToServerEvents {
  'room:create': (
    payload: { lang: Lang; token?: string },
    ack: (result: Ack<{ code: string; token: string }>) => void,
  ) => void
  'screen:rejoin': (
    payload: { code: string; token: string },
    ack: (result: Ack<{ code: string }>) => void,
  ) => void
  'room:join': (
    payload: { code: string; name: string; lang: Lang; token?: string },
    ack: (result: Ack<{ code: string; playerId: string; token: string }>) => void,
  ) => void
  'room:leave': () => void
  'room:setGame': (payload: { gameId: GameId }) => void
  'room:setLang': (payload: { lang: Lang }) => void
  'room:lobby': () => void
  'player:ready': (payload: { ready: boolean }) => void
  'game:start': () => void
  'game:action': (payload: GameAction) => void
}

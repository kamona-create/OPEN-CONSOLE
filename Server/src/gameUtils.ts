import type { ScoreRow } from '../../shared/types.ts'
import type { Room } from './types.ts'

export function scoreRows(room: Room): ScoreRow[] {
  return [...room.players]
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .map((player) => ({ id: player.id, name: player.name, score: player.score }))
}

export function addScore(room: Room, playerId: string, points: number): void {
  const player = room.players.find((entry) => entry.id === playerId)
  if (player) player.score += points
}

export function connectedPlayers(room: Room) {
  return room.players.filter((player) => player.connected)
}

export function playerById(room: Room, playerId: string) {
  return room.players.find((player) => player.id === playerId)
}

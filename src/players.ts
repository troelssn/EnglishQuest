// Player profiles live only in this browser. Names never leave the device.

import type { RoomId } from './house'
import type { ActivityId, Level } from './quiz'
import { starKey } from './quiz'
import { load, save } from './storage'
import type { Theme } from './theme'

export type Player = {
  id: string
  name: string
  level: Level
  avatar: string
  theme: Theme
  // Which of the two children's rooms belongs to this player, so the map can show their name on it.
  room: 'kidRoomDown' | 'kidRoomUp' | null
  position: RoomId
  stars: Record<string, number>
}

const PLAYERS_KEY = 'englishquest.players'
const CURRENT_KEY = 'englishquest.current'

export function loadPlayers(): Player[] {
  return load<Player[]>(PLAYERS_KEY, [])
}

export function savePlayers(players: Player[]) {
  save(PLAYERS_KEY, players)
}

export function loadCurrentId(): string | null {
  return load<string | null>(CURRENT_KEY, null)
}

export function saveCurrentId(id: string | null) {
  save(CURRENT_KEY, id)
}

export function newPlayer(fields: Pick<Player, 'name' | 'level' | 'avatar' | 'theme' | 'room'>): Player {
  return { ...fields, id: crypto.randomUUID(), position: 'entrance', stars: {} }
}

// Keeps the best result for each activity.
export function withStars(player: Player, room: RoomId, activity: ActivityId, stars: number): Player {
  const key = starKey(room, activity)
  if ((player.stars[key] ?? 0) >= stars) return player
  return { ...player, stars: { ...player.stars, [key]: stars } }
}

export function roomStars(player: Player, room: RoomId): number {
  return Object.entries(player.stars)
    .filter(([key]) => key.startsWith(`${room}:`))
    .reduce((sum, [, stars]) => sum + stars, 0)
}

export function totalStars(player: Player): number {
  return Object.values(player.stars).reduce((sum, stars) => sum + stars, 0)
}

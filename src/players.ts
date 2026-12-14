// The two players and their progress. Progress lives in this browser's localStorage
// and can be moved to another device with a save file (see save.ts).

import type { Appearance } from './appearance'
import type { RoomId } from './house'
import type { ActivityId, Level } from './quiz'
import { starKey } from './quiz'

export type PlayerId = 'sia' | 'theo'

export type PlayerInfo = {
  id: PlayerId
  name: string
  level: Level
  avatar: string
  // The child's own room, so the map can show their name on it.
  room: 'kidRoomDown' | 'kidRoomUp'
}

export type Progress = {
  position: RoomId
  // Best stars per "room:activity".
  stars: Record<string, number>
  // The room panel that was open, so the game can reopen it next time.
  openRoom: RoomId | null
  // Things in the 3D house the player has tapped (ids from furniture.ts).
  found: string[]
  // How the figure in the 3D house looks; null until the child changes it (then the default is used).
  appearance: Appearance | null
  updatedAt: number
}

export type Player = PlayerInfo & Progress

export const PLAYERS: PlayerInfo[] = [
  { id: 'sia', name: 'Sia', level: 1, avatar: '👧', room: 'kidRoomDown' },
  { id: 'theo', name: 'Theo', level: 2, avatar: '👦', room: 'kidRoomUp' },
]

export type AllProgress = Record<PlayerId, Progress>

export function emptyProgress(): Progress {
  return { position: 'entrance', stars: {}, openRoom: null, found: [], appearance: null, updatedAt: 0 }
}

export function withPlayer(info: PlayerInfo, all: AllProgress): Player {
  return { ...info, ...all[info.id] }
}

// Keeps the best result for each activity.
export function withStars(progress: Progress, room: RoomId, activity: ActivityId, stars: number): Progress {
  const key = starKey(room, activity)
  if ((progress.stars[key] ?? 0) >= stars) return progress
  return { ...progress, stars: { ...progress.stars, [key]: stars } }
}

export function roomStars(player: Pick<Progress, 'stars'>, room: RoomId): number {
  return Object.entries(player.stars)
    .filter(([key]) => key.startsWith(`${room}:`))
    .reduce((sum, [, stars]) => sum + stars, 0)
}

export function totalStars(player: Pick<Progress, 'stars'>): number {
  return Object.values(player.stars).reduce((sum, stars) => sum + stars, 0)
}

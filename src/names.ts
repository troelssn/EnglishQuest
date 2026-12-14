import type { Room } from './house'
import type { PlayerInfo } from './players'

// "Sia" -> "Sias", "Mads" -> "Mads'"
export function possessive(name: string) {
  return /[sxz]$/i.test(name) ? `${name}'` : `${name}s`
}

export function roomName(room: Room, players: PlayerInfo[]) {
  const owner = players.find((player) => player.room === room.id)
  return owner ? `${possessive(owner.name)} værelse` : room.da
}

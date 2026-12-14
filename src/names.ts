import type { Room } from './house'
import type { Player } from './players'

// "Sia" -> "Sias", "Mads" -> "Mads'"
export function possessive(name: string) {
  return /[sxz]$/i.test(name) ? `${name}'` : `${name}s`
}

export function roomName(room: Room, players: Player[]) {
  const owner = players.find((player) => player.room === room.id)
  return owner ? `${possessive(owner.name)} værelse` : room.da
}

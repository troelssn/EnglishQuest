import { expect, it } from 'vitest'
import { ROOMS } from './house'
import { possessive, roomName } from './names'
import { newPlayer } from './players'

it('makes Danish possessives', () => {
  expect(possessive('Anna')).toBe('Annas')
  expect(possessive('Mads')).toBe("Mads'")
  expect(possessive('Max')).toBe("Max'")
})

it('names a child room after the player who owns it', () => {
  const owner = newPlayer({ name: 'Anna', level: 1, avatar: '🦄', theme: 'unicorn', room: 'kidRoomDown' })
  expect(roomName(ROOMS.kidRoomDown, [owner])).toBe('Annas værelse')
  expect(roomName(ROOMS.kidRoomUp, [owner])).toBe('Værelse')
})

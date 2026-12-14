import { expect, it } from 'vitest'
import { ROOMS } from './house'
import { possessive, roomName } from './names'
import { PLAYERS } from './players'

it('makes Danish possessives', () => {
  expect(possessive('Anna')).toBe('Annas')
  expect(possessive('Mads')).toBe("Mads'")
  expect(possessive('Max')).toBe("Max'")
})

it('names each child room after its owner', () => {
  expect(roomName(ROOMS.kidRoomDown, PLAYERS)).toBe('Sias værelse')
  expect(roomName(ROOMS.kidRoomUp, PLAYERS)).toBe('Theos værelse')
  expect(roomName(ROOMS.kitchen, PLAYERS)).toBe('Køkken')
})

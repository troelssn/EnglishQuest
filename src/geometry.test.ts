import { describe, expect, it } from 'vitest'
import { pathPoints, subtract, toWorld, union, wallsOn } from './geometry'
import { DOORS } from './house'

describe('pathPoints', () => {
  it('reads rectangles and L-shapes', () => {
    expect(pathPoints('M10 20 H30 V40 H10 Z')).toEqual([
      { x: 10, y: 20 },
      { x: 30, y: 20 },
      { x: 30, y: 40 },
      { x: 10, y: 40 },
    ])
    expect(pathPoints('M260 300 H495 V470 H365 V375 H260 Z')).toHaveLength(6)
  })
})

describe('intervals', () => {
  it('unites overlapping pieces', () => {
    expect(union([[5, 1], [3, 8], [10, 12]])).toEqual([[1, 8], [10, 12]])
  })

  it('cuts holes', () => {
    expect(subtract([[0, 10]], [[2, 4], [8, 12]])).toEqual([[0, 2], [4, 8]])
  })
})

describe('wallsOn', () => {
  const ground = wallsOn(0)

  it('leaves a gap for every door', () => {
    for (const door of DOORS.filter((d) => !d.kind && d.a !== 'bedroom' && d.a !== 'kidRoomUp')) {
      const middle = { x: (door.from.x + door.to.x) / 2, y: (door.from.y + door.to.y) / 2 }
      const blocked = ground.some(
        (wall) =>
          Math.min(wall.from.x, wall.to.x) <= middle.x &&
          middle.x <= Math.max(wall.from.x, wall.to.x) &&
          Math.min(wall.from.y, wall.to.y) <= middle.y &&
          middle.y <= Math.max(wall.from.y, wall.to.y),
      )
      expect(blocked, `${door.a}-${door.b}`).toBe(false)
    }
  })

  it('has no wall between the playroom and the hall area', () => {
    // The playroom includes the old hall, so nothing runs across it at y=375 between x=365 and x=495.
    expect(ground.some((wall) => wall.from.y === 375 && wall.to.y === 375 && wall.from.x >= 365)).toBe(false)
  })

  it('makes the conservatory glass, except the house wall', () => {
    const glass = ground.filter((wall) => wall.glass)
    expect(glass.length).toBe(3)
    expect(ground.some((wall) => !wall.glass && wall.from.y === 170 && wall.from.x < 90)).toBe(true)
  })

  it('builds walls upstairs too', () => {
    expect(wallsOn(1).length).toBeGreaterThan(6)
  })
})

it('puts the stairs of both floors in the same place', () => {
  const [gx, gz] = toWorld({ x: 410, y: 322 }, 0)
  const [ux, uz] = toWorld({ x: 366, y: 305 }, 1)
  expect(ux).toBeCloseTo(gx)
  expect(uz).toBeCloseTo(gz)
})

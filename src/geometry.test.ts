import { describe, expect, it } from 'vitest'
import { ATTIC, intersect, pathPoints, subtract, toWorld, union, wallsOn, windowsAlong, type Wall } from './geometry'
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

describe('windows', () => {
  const along = (wall: Wall) => (wall.from.y === wall.to.y ? 'h' : 'v')
  const at = (wall: Wall) => (along(wall) === 'h' ? wall.from.y : wall.from.x)

  it('intersects intervals', () => {
    expect(intersect([[0, 10]], [[5, 20]])).toEqual([[5, 10]])
    expect(intersect([[0, 4]], [[5, 20]])).toEqual([])
  })

  it('spaces windows along long walls and skips short ones', () => {
    expect(windowsAlong([0, 50])).toEqual([])
    expect(windowsAlong([0, 100])).toEqual([[20, 80]])
    expect(windowsAlong([0, 400])).toHaveLength(2)
  })

  it('puts windows in outer walls only', () => {
    const walls = wallsOn(0)
    // The kitchen's north wall is an outer wall.
    expect(walls.some((wall) => along(wall) === 'h' && at(wall) === 170 && wall.from.x <= 200 && wall.to.x >= 320 && wall.windows.length > 0)).toBe(true)
    // The wall between the kitchen and the living room (x 190, y 170-215) is inside the house.
    const inner = walls.filter((wall) => along(wall) === 'v' && at(wall) === 190)
    expect(inner.length).toBeGreaterThan(0)
    expect(inner.every((wall) => wall.windows.length === 0)).toBe(true)
  })

  it('keeps windows inside their wall and out of doors and glass', () => {
    for (const floor of [0, 1] as const) {
      for (const wall of wallsOn(floor)) {
        const [a, b] = along(wall) === 'h' ? [wall.from.x, wall.to.x].sort((p, q) => p - q) : [wall.from.y, wall.to.y].sort((p, q) => p - q)
        for (const [w1, w2] of wall.windows) {
          expect(w1).toBeGreaterThan(a)
          expect(w2).toBeLessThan(b)
        }
        if (wall.glass) expect(wall.windows).toEqual([])
      }
    }
  })

  it('gives the attic wall upstairs no windows', () => {
    const attic = wallsOn(1).filter((wall) => along(wall) === 'v' && at(wall) === ATTIC.x2)
    for (const wall of attic) {
      for (const [w1, w2] of wall.windows) expect(w2 <= ATTIC.y1 || w1 >= ATTIC.y2).toBe(true)
    }
  })

  it("gives both children's rooms a window", () => {
    const inRoom = (floor: 0 | 1, x1: number, y1: number, x2: number, y2: number) =>
      wallsOn(floor).some((wall) =>
        wall.windows.some(([w1, w2]) => {
          const mid = (w1 + w2) / 2
          const point = along(wall) === 'h' ? { x: mid, y: at(wall) } : { x: at(wall), y: mid }
          return point.x >= x1 && point.x <= x2 && point.y >= y1 && point.y <= y2
        }),
      )
    expect(inRoom(0, 495, 335, 600, 470)).toBe(true) // Sia
    expect(inRoom(1, 310, 330, 510, 490)).toBe(true) // Theo
  })
})

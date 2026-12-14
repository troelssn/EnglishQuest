import { describe, expect, it } from 'vitest'
import { ARRIVE_DOWNSTAIRS, ARRIVE_UPSTAIRS, blocked, slide, stairHeight, STAIRS_DOWN, STAIRS_UP, inRect, type Rect } from './collision'
import { ITEMS } from './furniture'
import { inside, pathPoints, roomAt } from './geometry'
import { DOORS, ROOMS, route } from './house'

describe('collision', () => {
  it('leaves every standing spot free', () => {
    for (const room of Object.values(ROOMS)) {
      expect(blocked(room.spot, room.floor), room.id).toBe(false)
    }
  })

  it('leaves every door passable', () => {
    for (const door of DOORS.filter((d) => !d.kind)) {
      const middle = { x: (door.from.x + door.to.x) / 2, y: (door.from.y + door.to.y) / 2 }
      expect(blocked(middle, ROOMS[door.a].floor), `${door.a}-${door.b}`).toBe(false)
    }
  })

  it('keeps every point of every route free, so tap-to-walk never ends inside something', () => {
    for (const from of Object.keys(ROOMS) as (keyof typeof ROOMS)[]) {
      for (const point of route('entrance', from)) {
        expect(blocked(point, point.floor), `${from} ${point.x},${point.y}`).toBe(false)
      }
    }
  })

  it('stops at a wall and slides along it', () => {
    // Living room, walking north into the outer wall at y=170 (west of the double door).
    const start = { x: 60, y: 183 }
    expect(slide(start, 0, -20, 0)).toEqual(start)
    const moved = slide(start, 10, -20, 0)
    expect(moved.y).toBe(183)
    expect(moved.x).toBe(70)
  })

  it('walks through a doorway', () => {
    // From the kitchen down into the playroom through the door at x 275-315, y 300.
    let point = { x: 295, y: 285 }
    for (let i = 0; i < 10; i++) point = slide(point, 0, 4, 0)
    expect(point.y).toBeGreaterThan(310)
  })

  it("helps the player through a narrow door: Sia's room to the playroom", () => {
    // Start a little off the door (x 495, y 345-370) and just push west.
    let point = { x: 520, y: 385 }
    for (let i = 0; i < 40; i++) point = slide(point, -3, 0, 0)
    expect(point.x).toBeLessThan(485)
  })

  it('climbs from the living-room end to the east end', () => {
    const bottom = stairHeight({ x: 345, y: 322 })
    const top = stairHeight({ x: 435, y: 322 })
    expect(bottom).toBeGreaterThan(0)
    expect(top).toBeGreaterThan(bottom)
    expect(stairHeight({ x: 320, y: 322 })).toBe(0)
  })

  it('lets the player walk from the playroom into the office without being sent upstairs', () => {
    const path = [{ x: 400, y: 360 }]
    const walk = (dx: number, dy: number, steps: number) => {
      for (let i = 0; i < steps; i++) path.push(slide(path[path.length - 1], dx, dy, 0))
    }
    walk(3, 0, 25) // east along the playroom, below the stairs
    walk(0, -3, 20) // north towards the office door
    walk(3, 0, 30) // east through the door
    const end = path[path.length - 1]
    expect(roomAt(end, 0)).toBe('office')
    expect(path.some((point) => inRect(point, STAIRS_UP as Rect))).toBe(false)
  })

  it('keeps the top of the stairs out of reach from the playroom side', () => {
    // Walking north from below the top step never puts the player on the stairs: the railing is in the way.
    let point = { x: 430, y: 360 }
    for (let i = 0; i < 20; i++) {
      point = slide(point, 0, -3, 0)
      expect(stairHeight(point)).toBe(0)
    }
  })

  it('arrives next to the stairs, not on them', () => {
    expect(inRect(ARRIVE_UPSTAIRS, STAIRS_DOWN)).toBe(false)
    expect(inRect(ARRIVE_DOWNSTAIRS, STAIRS_UP)).toBe(false)
    expect(blocked(ARRIVE_UPSTAIRS, 1)).toBe(false)
    expect(blocked(ARRIVE_DOWNSTAIRS, 0)).toBe(false)
  })
})

describe('roomAt', () => {
  it('finds rooms and the outdoors', () => {
    expect(roomAt({ x: 260, y: 230 }, 0)).toBe('kitchen')
    expect(roomAt({ x: 450, y: 420 }, 0)).toBe('playroom')
    expect(roomAt({ x: 400, y: 100 }, 0)).toBe('gardenNorth')
    expect(roomAt({ x: 400, y: 520 }, 0)).toBe('frontSouth')
    expect(roomAt({ x: 410, y: 200 }, 1)).toBe('bedroom')
  })
})

describe('furniture', () => {
  it('stands inside its room (or outside for garden things)', () => {
    for (const item of ITEMS) {
      const room = ROOMS[item.room]
      if (!room.shape) continue
      expect(inside({ x: item.x, y: item.y }, pathPoints(room.shape)), item.id).toBe(true)
    }
  })

  it('has unique ids', () => {
    expect(new Set(ITEMS.map((item) => item.id)).size).toBe(ITEMS.length)
  })
})

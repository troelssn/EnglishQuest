import { describe, expect, it } from 'vitest'
import { DOORS, doorOpensInto, PLAYABLE_ROOMS, ROOMS, route, type RoomId } from './house'

const ALL = Object.keys(ROOMS) as RoomId[]

describe('route', () => {
  it('reaches every room from the entrance', () => {
    for (const room of ALL) {
      const points = route('entrance', room)
      const last = points[points.length - 1]
      expect(last, room).toMatchObject({ floor: ROOMS[room].floor, ...ROOMS[room].spot })
    }
  })

  it('stays put when already in the room', () => {
    expect(route('kitchen', 'kitchen')).toEqual([{ floor: 0, ...ROOMS.kitchen.spot }])
  })

  it('takes the stairs to get upstairs', () => {
    const points = route('kitchen', 'kidRoomUp')
    expect(points[0].floor).toBe(0)
    expect(points[points.length - 1].floor).toBe(1)
    // kitchen -> playroom -> stairs -> landing -> room
    expect(points.filter((point) => point.floor === 1).length).toBeGreaterThanOrEqual(3)
  })

  it('climbs the stairs from the living-room end', () => {
    const ground = route('playroom', 'bedroom').filter((point) => point.floor === 0)
    const [bottom, top] = ground.slice(-2)
    expect(bottom.x).toBeLessThan(top.x)
    expect(Math.abs(ground[ground.length - 1].x - ROOMS.living.spot.x)).toBeGreaterThan(Math.abs(bottom.x - ROOMS.living.spot.x))
  })

  it('goes out of the front door to reach the garage', () => {
    const points = route('office', 'garage')
    const frontDoor = DOORS.find((door) => door.label === 'Hoveddør')!
    expect(points).toContainEqual({ floor: 0, x: (frontDoor.from.x + frontDoor.to.x) / 2, y: frontDoor.from.y })
  })

  it('has no door between the office and the garage, or the hall and the utility room', () => {
    const joins = (a: RoomId, b: RoomId) => DOORS.some((door) => (door.a === a && door.b === b) || (door.a === b && door.b === a))
    expect(joins('office', 'garage')).toBe(false)
    expect(joins('playroom', 'utility')).toBe(false)
    expect(joins('kitchen', 'utility')).toBe(true)
  })
})

it('lists the playable rooms', () => {
  expect(PLAYABLE_ROOMS).toHaveLength(13)
  expect(PLAYABLE_ROOMS).not.toContain('landing')
})

describe('doors', () => {
  const find = (a: RoomId, b: RoomId) => DOORS.find((door) => (door.a === a && door.b === b) || (door.a === b && door.b === a))!

  it('open into the rooms, not into the playroom or the landing', () => {
    expect(doorOpensInto(find('office', 'playroom'))).toBe('office')
    expect(doorOpensInto(find('kidRoomDown', 'playroom'))).toBe('kidRoomDown')
    expect(doorOpensInto(find('bathroom', 'playroom'))).toBe('bathroom')
    expect(doorOpensInto(find('bedroom', 'landing'))).toBe('bedroom')
    expect(doorOpensInto(find('kidRoomUp', 'landing'))).toBe('kidRoomUp')
  })

  it('open in from outside', () => {
    expect(doorOpensInto(find('entrance', 'frontSouth'))).toBe('entrance')
    expect(doorOpensInto(find('utility', 'gardenNorth'))).toBe('utility')
  })
})

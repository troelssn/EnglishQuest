// Turns the 2D map in house.ts into shapes for the 3D view: floor outlines and wall pieces with gaps for doors.

import { DOORS, ROOMS, type Floor, type Point, type Room, type RoomId } from './house'

// Map units per metre. The ground floor is about 15 x 11 metres.
export const UNITS_PER_METRE = 50
const CENTRE = { x: 380, y: 300 }

// The upstairs drawing has its own coordinates; this moves it so its stairs sit above the ground-floor stairs.
const UPSTAIRS_OFFSET = { x: 44, y: 17 }

// Map point -> [x, z] in metres. The map's y axis becomes the world's z axis.
export function toWorld(point: Point, floor: Floor): [number, number] {
  const offset = floor === 1 ? UPSTAIRS_OFFSET : { x: 0, y: 0 }
  return [(point.x + offset.x - CENTRE.x) / UNITS_PER_METRE, (point.y + offset.y - CENTRE.y) / UNITS_PER_METRE]
}

// Reads the simple paths used in house.ts: M x y, then H x / V y steps, then Z.
export function pathPoints(path: string): Point[] {
  const tokens = path.trim().split(/[\s,]+|(?=[MHVZ])/).filter(Boolean)
  const points: Point[] = []
  let x = 0
  let y = 0
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    const command = token[0]
    const inline = token.length > 1 ? token.slice(1) : null
    const next = () => Number(inline ?? tokens[++i])
    if (command === 'M') {
      x = next()
      y = Number(tokens[++i])
      points.push({ x, y })
    } else if (command === 'H') {
      x = next()
      points.push({ x, y })
    } else if (command === 'V') {
      y = next()
      points.push({ x, y })
    } else if (command === 'Z') {
      break
    } else {
      throw new Error(`Unsupported path command in "${path}"`)
    }
  }
  return points
}

export type Interval = [number, number]

// Sorted, non-overlapping union of intervals.
export function union(intervals: Interval[]): Interval[] {
  const sorted = intervals.map(([a, b]): Interval => [Math.min(a, b), Math.max(a, b)]).sort((p, q) => p[0] - q[0])
  const result: Interval[] = []
  for (const [a, b] of sorted) {
    const last = result[result.length - 1]
    if (last && a <= last[1]) last[1] = Math.max(last[1], b)
    else result.push([a, b])
  }
  return result
}

export function subtract(intervals: Interval[], holes: Interval[]): Interval[] {
  let result = intervals
  for (const [ha, hb] of union(holes)) {
    result = result.flatMap(([a, b]): Interval[] => {
      if (hb <= a || ha >= b) return [[a, b]]
      const parts: Interval[] = []
      if (ha > a) parts.push([a, ha])
      if (hb < b) parts.push([hb, b])
      return parts
    })
  }
  return result
}

export type Wall = { from: Point; to: Point; glass: boolean }

type Line = { axis: 'h' | 'v'; at: number }

function edges(room: Room): { line: Line; span: Interval }[] {
  const points = pathPoints(room.shape!)
  return points.map((point, index) => {
    const next = points[(index + 1) % points.length]
    return point.y === next.y
      ? { line: { axis: 'h' as const, at: point.y }, span: [point.x, next.x] as Interval }
      : { line: { axis: 'v' as const, at: point.x }, span: [point.y, next.y] as Interval }
  })
}

// All wall pieces on a floor. Shared walls appear once, doors leave gaps,
// and walls that only belong to an outside room (the conservatory) are glass.
export function wallsOn(floor: Floor): Wall[] {
  const rooms = (Object.values(ROOMS) as Room[]).filter((room) => room.floor === floor && room.shape)
  const lines = new Map<string, { line: Line; solid: Interval[]; glass: Interval[] }>()
  for (const room of rooms) {
    for (const { line, span } of edges(room)) {
      const key = `${line.axis}:${line.at}`
      const entry = lines.get(key) ?? { line, solid: [], glass: [] }
      ;(room.outside ? entry.glass : entry.solid).push(span)
      lines.set(key, entry)
    }
  }

  const doorsOn = (line: Line): Interval[] =>
    DOORS.filter((door) => !door.kind && ROOMS[door.a].floor === floor)
      .filter((door) =>
        line.axis === 'h'
          ? door.from.y === line.at && door.to.y === line.at
          : door.from.x === line.at && door.to.x === line.at,
      )
      .map((door): Interval => (line.axis === 'h' ? [door.from.x, door.to.x] : [door.from.y, door.to.y]))

  const walls: Wall[] = []
  for (const { line, solid, glass } of lines.values()) {
    const doors = doorsOn(line)
    const solidParts = subtract(union(solid), doors)
    const glassParts = subtract(subtract(union(glass), union(solid)), doors)
    const add = (parts: Interval[], isGlass: boolean) => {
      for (const [a, b] of parts) {
        if (b - a < 1) continue
        walls.push(
          line.axis === 'h'
            ? { from: { x: a, y: line.at }, to: { x: b, y: line.at }, glass: isGlass }
            : { from: { x: line.at, y: a }, to: { x: line.at, y: b }, glass: isGlass },
        )
      }
    }
    add(solidParts, false)
    add(glassParts, true)
  }
  return walls
}

// World [x, z] in metres -> map point on the given floor. The inverse of toWorld.
export function fromWorld(x: number, z: number, floor: Floor): Point {
  const offset = floor === 1 ? UPSTAIRS_OFFSET : { x: 0, y: 0 }
  return { x: x * UNITS_PER_METRE + CENTRE.x - offset.x, y: z * UNITS_PER_METRE + CENTRE.y - offset.y }
}

// Ray casting point-in-polygon for the room outlines.
export function inside(point: Point, polygon: Point[]): boolean {
  let result = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i]
    const b = polygon[j]
    if (a.y > point.y !== b.y > point.y && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) result = !result
  }
  return result
}

// Which room a point on a floor is in. Outdoors on the ground floor counts as the garden or the driveway.
export function roomAt(point: Point, floor: Floor): RoomId | null {
  for (const room of Object.values(ROOMS) as Room[]) {
    if (room.floor === floor && room.shape && inside(point, pathPoints(room.shape))) return room.id
  }
  if (floor === 1) return null
  return point.y < 320 ? 'gardenNorth' : 'frontSouth'
}

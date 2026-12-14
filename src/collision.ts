// Free walking in the 3D house: the player is a circle that slides along walls and furniture.
// Everything here works in map units on one floor.

import { ITEMS } from './furniture'
import { wallsOn } from './geometry'
import { ROOMS, type Floor, type Point } from './house'

export const PLAYER_RADIUS = 7 // map units, about 14 cm
const WALL_HALF = 3 // half the wall thickness in map units

export type Rect = { x1: number; y1: number; x2: number; y2: number }

const BOUNDS: Record<Floor, Rect> = {
  0: { x1: 10, y1: 10, x2: 750, y2: 550 },
  1: { x1: 300, y1: 110, x2: 520, y2: 500 },
}

const cache = new Map<Floor, Rect[]>()

export function obstacles(floor: Floor): Rect[] {
  const cached = cache.get(floor)
  if (cached) return cached
  const rects: Rect[] = wallsOn(floor).map((wall) => ({
    x1: Math.min(wall.from.x, wall.to.x) - WALL_HALF,
    y1: Math.min(wall.from.y, wall.to.y) - WALL_HALF,
    x2: Math.max(wall.from.x, wall.to.x) + WALL_HALF,
    y2: Math.max(wall.from.y, wall.to.y) + WALL_HALF,
  }))
  if (floor === 0) rects.push(STAIRS_RAIL)
  for (const item of ITEMS) {
    if (ROOMS[item.room].floor !== floor) continue
    rects.push({ x1: item.x - item.w / 2, y1: item.y - item.d / 2, x2: item.x + item.w / 2, y2: item.y + item.d / 2 })
  }
  cache.set(floor, rects)
  return rects
}

function hits(point: Point, rect: Rect, radius: number) {
  const nearestX = Math.max(rect.x1, Math.min(point.x, rect.x2))
  const nearestY = Math.max(rect.y1, Math.min(point.y, rect.y2))
  return (point.x - nearestX) ** 2 + (point.y - nearestY) ** 2 < radius * radius
}

export function blocked(point: Point, floor: Floor, radius = PLAYER_RADIUS): boolean {
  const bounds = BOUNDS[floor]
  if (point.x < bounds.x1 || point.x > bounds.x2 || point.y < bounds.y1 || point.y > bounds.y2) return true
  return obstacles(floor).some((rect) => hits(point, rect, radius))
}

// Moves as far as possible: first the whole step, then each axis on its own so the player slides along walls.
export function slide(from: Point, dx: number, dy: number, floor: Floor): Point {
  const full = { x: from.x + dx, y: from.y + dy }
  if (!blocked(full, floor)) return full
  const alongX = { x: from.x + dx, y: from.y }
  if (dx !== 0 && !blocked(alongX, floor)) return alongX
  const alongY = { x: from.x, y: from.y + dy }
  if (dy !== 0 && !blocked(alongY, floor)) return alongY
  return nudge(from, dx, dy, floor) ?? from
}

// Doors are narrow. Walking into a wall right next to a doorway drifts the player sideways into the gap,
// so children with a joystick do not get stuck on the door frame.
const DOOR_ASSIST = 30 // map units (60 cm) to look to each side

function nudge(from: Point, dx: number, dy: number, floor: Floor): Point | null {
  const mainX = Math.abs(dx) >= Math.abs(dy)
  const step = Math.hypot(dx, dy)
  for (let k = 1; k <= DOOR_ASSIST; k++) {
    for (const sign of [1, -1]) {
      const side = mainX ? { x: 0, y: sign * k } : { x: sign * k, y: 0 }
      const forward = mainX ? { x: dx, y: 0 } : { x: 0, y: dy }
      const beside = { x: from.x + side.x, y: from.y + side.y }
      if (blocked(beside, floor)) continue
      if (blocked({ x: beside.x + forward.x, y: beside.y + forward.y }, floor)) continue
      const drift = Math.min(step, k)
      const moved = mainX ? { x: from.x, y: from.y + sign * drift } : { x: from.x + sign * drift, y: from.y }
      return blocked(moved, floor) ? null : moved
    }
  }
  return null
}

// The stairs on the ground floor. The bottom step is at the west end, next to the living room,
// and they climb east. Upstairs, the opening in the landing floor sits above the top half.
// They stop a metre short of the office door, so there is room to walk past the top.
export const STAIRS_BOX: Rect = { x1: 340, y1: 304, x2: 440, y2: 340 }
export const STAIR_STEPS = 8
const STEP_RISE = 0.12 // metres

// The height of the step under a ground-floor point, or 0 off the stairs.
export function stairHeight(point: Point): number {
  if (!inRect(point, STAIRS_BOX)) return 0
  const width = (STAIRS_BOX.x2 - STAIRS_BOX.x1) / STAIR_STEPS
  const index = Math.min(STAIR_STEPS - 1, Math.floor((point.x - STAIRS_BOX.x1) / width))
  return 0.08 + (index + 1) * STEP_RISE
}

// Walking east off the top step takes the player upstairs; walking west into the opening upstairs
// takes them back down onto the top step.
export const STAIRS_UP: Rect = { x1: 418, y1: 306, x2: 442, y2: 338 }
export const STAIRS_DOWN: Rect = { x1: 368, y1: 288, x2: 394, y2: 322 }
export const ARRIVE_UPSTAIRS: Point = { x: 412, y: 305 }
export const ARRIVE_DOWNSTAIRS: Point = { x: 405, y: 322 }
// The railing along the open (south) side of the stairs. The bottom step is left open to step onto,
// so the only way up is along the steps, not by walking past the top.
export const STAIRS_RAIL: Rect = { x1: 365, y1: 339, x2: 442, y2: 343 }

export function inRect(point: Point, rect: Rect) {
  return point.x >= rect.x1 && point.x <= rect.x2 && point.y >= rect.y1 && point.y <= rect.y2
}

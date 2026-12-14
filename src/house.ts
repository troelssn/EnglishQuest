// The house as a game map: rooms, doors and the routes the player walks along.
// Coordinates match the SVG viewBox of each floor (ground: 760x560, upstairs: 560x560).

export type Floor = 0 | 1

export type RoomId =
  | 'conservatory'
  | 'living'
  | 'kitchen'
  | 'utility'
  | 'bathroom'
  | 'office'
  | 'playroom'
  | 'entrance'
  | 'guestToilet'
  | 'kidRoomDown'
  | 'garage'
  | 'bedroom'
  | 'landing'
  | 'kidRoomUp'
  | 'gardenNorth'
  | 'frontSouth'

export type Point = { x: number; y: number }
export type Waypoint = Point & { floor: Floor }

export type Room = {
  id: RoomId
  floor: Floor
  emoji: string
  da: string
  en: string
  // SVG path of the room outline. Outside areas have none.
  shape?: string
  fill?: string
  outside?: boolean
  // Where the label sits.
  label?: Point
  // Where the player stands. Every door of the room must be visible from here in a straight line.
  spot: Point
  // Rooms with English games in them.
  playable: boolean
  // Narrow rooms get a smaller label without the English line.
  compact?: boolean
  short?: string
}

function rect(x: number, y: number, w: number, h: number) {
  return `M${x} ${y} H${x + w} V${y + h} H${x} Z`
}

export const ROOMS: Record<RoomId, Room> = {
  conservatory: {
    id: 'conservatory', floor: 0, emoji: '🌤️', da: 'Udestue', en: 'conservatory', outside: true,
    shape: rect(55, 40, 150, 130), fill: '#e8f6ff', label: { x: 140, y: 95 }, spot: { x: 80, y: 148 }, playable: true,
  },
  living: {
    id: 'living', floor: 0, emoji: '🛋️', da: 'Stue', en: 'living room',
    shape: 'M40 170 H190 V300 H260 V470 H40 Z', fill: '#ffe9c7', label: { x: 120, y: 380 }, spot: { x: 120, y: 330 }, playable: true,
  },
  kitchen: {
    id: 'kitchen', floor: 0, emoji: '🍳', da: 'Køkken', en: 'kitchen',
    shape: rect(190, 170, 140, 130), fill: '#ffd6d6', label: { x: 270, y: 222 }, spot: { x: 212, y: 280 }, playable: true,
  },
  utility: {
    id: 'utility', floor: 0, emoji: '🧺', da: 'Bryggers', en: 'utility room',
    shape: rect(330, 170, 85, 130), fill: '#e3e0ff', label: { x: 372, y: 218 }, spot: { x: 372, y: 280 }, playable: true,
  },
  bathroom: {
    id: 'bathroom', floor: 0, emoji: '🛁', da: 'Bad', en: 'bathroom',
    shape: rect(415, 170, 80, 130), fill: '#d4f1f4', label: { x: 455, y: 218 }, spot: { x: 455, y: 280 }, playable: true,
  },
  office: {
    id: 'office', floor: 0, emoji: '💻', da: 'Kontor', en: 'office',
    shape: rect(495, 170, 105, 165), fill: '#e6f0d8', label: { x: 547, y: 225 }, spot: { x: 547, y: 310 }, playable: true,
  },
  playroom: {
    id: 'playroom', floor: 0, emoji: '🧸', da: 'Legerum', en: 'playroom',
    shape: 'M260 300 H495 V470 H365 V375 H260 Z', fill: '#fff0c2', label: { x: 430, y: 415 }, spot: { x: 320, y: 350 }, playable: true,
  },
  entrance: {
    id: 'entrance', floor: 0, emoji: '🧥', da: 'Entré', en: 'hallway',
    shape: rect(260, 375, 55, 95), fill: '#fff8e6', label: { x: 287, y: 402 }, spot: { x: 287, y: 450 }, playable: true, compact: true,
  },
  guestToilet: {
    id: 'guestToilet', floor: 0, emoji: '🚽', da: 'Gæstetoilet', en: 'toilet',
    shape: rect(315, 375, 50, 95), fill: '#d4f1f4', label: { x: 340, y: 402 }, spot: { x: 340, y: 450 }, playable: true, compact: true, short: 'Toilet',
  },
  kidRoomDown: {
    id: 'kidRoomDown', floor: 0, emoji: '🐾', da: 'Værelse', en: 'bedroom',
    shape: rect(495, 335, 105, 135), fill: '#ffd9f0', label: { x: 547, y: 362 }, spot: { x: 547, y: 452 }, playable: true,
  },
  garage: {
    id: 'garage', floor: 0, emoji: '🚗', da: 'Garage', en: 'garage',
    shape: rect(600, 170, 130, 300), fill: '#e2e6ea', label: { x: 665, y: 300 }, spot: { x: 665, y: 400 }, playable: true,
  },
  gardenNorth: {
    id: 'gardenNorth', floor: 0, emoji: '🌳', da: 'Haven', en: 'garden', outside: true, spot: { x: 420, y: 110 }, playable: false,
  },
  frontSouth: {
    id: 'frontSouth', floor: 0, emoji: '🌷', da: 'Indkørslen', en: 'driveway', outside: true, spot: { x: 480, y: 515 }, playable: false,
  },
  bedroom: {
    id: 'bedroom', floor: 1, emoji: '🛏️', da: 'Soveværelse', en: 'bedroom',
    shape: rect(310, 120, 200, 160), fill: '#efe3ff', label: { x: 410, y: 180 }, spot: { x: 350, y: 258 }, playable: true,
  },
  landing: {
    id: 'landing', floor: 1, emoji: '☀️', da: 'Repos', en: 'landing',
    shape: rect(310, 280, 200, 50), fill: '#fff8e6', spot: { x: 450, y: 305 }, playable: false,
  },
  kidRoomUp: {
    id: 'kidRoomUp', floor: 1, emoji: '🎮', da: 'Værelse', en: 'bedroom',
    shape: rect(310, 330, 200, 160), fill: '#d8ecff', label: { x: 410, y: 385 }, spot: { x: 350, y: 468 }, playable: true,
  },
}

export type Door = {
  a: RoomId
  b: RoomId
  // The opening in the wall, drawn as a line from `from` to `to`.
  from: Point
  to: Point
  // Extra points to walk through between the two rooms (used outdoors and on the stairs).
  via?: Waypoint[]
  kind?: 'door' | 'stairs' | 'path'
  label?: string
  // An opening with no door in it (the wide passage to the conservatory).
  open?: boolean
}

export const DOORS: Door[] = [
  { a: 'living', b: 'conservatory', from: { x: 90, y: 170 }, to: { x: 160, y: 170 }, label: 'gennemgang', open: true },
  { a: 'living', b: 'kitchen', from: { x: 190, y: 215 }, to: { x: 190, y: 260 } },
  { a: 'living', b: 'playroom', from: { x: 260, y: 320 }, to: { x: 260, y: 360 } },
  { a: 'kitchen', b: 'playroom', from: { x: 275, y: 300 }, to: { x: 315, y: 300 } },
  { a: 'kitchen', b: 'utility', from: { x: 330, y: 262 }, to: { x: 330, y: 292 } },
  { a: 'utility', b: 'gardenNorth', from: { x: 350, y: 170 }, to: { x: 390, y: 170 } },
  { a: 'bathroom', b: 'playroom', from: { x: 430, y: 300 }, to: { x: 470, y: 300 } },
  { a: 'office', b: 'playroom', from: { x: 495, y: 300 }, to: { x: 495, y: 330 } },
  { a: 'kidRoomDown', b: 'playroom', from: { x: 495, y: 345 }, to: { x: 495, y: 370 } },
  { a: 'entrance', b: 'playroom', from: { x: 272, y: 375 }, to: { x: 302, y: 375 } },
  { a: 'entrance', b: 'guestToilet', from: { x: 315, y: 395 }, to: { x: 315, y: 425 } },
  { a: 'entrance', b: 'frontSouth', from: { x: 272, y: 470 }, to: { x: 302, y: 470 }, label: 'Hoveddør' },
  { a: 'garage', b: 'frontSouth', from: { x: 615, y: 470 }, to: { x: 715, y: 470 }, label: 'Garageport' },
  // Round the east end of the house, past the garage.
  {
    a: 'gardenNorth', b: 'frontSouth', kind: 'path', from: { x: 745, y: 120 }, to: { x: 745, y: 120 },
    via: [{ floor: 0, x: 745, y: 120 }, { floor: 0, x: 745, y: 515 }],
  },
  {
    a: 'playroom', b: 'landing', kind: 'stairs', from: { x: 410, y: 322 }, to: { x: 410, y: 322 },
    // The bottom step faces the living room (west); the stairs climb east to the landing.
    via: [{ floor: 0, x: 345, y: 322 }, { floor: 0, x: 430, y: 322 }, { floor: 1, x: 412, y: 305 }],
  },
  { a: 'bedroom', b: 'landing', from: { x: 430, y: 280 }, to: { x: 470, y: 280 } },
  { a: 'kidRoomUp', b: 'landing', from: { x: 430, y: 330 }, to: { x: 470, y: 330 } },
]

// Rooms you walk through to get to the others. Doors open away from them (and from outdoors), into the rooms.
const HALLS: RoomId[] = ['playroom', 'landing']

export function doorOpensInto(door: Door): RoomId {
  if (ROOMS[door.b].outside || HALLS.includes(door.b)) return door.a
  return door.b
}

function doorMiddle(door: Door): Point {
  return { x: (door.from.x + door.to.x) / 2, y: (door.from.y + door.to.y) / 2 }
}

// Shortest route by number of doors, as a list of points to walk through.
// The first point is where the player stands now, the last is the spot in the target room.
export function route(from: RoomId, to: RoomId): Waypoint[] {
  const start = ROOMS[from]
  const startPoint: Waypoint = { floor: start.floor, ...start.spot }
  if (from === to) return [startPoint]

  const previous = new Map<RoomId, { room: RoomId; door: Door }>()
  const queue: RoomId[] = [from]
  const seen = new Set<RoomId>([from])
  while (queue.length > 0) {
    const room = queue.shift()!
    if (room === to) break
    for (const door of DOORS) {
      const next = door.a === room ? door.b : door.b === room ? door.a : null
      if (next && !seen.has(next)) {
        seen.add(next)
        previous.set(next, { room, door })
        queue.push(next)
      }
    }
  }
  if (!seen.has(to)) return [startPoint]

  // Walk back from the target to build the list of steps.
  const steps: { from: RoomId; door: Door; to: RoomId }[] = []
  let current = to
  while (current !== from) {
    const step = previous.get(current)!
    steps.unshift({ from: step.room, door: step.door, to: current })
    current = step.room
  }

  const points: Waypoint[] = [startPoint]
  for (const step of steps) {
    const room = ROOMS[step.from]
    if (step.door.via) {
      // via is listed from a to b; reverse it when walking the other way.
      const via = step.door.a === step.from ? step.door.via : [...step.door.via].reverse()
      points.push(...via)
    } else {
      points.push({ floor: room.floor, ...doorMiddle(step.door) })
    }
    const next = ROOMS[step.to]
    points.push({ floor: next.floor, ...next.spot })
  }
  return points
}

export const PLAYABLE_ROOMS = (Object.values(ROOMS) as Room[]).filter((room) => room.playable).map((room) => room.id)

export function roomsOnFloor(floor: Floor): Room[] {
  return (Object.values(ROOMS) as Room[]).filter((room) => room.floor === floor && room.shape)
}

export function doorsOnFloor(floor: Floor): Door[] {
  return DOORS.filter((door) => !door.kind && ROOMS[door.a].floor === floor)
}

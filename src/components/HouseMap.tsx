import { useEffect, useRef, useState } from 'react'
import { ROOMS, doorsOnFloor, roomsOnFloor, route, type Floor, type Room, type RoomId, type Waypoint } from '../house'
import { roomName } from '../names'
import { roomStars, type Player, type PlayerInfo } from '../players'

type Props = {
  player: Player
  players: PlayerInfo[]
  onMove: (room: RoomId) => void
  onEnter: (room: RoomId) => void
}

const SPEED = 0.28 // map units per millisecond
const MAX_ROOM_STARS = 15

const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

export function HouseMap({ player, players, onMove, onEnter }: Props) {
  const start = ROOMS[player.position]
  const [pos, setPos] = useState<Waypoint>({ floor: start.floor, ...start.spot })
  const [duration, setDuration] = useState(0)
  const [viewFloor, setViewFloor] = useState<Floor>(start.floor)
  const [walking, setWalking] = useState(false)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  // open: whether to open the room's exercises on arrival (not after taking the stairs).
  async function walkTo(target: RoomId, open = true) {
    if (walking) return
    if (target === player.position) {
      if (open && ROOMS[target].playable) onEnter(target)
      return
    }
    setWalking(true)
    const points = route(player.position, target)
    let current = points[0]
    for (const point of points.slice(1)) {
      if (!alive.current) return
      if (point.floor !== current.floor) {
        // Up or down the stairs: jump to the other floor.
        setDuration(0)
        setViewFloor(point.floor)
        setPos(point)
        await sleep(250)
      } else {
        const ms = Math.hypot(point.x - current.x, point.y - current.y) / SPEED
        setDuration(ms)
        setPos(point)
        await sleep(ms)
      }
      current = point
    }
    if (!alive.current) return
    setWalking(false)
    onMove(target)
    if (open && ROOMS[target].playable) onEnter(target)
  }

  const floorRooms = roomsOnFloor(viewFloor)

  return (
    <section className="house" aria-label="Huset">
      <div className="floor-tabs" role="tablist">
        {([0, 1] as Floor[]).map((floor) => (
          <button
            key={floor}
            type="button"
            role="tab"
            aria-selected={viewFloor === floor}
            className={viewFloor === floor ? 'tab active' : 'tab'}
            onClick={() => setViewFloor(floor)}
            disabled={walking}
          >
            {floor === 0 ? '🏠 Stueetage' : '⬆️ 1. sal'}
          </button>
        ))}
      </div>
      <p className="muted map-help">{walking ? 'På vej…' : 'Tryk på et rum for at gå derhen.'}</p>

      <svg
        className="map"
        viewBox={viewFloor === 0 ? '0 0 760 560' : '0 80 560 440'}
        role="img"
        aria-label={viewFloor === 0 ? 'Stueetagen' : 'Første sal'}
      >
        <defs>
          <pattern id="grass" width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" className="grass-bg" />
            <path d="M4 12 l2 -6 l2 6" className="grass-blade" fill="none" />
          </pattern>
          <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="10" height="10" fill="#eee" />
            <line x1="0" y1="0" x2="0" y2="10" stroke="#ccc" strokeWidth="4" />
          </pattern>
        </defs>

        {viewFloor === 0 ? (
          <>
            <rect x="0" y="0" width="760" height="560" fill="url(#grass)" />
            <text className="outside-label" x="560" y="80">
              🌳 Haven
            </text>
            <text className="outside-label" x="460" y="545">
              🌷 Indkørslen
            </text>
          </>
        ) : (
          <>
            <rect x="0" y="80" width="560" height="440" className="upstairs-bg" />
            <rect x="20" y="170" width="290" height="270" fill="url(#hatch)" stroke="#aaa" strokeWidth="2" />
            <text className="attic-label" x="165" y="310">
              Loft
            </text>
          </>
        )}

        {floorRooms.map((room) => (
          <RoomShape
            key={room.id}
            room={room}
            name={roomName(room, players)}
            stars={room.playable ? roomStars(player, room.id) : null}
            here={player.position === room.id && !walking}
            onWalk={() => walkTo(room.id, false)}
            onOpen={() => walkTo(room.id, true)}
          />
        ))}

        <Stairs floor={viewFloor} onClick={() => walkTo(viewFloor === 0 ? 'landing' : 'playroom', false)} />

        {doorsOnFloor(viewFloor).map((door, index) => (
          <g key={index} className="door">
            <line x1={door.from.x} y1={door.from.y} x2={door.to.x} y2={door.to.y} />
            {door.label && (
              <text x={(door.from.x + door.to.x) / 2} y={door.from.y + (door.from.y > 300 ? 22 : -8)} className="door-label">
                {door.label === 'Hoveddør' ? '🚪 Hoveddør' : door.label === 'Garageport' ? '🚘 Garageport' : ''}
              </text>
            )}
          </g>
        ))}

        {pos.floor === viewFloor && (
          <g
            className="avatar"
            style={{ transform: `translate(${pos.x}px, ${pos.y}px)`, transition: `transform ${duration}ms linear` }}
            aria-hidden="true"
          >
            <circle r="19" className="avatar-ring" />
            <text className={walking ? 'avatar-emoji walking' : 'avatar-emoji'} y="1">
              {player.avatar}
            </text>
          </g>
        )}
      </svg>
    </section>
  )
}

type RoomShapeProps = { room: Room; name: string; stars: number | null; here: boolean; onWalk: () => void; onOpen: () => void }

// Tapping the floor only walks there; tapping the room's name walks there and opens its games.
function RoomShape({ room, name, stars, here, onWalk, onOpen }: RoomShapeProps) {
  const open = room.playable ? onOpen : onWalk
  return (
    <g
      className={`room${room.outside ? ' outside' : ''}${here ? ' here' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`${name}${stars !== null ? `, ${stars} stjerner` : ''}`}
      onClick={onWalk}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          open()
        }
      }}
    >
      <path d={room.shape} fill={room.fill} />
      {room.label && (
        <g
          className={room.playable ? 'room-label playable' : 'room-label'}
          onClick={(event) => {
            event.stopPropagation()
            open()
          }}
        >
          {/* A larger, invisible area around the name, so it is easy to hit with a finger. */}
          <rect
            className="room-label-hit"
            x={room.label.x - (room.compact ? 26 : 50)}
            y={room.label.y - 22}
            width={room.compact ? 52 : 100}
            height={room.compact ? 66 : 86}
            rx={12}
          />
          <RoomLabel room={room} name={name} stars={stars} />
        </g>
      )}
    </g>
  )
}

// Long names ("Annas værelse") wrap onto two lines; narrow rooms get a small label without the English line.
function RoomLabel({ room, name, stars }: { room: Room; name: string; stars: number | null }) {
  const { x, y } = room.label!
  const compact = room.compact ?? false
  const shown = compact && room.short ? room.short : name
  const split = shown.lastIndexOf(' ')
  const lines = shown.length > 12 && split > 0 ? [shown.slice(0, split), shown.slice(split + 1)] : [shown]
  const step = compact ? 13 : 16
  const rows = [...lines.map((text) => ({ text, className: 'room-name' })), ...(compact ? [] : [{ text: room.en, className: 'room-en' }])]
  if (stars !== null) rows.push({ text: `★ ${stars}/${MAX_ROOM_STARS}`, className: 'room-stars' })
  const first = y + (compact ? 18 : 24)
  return (
    <>
      <text className={compact ? 'room-emoji compact' : 'room-emoji'} x={x} y={y}>
        {room.emoji}
      </text>
      {rows.map((row, index) => (
        <text key={index} className={compact ? `${row.className} compact` : row.className} x={x} y={first + index * step}>
          {row.text}
        </text>
      ))}
    </>
  )
}

function Stairs({ floor, onClick }: { floor: Floor; onClick: () => void }) {
  // Downstairs the bottom step is at the living-room (west) end; upstairs the opening is above the top half.
  const box = floor === 0 ? { x: 340, y: 304, w: 100, h: 36 } : { x: 316, y: 286, w: 80, h: 38 }
  const steps = Math.round(box.w / 14)
  return (
    <g
      className="stairs"
      role="button"
      tabIndex={0}
      aria-label={floor === 0 ? 'Trappen op til 1. sal' : 'Trappen ned til stueetagen'}
      onClick={onClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onClick()
        }
      }}
    >
      <rect x={box.x} y={box.y} width={box.w} height={box.h} />
      {Array.from({ length: steps - 1 }, (_, index) => (
        <line key={index} x1={box.x + (index + 1) * 14} y1={box.y} x2={box.x + (index + 1) * 14} y2={box.y + box.h} />
      ))}
      {floor === 0 && (
        // The direction of climbing: from the bottom step in the west up to the east.
        <path className="stairs-arrow" d={`M${box.x + 12} ${box.y + box.h / 2} H${box.x + box.w - 16} m-8 -6 l8 6 l-8 6`} />
      )}
      <text x={box.x + box.w / 2} y={floor === 0 ? box.y + box.h + 16 : box.y + box.h / 2 + 5}>
        {floor === 0 ? '⬆️ Trappe op' : '⬇️ Trappe ned'}
      </text>
    </g>
  )
}

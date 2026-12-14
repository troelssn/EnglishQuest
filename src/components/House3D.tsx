import { Html, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import {
  ARRIVE_DOWNSTAIRS,
  ARRIVE_UPSTAIRS,
  inRect,
  slide,
  stairHeight,
  STAIR_STEPS,
  STAIRS_BOX,
  STAIRS_DOWN,
  STAIRS_RAIL,
  STAIRS_UP,
} from '../collision'
import { ITEMS, type Item } from '../furniture'
import { hintAfter, huntPhrase, huntStars, huntTargets, isMatch, type Hint } from '../hunt'
import { ATTIC, fromWorld, pathPoints, roomAt, toWorld, UNITS_PER_METRE, wallsOn, type Wall } from '../geometry'
import { DOORS, doorOpensInto, ROOMS, route, type Door, type Floor, type Room, type RoomId, type Waypoint } from '../house'
import { roomName } from '../names'
import { appearanceOf, type Appearance } from '../appearance'
import { roomStars, type Player, type PlayerInfo } from '../players'
import { speak } from '../speech'
import { load, save } from '../storage'
import { Figure } from './Figure'
import { Joystick, type Stick } from './Joystick'

type Props = {
  player: Player
  players: PlayerInfo[]
  onMove: (room: RoomId) => void
  onEnter: (room: RoomId) => void
  // True while a room panel or dialog is open: the keyboard and joystick then do nothing.
  paused: boolean
  onFind: (itemId: string) => void
}

const WALL_HEIGHT = 1.5 // low, so the overview can look into the rooms
const ROOM_HEIGHT = 2.4 // real walls and a ceiling in first person
const WALL_THICKNESS = 0.12
const WALK_SPEED = 2.4 // metres per second, tap-to-walk
const FREE_SPEED = 2.2 // metres per second, joystick and keys
const TURN_SPEED = 2.4 // radians per second, turning in first person
const EYE_HEIGHT = 1.05 // metres, about a child's eyes
const CAMERA_KEY = 'englishquest.camera'

// Which way the player faces (heading, radians; 0 looks along +z, south) and, in first person,
// how far up or down they look (pitch).
type Look = { heading: number; pitch: number }
const MAX_ROOM_STARS = 15

// The HTML labels live in their own layer on top of the canvas. Putting them inside the canvas'
// wrapper (drei's default) makes React fail with "removeChild" when the 3D view closes.
const LabelLayer = createContext<React.RefObject<HTMLDivElement | null> | null>(null)

function Label(props: ComponentProps<typeof Html>) {
  const layer = useContext(LabelLayer)
  return (
    <Html
      center
      zIndexRange={[4, 0]}
      className="label3d-wrap"
      portal={(layer ?? undefined) as React.RefObject<HTMLElement> | undefined}
      {...props}
    />
  )
}

// open: whether to open the room's exercises on arrival (not after taking the stairs).
type Walk = { points: Waypoint[]; target: RoomId; open: boolean }

function worldOf(point: Waypoint): THREE.Vector3 {
  const [x, z] = toWorld(point, point.floor)
  return new THREE.Vector3(x, 0, z)
}

// Ignore taps that were really drags to turn the camera.
function isTap(event: ThreeEvent<MouseEvent>) {
  return event.delta < 8
}

export default function House3D({ player, players, onMove, onEnter, paused, onFind }: Props) {
  const start = ROOMS[player.position]
  const [viewFloor, setViewFloor] = useState<Floor>(start.floor)
  // "Mine øjne": the camera sits in the player's head instead of looking down on the house.
  const [firstPerson, setFirstPersonState] = useState<boolean>(() => load<boolean>(CAMERA_KEY, false))
  const firstPersonRef = useRef(firstPerson)
  // Start facing north, into the house, the way the overview camera looks.
  const look = useRef<Look>({ heading: Math.PI, pitch: 0 })
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  function setFirstPerson(on: boolean) {
    firstPersonRef.current = on
    setFirstPersonState(on)
    save(CAMERA_KEY, on)
    if (on) {
      look.current.pitch = 0
      setViewFloor(floorRef.current)
    }
  }
  const [avatarFloor, setAvatarFloor] = useState<Floor>(start.floor)
  const [walking, setWalking] = useState(false)
  const [toast, setToast] = useState<Item | null>(null)
  const [hunt, setHuntState] = useState<Hunt | null>(null)
  // The latest hunt, so quick taps in a row each build on the one before.
  const huntRef = useRef<Hunt | null>(null)
  function setHunt(next: Hunt | null) {
    huntRef.current = next
    setHuntState(next)
  }
  const huntTimer = useRef<number | undefined>(undefined)
  const walk = useRef<Walk | null>(null)
  const avatarPosition = useRef(worldOf({ floor: start.floor, ...start.spot }))
  const floorRef = useRef<Floor>(start.floor)
  const labelLayer = useRef<HTMLDivElement>(null)
  // Where the joystick and the arrow keys point: x is right, y is forward, both -1..1.
  const stick = useRef<Stick>({ x: 0, y: 0 })
  const keys = useRef(new Set<string>())
  const input = useRef<Stick>({ x: 0, y: 0 })
  const toastTimer = useRef<number | undefined>(undefined)

  const playable = ROOMS[player.position].playable

  // Keyboard: arrows or WASD to walk, Enter to go into the room.
  useEffect(() => {
    const map: Record<string, string> = {
      ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    }
    const typing = (target: EventTarget | null) => target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
    function down(event: KeyboardEvent) {
      if (paused || typing(event.target)) return
      const direction = map[event.code]
      if (direction) {
        event.preventDefault()
        keys.current.add(direction)
      } else if (event.key === 'Enter' && event.target === document.body && ROOMS[player.position].playable) {
        onEnter(player.position)
      }
    }
    function up(event: KeyboardEvent) {
      const direction = map[event.code]
      if (direction) keys.current.delete(direction)
    }
    const clear = () => keys.current.clear()
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
    }
  }, [paused, player.position, onEnter])

  useEffect(() => {
    if (paused) keys.current.clear()
  }, [paused])

  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current)
      window.clearTimeout(huntTimer.current)
    },
    [],
  )

  // Joystick and keys together, read by the walker every frame.
  function readInput(): Stick {
    const held = keys.current
    const x = stick.current.x + (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0)
    const y = stick.current.y + (held.has('up') ? 1 : 0) - (held.has('down') ? 1 : 0)
    input.current = paused ? { x: 0, y: 0 } : { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) }
    return input.current
  }

  function walkTo(target: RoomId, open = true) {
    if (walk.current) return
    if (target === player.position) {
      if (open && ROOMS[target].playable) onEnter(target)
      return
    }
    walk.current = { points: route(player.position, target), target, open }
    setWalking(true)
    setViewFloor(avatarFloor)
  }

  function changeFloor(floor: Floor) {
    floorRef.current = floor
    setAvatarFloor(floor)
    setViewFloor(floor)
  }

  function arrived(target: RoomId) {
    const open = walk.current?.open ?? true
    walk.current = null
    setWalking(false)
    onMove(target)
    if (open && ROOMS[target].playable) onEnter(target)
  }

  // The joystick or a key took over from tap-to-walk.
  function cancelWalk() {
    walk.current = null
    setWalking(false)
  }

  function startHunt() {
    const targets = huntTargets(player.level, floorRef.current)
    window.clearTimeout(huntTimer.current)
    setToast(null)
    setHunt({ targets, index: 0, misses: 0, totalMisses: 0, result: null })
    speak(huntPhrase(targets[0]))
  }

  function huntTap(current: Hunt, item: Item) {
    if (current.result === 'right' || current.index >= current.targets.length) return
    const target = current.targets[current.index]
    if (isMatch(target, item)) {
      speak(`Yes! The ${item.en}.`)
      setHunt({ ...current, result: 'right', tapped: item })
      window.clearTimeout(huntTimer.current)
      huntTimer.current = window.setTimeout(() => {
        const latest = huntRef.current
        if (!latest) return
        const index = latest.index + 1
        setHunt({ ...latest, index, misses: 0, result: null, tapped: undefined })
        if (index < latest.targets.length) speak(huntPhrase(latest.targets[index]))
      }, 1800)
    } else {
      speak(`That's the ${item.en}. ${huntPhrase(target)}`)
      setHunt({ ...current, misses: current.misses + 1, totalMisses: current.totalMisses + 1, result: 'wrong', tapped: item })
    }
  }

  function tapItem(item: Item) {
    onFind(item.id)
    if (huntRef.current) {
      huntTap(huntRef.current, item)
      return
    }
    speak(item.en)
    setToast(item)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 3500)
  }

  const foundCount = player.found.length

  return (
    <section className="house house-3d" aria-label="Huset i 3D">
      <div className="floor-tabs" role="tablist">
        {([0, 1] as Floor[]).map((floor) => (
          <button
            key={floor}
            type="button"
            role="tab"
            aria-selected={viewFloor === floor}
            className={viewFloor === floor ? 'tab active' : 'tab'}
            onClick={() => setViewFloor(floor)}
            disabled={walking || firstPerson}
          >
            {floor === 0 ? '🏠 Stueetage' : '⬆️ 1. sal'}
          </button>
        ))}
        <button
          type="button"
          className={firstPerson ? 'tab camera-toggle active' : 'tab camera-toggle'}
          aria-pressed={firstPerson}
          onClick={() => setFirstPerson(!firstPerson)}
        >
          {firstPerson ? '🗺️ Oversigt' : '👀 Mine øjne'}
        </button>
        {!hunt && (
          <button type="button" className="tab hunt-start" onClick={startHunt} disabled={walking}>
            🔎 Find it!
          </button>
        )}
        <span className="found-count" title="Tryk på ting i huset for at høre, hvad de hedder på engelsk">
          🔍 {foundCount}/{ITEMS.length} ting
        </span>
      </div>
      <p className="muted map-help">
        {walking
          ? 'På vej…'
          : firstPerson
            ? 'Joystick eller piletaster: op for at gå, til siden for at dreje. Træk i billedet for at se dig omkring.'
            : 'Gå med joysticket eller piletasterne, eller tryk på et rum. Tryk på tingene i rummet for at høre dem på engelsk.'}
      </p>
      <div
        className={firstPerson ? 'canvas-wrap first-person' : 'canvas-wrap'}
        // In first person, dragging turns the player and tilts the view up and down.
        onPointerDown={(event) => {
          if (!firstPerson || (event.target as HTMLElement).closest('.joystick, button, .hunt-banner, .item-toast')) return
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
        }}
        onPointerMove={(event) => {
          const from = drag.current
          if (!from || from.id !== event.pointerId) return
          look.current.heading -= (event.clientX - from.x) * 0.006
          look.current.pitch = Math.max(-0.7, Math.min(0.5, look.current.pitch - (event.clientY - from.y) * 0.004))
          drag.current = { ...from, x: event.clientX, y: event.clientY }
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onPointerLeave={() => (drag.current = null)}
      >
        <LabelLayer.Provider value={labelLayer}>
          <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 11, 9], fov: 45 }}>
            <color attach="background" args={['#d7ecff']} />
            <ambientLight intensity={0.75} />
            {/* Indoor light: under the ceilings of the first-person view the sun cannot reach. */}
            {firstPerson && <hemisphereLight args={['#ffffff', '#d9c7a8', 1.4]} />}
            <directionalLight
              position={[8, 16, 6]}
              intensity={1.6}
              castShadow
              shadow-mapSize={[2048, 2048]}
              shadow-camera-left={-14}
              shadow-camera-right={14}
              shadow-camera-top={14}
              shadow-camera-bottom={-14}
            />
            {([0, 1] as Floor[]).map((floor) => (
              <FloorScene
                key={floor}
                floor={floor}
                shown={floor === viewFloor}
                labels={!firstPerson}
                avatar={avatarPosition}
                avatarFloor={floorRef}
                player={player}
                players={players}
                onRoom={(room, open) => walkTo(room, open)}
                onStairs={() => walkTo(floor === 0 ? 'landing' : 'playroom', false)}
                onItem={tapItem}
                hinted={hunt && hunt.index < hunt.targets.length && hintAfter(hunt.misses) === 'room' ? hunt.targets[hunt.index].en : null}
              />
            ))}
            <Walker
              look={appearanceOf(player)}
              avatar={player.avatar}
              visible={avatarFloor === viewFloor && !firstPerson}
              lookRef={look}
              firstPerson={firstPersonRef}
              position={avatarPosition}
              floor={floorRef}
              room={player.position}
              walk={walk}
              readInput={readInput}
              onFloor={changeFloor}
              onArrive={arrived}
              onCancel={cancelWalk}
              onRoom={onMove}
            />
            <CameraRig target={avatarPosition} firstPerson={firstPerson} lookRef={look} floor={floorRef} />
          </Canvas>
        </LabelLayer.Provider>
        <div ref={labelLayer} className="label-layer" />
        <Joystick stickRef={stick} />
        {firstPerson && (
          <div className="fp-room" aria-live="polite">
            {ROOMS[player.position].emoji} {roomName(ROOMS[player.position], players)}
            {ROOMS[player.position].en && <em> · {ROOMS[player.position].en}</em>}
          </div>
        )}
        {hunt && (
          <HuntBanner
            hunt={hunt}
            level={player.level}
            onAgain={() => speak(huntPhrase(hunt.targets[hunt.index]))}
            onRestart={startHunt}
            onStop={() => {
              window.clearTimeout(huntTimer.current)
              setHunt(null)
            }}
            roomOf={(item) => roomName(ROOMS[item.room], players)}
          />
        )}
        {toast && !hunt && (
          <div className="item-toast" role="status">
            <span className="item-toast-emoji">{toast.emoji}</span>
            <strong>{toast.en}</strong> = {toast.da}
            <button type="button" className="speak-button" onClick={() => speak(toast.en)} aria-label={`Hør: ${toast.en}`}>
              🔊
            </button>
          </div>
        )}
        {playable && !walking && !paused && (
          <button type="button" className="primary enter-room" onClick={() => onEnter(player.position)}>
            ▶ Øvelser i {roomName(ROOMS[player.position], players)}
          </button>
        )}
      </div>
    </section>
  )
}

type Hunt = {
  targets: Item[]
  index: number
  // Wrong taps on the current thing, and in the whole hunt.
  misses: number
  totalMisses: number
  result: 'right' | 'wrong' | null
  tapped?: Item
}

type HuntBannerProps = {
  hunt: Hunt
  level: number
  onAgain: () => void
  onRestart: () => void
  onStop: () => void
  roomOf: (item: Item) => string
}

function HuntBanner({ hunt, level, onAgain, onRestart, onStop, roomOf }: HuntBannerProps) {
  const total = hunt.targets.length
  if (hunt.index >= total) {
    const stars = huntStars(hunt.totalMisses)
    return (
      <div className="hunt-banner done" role="status">
        <strong>🎉 Du fandt alle {total} ting!</strong>
        <span className="hunt-stars" aria-label={`${stars} stjerner`}>
          {'★'.repeat(stars)}
          <span className="dim">{'★'.repeat(3 - stars)}</span>
        </span>
        <button type="button" className="primary" onClick={onRestart}>
          Spil igen
        </button>
        <button type="button" className="ghost" onClick={onStop}>
          Luk
        </button>
      </div>
    )
  }
  const target = hunt.targets[hunt.index]
  const hint: Hint = hintAfter(hunt.misses)
  // Level 1 reads the word as well; level 2 listens first and sees it after a wrong tap.
  const showWord = level === 1 || hint !== 'none'
  return (
    <div className={`hunt-banner ${hunt.result ?? ''}`} role="status">
      <span className="hunt-count">
        {hunt.index + 1}/{total}
      </span>
      <button type="button" className="speak-button" onClick={onAgain} aria-label="Hør igen">
        🔊
      </button>
      <div className="hunt-text">
        {hunt.result === 'right' && hunt.tapped ? (
          <strong>
            ✅ Yes! {hunt.tapped.emoji} {hunt.tapped.en} = {hunt.tapped.da}
          </strong>
        ) : (
          <>
            <strong>Find the {showWord ? target.en : '…'}!</strong>
            {hunt.result === 'wrong' && hunt.tapped && (
              <span className="hunt-wrong">
                Det var {hunt.tapped.en} ({hunt.tapped.da}). Prøv igen!
              </span>
            )}
            {hint !== 'none' && <span className="hunt-hint">På dansk: {target.da}</span>}
            {hint === 'room' && <span className="hunt-hint">Se efter i {roomOf(target)} – den lyser.</span>}
            {hint === 'none' && level !== 1 && <span className="hunt-hint">Lyt og find tingen i huset.</span>}
          </>
        )}
      </div>
      <button type="button" className="ghost hunt-stop" onClick={onStop} aria-label="Stop legen">
        ✕
      </button>
    </div>
  )
}

type FloorSceneProps = {
  floor: Floor
  // Both floors stay mounted (removing the HTML labels on the fly upsets React); only one is shown.
  shown: boolean
  // Room names and other signs; hidden in first person, where they would float through the walls.
  labels: boolean
  player: Player
  players: PlayerInfo[]
  // open: whether to open the room's games when the player gets there (only from its name).
  onRoom: (room: RoomId, open: boolean) => void
  onStairs: () => void
  onItem: (item: Item) => void
  // In "Find it!", after a few wrong taps the things with this word light up.
  hinted: string | null
  // Where the player is, so doors can open as they come near.
  avatar: React.RefObject<THREE.Vector3>
  avatarFloor: React.RefObject<Floor>
}

function FloorScene({ floor, shown, labels, player, players, onRoom, onStairs, onItem, hinted, avatar, avatarFloor }: FloorSceneProps) {
  const rooms = useMemo(() => (Object.values(ROOMS) as Room[]).filter((room) => room.floor === floor && room.shape), [floor])
  const walls = useMemo(() => wallsOn(floor), [floor])
  const doors = useMemo(() => DOORS.filter((door) => !door.kind && ROOMS[door.a].floor === floor), [floor])
  const items = useMemo(() => ITEMS.filter((item) => ROOMS[item.room].floor === floor), [floor])

  return (
    <group visible={shown}>
      {floor === 0 ? <Grass shown={shown && labels} /> : <Attic shown={shown && labels} />}
      {rooms.map((room) => (
        <RoomFloor
          key={room.id}
          room={room}
          name={roomName(room, players)}
          stars={room.playable ? roomStars(player, room.id) : null}
          here={player.position === room.id}
          shown={shown}
          labels={labels}
          onWalk={() => onRoom(room.id, false)}
          onOpen={() => onRoom(room.id, room.playable)}
        />
      ))}
      {walls.map((wall, index) => (
        <WallPiece key={index} wall={wall} floor={floor} height={labels ? WALL_HEIGHT : ROOM_HEIGHT} />
      ))}
      {doors.filter((door) => !door.open).map((door, index) => {
        const [x1, z1] = toWorld(door.from, floor)
        const [x2, z2] = toWorld(door.to, floor)
        const horizontal = door.from.y === door.to.y
        return (
          <mesh key={index} position={[(x1 + x2) / 2, 0.015, (z1 + z2) / 2]} receiveShadow>
            <boxGeometry args={horizontal ? [Math.abs(x2 - x1), 0.03, 0.2] : [0.2, 0.03, Math.abs(z2 - z1)]} />
            <meshStandardMaterial color="#b07a3a" />
          </mesh>
        )
      })}
      {doors.filter((door) => !door.open).map((door, index) => (
        <DoorLeaves key={index} door={door} floor={floor} wallHeight={labels ? WALL_HEIGHT : ROOM_HEIGHT} avatar={avatar} avatarFloor={avatarFloor} />
      ))}
      <Stairs floor={floor} shown={shown} labels={labels} onClick={onStairs} />
      {items.map((item) => (
        <Furniture
          key={item.id}
          item={item}
          floor={floor}
          shown={shown}
          // Only the things in the player's room carry a tag, so the house does not fill up with them.
          tagged={item.room === player.position || item.en === hinted}
          hinted={item.en === hinted}
          found={player.found.includes(item.id)}
          onTap={() => onItem(item)}
        />
      ))}
    </group>
  )
}

function Grass({ shown }: { shown: boolean }) {
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#a9d98b" />
      </mesh>
      <OutsideLabel point={{ x: 560, y: 90 }} text="🌳 Haven" shown={shown} />
      <OutsideLabel point={{ x: 470, y: 535 }} text="🌷 Indkørslen" shown={shown} />
    </>
  )
}

function Attic({ shown }: { shown: boolean }) {
  const [x1, z1] = toWorld({ x: ATTIC.x1, y: ATTIC.y1 }, 1)
  const [x2, z2] = toWorld({ x: ATTIC.x2, y: ATTIC.y2 }, 1)
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#c9d3dc" />
      </mesh>
      <mesh position={[(x1 + x2) / 2, 0.3, (z1 + z2) / 2]} castShadow receiveShadow>
        <boxGeometry args={[x2 - x1, 0.6, z2 - z1]} />
        <meshStandardMaterial color="#9aa5ae" />
      </mesh>
      <Label position={[(x1 + x2) / 2, 0.7, (z1 + z2) / 2]}>
        <div className="label3d outside" hidden={!shown}>
          Loft
        </div>
      </Label>
    </>
  )
}

function OutsideLabel({ point, text, shown }: { point: { x: number; y: number }; text: string; shown: boolean }) {
  const [x, z] = toWorld(point, 0)
  return (
    <Label position={[x, 0.1, z]}>
      <div className="label3d outside" hidden={!shown}>
        {text}
      </div>
    </Label>
  )
}

type RoomFloorProps = {
  room: Room
  name: string
  stars: number | null
  here: boolean
  shown: boolean
  labels: boolean
  // Tapping the floor walks there; tapping the name walks there and opens the games.
  onWalk: () => void
  onOpen: () => void
}

function RoomFloor({ room, name, stars, here, shown, labels, onWalk, onOpen }: RoomFloorProps) {
  const [hover, setHover] = useState(false)
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    pathPoints(room.shape!).forEach((point, index) => {
      const [x, z] = toWorld(point, room.floor)
      // The shape is drawn in the x/y plane and then laid flat, which turns y into -z.
      if (index === 0) shape.moveTo(x, -z)
      else shape.lineTo(x, -z)
    })
    const flat = new THREE.ShapeGeometry(shape)
    flat.rotateX(-Math.PI / 2)
    return flat
  }, [room])
  const colour = useMemo(() => {
    const base = new THREE.Color(room.fill ?? '#ffffff')
    return hover ? base.clone().offsetHSL(0, 0, 0.05) : base
  }, [room.fill, hover])
  const label = room.label ? toWorld(room.label, room.floor) : null

  return (
    <group>
      <mesh
        geometry={geometry}
        position={[0, 0.005, 0]}
        receiveShadow
        onClick={(event) => {
          if (!shown || !isTap(event)) return
          event.stopPropagation()
          onWalk()
        }}
        onPointerOver={(event) => {
          if (!shown) return
          event.stopPropagation()
          setHover(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHover(false)
          document.body.style.cursor = ''
        }}
      >
        <meshStandardMaterial color={colour} emissive={here ? '#ffffff' : '#000000'} emissiveIntensity={here ? 0.08 : 0} />
      </mesh>
      {!labels && !room.outside && (
        // A ceiling, only in first person. It lets light through so the rooms are not dark.
        <mesh geometry={geometry} position={[0, ROOM_HEIGHT, 0]} raycast={() => null}>
          <meshStandardMaterial color="#fbf8f2" side={THREE.DoubleSide} />
        </mesh>
      )}
      {label && (
        <Label position={[label[0], 0.05, label[1] + 0.2]}>
          <div
            className={room.compact ? 'label3d compact clickable' : 'label3d clickable'}
            role="button"
            tabIndex={0}
            aria-label={name}
            hidden={!shown || !labels}
            onClick={onOpen}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault()
                onOpen()
              }
            }}
          >
            <span className="label3d-emoji">{room.emoji}</span>
            <strong>{room.compact && room.short ? room.short : name}</strong>
            {!room.compact && <em>{room.en}</em>}
            {stars !== null && (
              <span className="label3d-stars">
                ★ {stars}/{MAX_ROOM_STARS}
              </span>
            )}
          </div>
        </Label>
      )}
    </group>
  )
}

type FurnitureProps = { item: Item; floor: Floor; shown: boolean; tagged: boolean; hinted: boolean; found: boolean; onTap: () => void }

// Simple shapes are enough: the point is the English word you hear when you tap the thing.
function Furniture({ item, floor, shown, tagged, hinted, found, onTap }: FurnitureProps) {
  const [x, z] = toWorld({ x: item.x, y: item.y }, floor)
  const w = item.w / UNITS_PER_METRE
  const d = item.d / UNITS_PER_METRE
  const tap = (event: ThreeEvent<MouseEvent>) => {
    if (!shown || !isTap(event)) return
    event.stopPropagation()
    onTap()
  }
  const material = <meshStandardMaterial color={item.colour} />
  let shape: React.ReactNode
  if (item.id === 'tree') {
    shape = (
      <>
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, 1.2, 10]} />
          <meshStandardMaterial color="#7a5230" />
        </mesh>
        <mesh position={[0, 1.7, 0]} castShadow>
          <sphereGeometry args={[w / 1.3, 16, 12]} />
          {material}
        </mesh>
      </>
    )
  } else if (item.round && item.h < 0.4) {
    shape = (
      <mesh position={[0, w / 2, 0]} castShadow>
        <sphereGeometry args={[w / 2, 16, 12]} />
        {material}
      </mesh>
    )
  } else if (item.round) {
    shape = (
      <mesh position={[0, item.h / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[w / 2, w / 2, item.h, 20]} />
        {material}
      </mesh>
    )
  } else {
    shape = (
      <mesh position={[0, item.h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, item.h, d]} />
        {material}
      </mesh>
    )
  }
  const top = item.id === 'tree' ? 2.4 : item.round && item.h < 0.4 ? w : item.h
  return (
    <group
      position={[x, 0, z]}
      onClick={tap}
      onPointerOver={() => {
        if (shown) document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = ''
      }}
    >
      {shape}
      <Label position={[0, top + 0.22, 0]}>
        <button
          type="button"
          className={['item-tag', found && 'found', hinted && 'hinted'].filter(Boolean).join(' ')}
          data-item={item.id}
          hidden={!shown || !tagged}
          onClick={onTap}
          aria-label={found ? item.en : 'Tryk og hør, hvad det hedder'}
        >
          {item.emoji}
        </button>
      </Label>
    </group>
  )
}

const SILL = 0.8 // metres up to the bottom of a window
const DOOR_TOP = 2.0 // metres; lower in the overview, where the walls are low
const OPEN_DISTANCE = 1.4 // metres from a door at which it opens

// A wall, cut into pieces around its windows: full height between windows, and below and above each one.
function WallPiece({ wall, floor, height }: { wall: Wall; floor: Floor; height: number }) {
  const horizontal = wall.from.y === wall.to.y
  const [a, b] = horizontal ? [wall.from.x, wall.to.x].sort((p, q) => p - q) : [wall.from.y, wall.to.y].sort((p, q) => p - q)
  const at = horizontal ? wall.from.y : wall.from.x
  const windowTop = Math.min(DOOR_TOP, height - 0.2)
  const pieces: { from: number; to: number; bottom: number; top: number }[] = []
  let cursor = a
  for (const [w1, w2] of [...wall.windows].sort((p, q) => p[0] - q[0])) {
    pieces.push({ from: cursor, to: w1, bottom: 0, top: height })
    pieces.push({ from: w1, to: w2, bottom: 0, top: SILL })
    pieces.push({ from: w1, to: w2, bottom: windowTop, top: height })
    cursor = w2
  }
  pieces.push({ from: cursor, to: b, bottom: 0, top: height })

  const centre = (from: number, to: number) => toWorld(horizontal ? { x: (from + to) / 2, y: at } : { x: at, y: (from + to) / 2 }, floor)
  const material = wall.glass ? <meshStandardMaterial color="#bfe6ff" transparent opacity={0.35} /> : <meshStandardMaterial color="#f5f0e6" />
  return (
    <>
      {pieces.map((piece, index) => {
        // Overlap the corners a little so walls meet without gaps.
        const extra = (piece.from === a ? WALL_THICKNESS / 2 : 0) + (piece.to === b ? WALL_THICKNESS / 2 : 0)
        const shift = ((piece.to === b ? WALL_THICKNESS / 2 : 0) - (piece.from === a ? WALL_THICKNESS / 2 : 0)) / 2
        const length = (piece.to - piece.from) / UNITS_PER_METRE + extra
        const [x, z] = centre(piece.from, piece.to)
        const size: [number, number, number] = horizontal
          ? [length, piece.top - piece.bottom, WALL_THICKNESS]
          : [WALL_THICKNESS, piece.top - piece.bottom, length]
        if (length <= 0 || piece.top <= piece.bottom) return null
        return (
          <mesh
            key={index}
            position={[horizontal ? x + shift : x, (piece.bottom + piece.top) / 2, horizontal ? z : z + shift]}
            castShadow={!wall.glass}
            receiveShadow
          >
            <boxGeometry args={size} />
            {material}
          </mesh>
        )
      })}
      {wall.windows.map(([w1, w2], index) => {
        const [x, z] = centre(w1, w2)
        return <WindowPane key={`w${index}`} x={x} z={z} horizontal={horizontal} width={(w2 - w1) / UNITS_PER_METRE} bottom={SILL} top={windowTop} />
      })}
    </>
  )
}

type WindowPaneProps = { x: number; z: number; horizontal: boolean; width: number; bottom: number; top: number }

// One big pane of glass in a white frame.
function WindowPane({ x, z, horizontal, width, bottom, top }: WindowPaneProps) {
  const height = top - bottom
  const middle = (top + bottom) / 2
  const bar = 0.05
  const depth = WALL_THICKNESS + 0.02
  const along = (length: number, thick: number): [number, number, number] =>
    horizontal ? [length, thick, depth] : [depth, thick, length]
  const across = (length: number, thick: number): [number, number, number] =>
    horizontal ? [thick, length, depth] : [depth, length, thick]
  const offset = (d: number): [number, number] => (horizontal ? [x + d, z] : [x, z + d])
  const frame = <meshStandardMaterial color="#ffffff" />
  return (
    <group>
      <mesh position={[x, middle, z]}>
        <boxGeometry args={horizontal ? [width, height, 0.02] : [0.02, height, width]} />
        <meshStandardMaterial color="#cfeaff" transparent opacity={0.35} />
      </mesh>
      {[bottom + bar / 2, top - bar / 2].map((y, index) => (
        <mesh key={`h${index}`} position={[x, y, z]}>
          <boxGeometry args={along(width, bar)} />
          {frame}
        </mesh>
      ))}
      {[-width / 2 + bar / 2, width / 2 - bar / 2].map((d, index) => {
        const [px, pz] = offset(d)
        return (
          <mesh key={`v${index}`} position={[px, middle, pz]}>
            <boxGeometry args={across(height, bar)} />
            {frame}
          </mesh>
        )
      })}
    </group>
  )
}

type DoorLeavesProps = {
  door: Door
  floor: Floor
  wallHeight: number
  avatar: React.RefObject<THREE.Vector3>
  avatarFloor: React.RefObject<Floor>
}

// The door itself: it swings open (the garage door rolls up) when the player comes near.
function DoorLeaves({ door, floor, wallHeight, avatar, avatarFloor }: DoorLeavesProps) {
  const horizontal = door.from.y === door.to.y
  const [a, b] = horizontal ? [door.from.x, door.to.x].sort((p, q) => p - q) : [door.from.y, door.to.y].sort((p, q) => p - q)
  const at = horizontal ? door.from.y : door.from.x
  const length = (b - a) / UNITS_PER_METRE
  const doorTop = Math.min(DOOR_TOP, wallHeight - 0.2)
  const point = (along: number) => toWorld(horizontal ? { x: along, y: at } : { x: at, y: along }, floor)
  const [mx, mz] = point((a + b) / 2)

  const inside = ROOMS[doorOpensInto(door)]
  const side = Math.sign((horizontal ? inside.spot.y - at : inside.spot.x - at) || 1)
  const kind = door.label === 'Garageport' ? 'garage' : 'single'
  const colour = door.label === 'Hoveddør' ? '#2f5d50' : kind === 'garage' ? '#d5d8dc' : '#faf6ee'

  const hinges = useRef<(THREE.Group | null)[]>([])
  const panel = useRef<THREE.Mesh>(null)
  const open = useRef(0)

  useFrame((_, delta) => {
    const here = avatar.current
    const near = avatarFloor.current === floor && Math.hypot(here.x - mx, here.z - mz) < OPEN_DISTANCE + length / 2
    open.current += ((near ? 1 : 0) - open.current) * Math.min(1, delta * 6)
    const angle = open.current * 1.45
    hinges.current.forEach((hinge) => {
      if (!hinge) return
      hinge.rotation.y = (horizontal ? -side : side) * angle
    })
    if (panel.current) {
      const shown = 1 - open.current * 0.92
      panel.current.scale.y = shown
      panel.current.position.y = doorTop - (doorTop * shown) / 2
    }
  })

  const leaf = (leafLength: number) => (
    <>
      <mesh position={horizontal ? [leafLength / 2, doorTop / 2, 0] : [0, doorTop / 2, leafLength / 2]} castShadow>
        <boxGeometry args={horizontal ? [leafLength - 0.02, doorTop - 0.02, 0.04] : [0.04, doorTop - 0.02, leafLength - 0.02]} />
        <meshStandardMaterial color={colour} />
      </mesh>
      <mesh
        position={
          horizontal ? [leafLength - 0.1, doorTop * 0.48, 0.04] : [0.04, doorTop * 0.48, leafLength - 0.1]
        }
      >
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#c9a227" metalness={0.6} roughness={0.3} />
      </mesh>
    </>
  )

  const [ax, az] = point(a)
  return (
    <group>
      {kind === 'garage' ? (
        <mesh ref={panel} position={[mx, doorTop / 2, mz]} castShadow>
          <boxGeometry args={horizontal ? [length, doorTop, 0.06] : [0.06, doorTop, length]} />
          <meshStandardMaterial color={colour} />
        </mesh>
      ) : (
        <>
          <group ref={(node) => void (hinges.current[0] = node)} position={[ax, 0, az]}>
            {leaf(length)}
          </group>
        </>
      )}
      {wallHeight - doorTop > 0.01 && (
        // The wall above the door.
        <mesh position={[mx, (doorTop + wallHeight) / 2, mz]} castShadow>
          <boxGeometry args={horizontal ? [length, wallHeight - doorTop, WALL_THICKNESS] : [WALL_THICKNESS, wallHeight - doorTop, length]} />
          <meshStandardMaterial color="#f5f0e6" />
        </mesh>
      )}
    </group>
  )
}

// A wooden railing along the open side of the stairs, with a handrail that follows the steps.
function Railing() {
  const [x1, z] = toWorld({ x: STAIRS_RAIL.x1, y: (STAIRS_RAIL.y1 + STAIRS_RAIL.y2) / 2 }, 0)
  const [x2] = toWorld({ x: STAIRS_RAIL.x2, y: 0 }, 0)
  const posts = 6
  const heightAt = (x: number) => stairHeight(fromWorld(x, z - 0.1, 0)) + 0.85
  const low = heightAt(x1 + 0.05)
  const high = heightAt(x2 - 0.05)
  const length = Math.hypot(x2 - x1, high - low)
  return (
    <group>
      {Array.from({ length: posts }, (_, index) => {
        const x = x1 + ((x2 - x1) * (index + 0.5)) / posts
        const top = heightAt(x)
        return (
          <mesh key={index} position={[x, top / 2, z]} castShadow>
            <boxGeometry args={[0.04, top, 0.04]} />
            <meshStandardMaterial color="#8b5e34" />
          </mesh>
        )
      })}
      <mesh position={[(x1 + x2) / 2, (low + high) / 2, z]} rotation={[0, 0, Math.atan2(high - low, x2 - x1)]} castShadow>
        <boxGeometry args={[length, 0.06, 0.07]} />
        <meshStandardMaterial color="#a0703f" />
      </mesh>
    </group>
  )
}

function Stairs({ floor, shown, labels, onClick }: { floor: Floor; shown: boolean; labels: boolean; onClick: () => void }) {
  const box =
    floor === 0
      ? { x: STAIRS_BOX.x1, y: STAIRS_BOX.y1, w: STAIRS_BOX.x2 - STAIRS_BOX.x1, h: STAIRS_BOX.y2 - STAIRS_BOX.y1 }
      : { x: 316, y: 286, w: 80, h: 38 }
  const steps = floor === 0 ? STAIR_STEPS : Math.round(box.w / 14)
  const stepWidth = box.w / steps / UNITS_PER_METRE
  const [startX, startZ] = toWorld({ x: box.x, y: box.y }, floor)
  const depth = box.h / UNITS_PER_METRE
  const handlers = {
    onClick: (event: ThreeEvent<MouseEvent>) => {
      if (!shown || !isTap(event)) return
      event.stopPropagation()
      onClick()
    },
    onPointerOver: () => {
      if (shown) document.body.style.cursor = 'pointer'
    },
    onPointerOut: () => {
      document.body.style.cursor = ''
    },
  }
  return (
    <group {...handlers}>
      {Array.from({ length: steps }, (_, index) => {
        // Downstairs the steps rise from the living-room end (west) towards the east; upstairs they go
        // down into a dark opening.
        const height =
          floor === 0 ? stairHeight({ x: box.x + (index + 0.5) * (box.w / steps), y: box.y + box.h / 2 }) : 0.04
        return (
          <mesh
            key={index}
            position={[startX + stepWidth * (index + 0.5), height / 2, startZ + depth / 2]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[stepWidth * 0.96, height, depth]} />
            <meshStandardMaterial color={floor === 0 ? '#c8a27a' : index % 2 ? '#5c4a3a' : '#6b5745'} />
          </mesh>
        )
      })}
      {floor === 0 && <Railing />}
      <Label
        position={[startX + (floor === 0 ? box.w * 0.15 : box.w * 0.5) / UNITS_PER_METRE, 0.4, startZ + depth + 0.15]}
      >
        <div
          className="label3d outside clickable"
          role="button"
          tabIndex={0}
          hidden={!shown || !labels}
          onClick={onClick}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              onClick()
            }
          }}
        >
          {floor === 0 ? '⬆️ Trappe op' : '⬇️ Trappe ned'}
        </div>
      </Label>
    </group>
  )
}

type WalkerProps = {
  look: Appearance
  avatar: string
  visible: boolean
  position: React.RefObject<THREE.Vector3>
  floor: React.RefObject<Floor>
  room: RoomId
  walk: React.RefObject<Walk | null>
  readInput: () => Stick
  lookRef: React.RefObject<Look>
  firstPerson: React.RefObject<boolean>
  onFloor: (floor: Floor) => void
  onArrive: (room: RoomId) => void
  onCancel: () => void
  onRoom: (room: RoomId) => void
}

function Walker({
  look,
  avatar,
  visible,
  position,
  floor,
  room,
  walk,
  readInput,
  lookRef,
  firstPerson,
  onFloor,
  onArrive,
  onCancel,
  onRoom,
}: WalkerProps) {
  const group = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  // Which walk we are on and how far along it, kept here so the walk itself is never changed.
  const progress = useRef<{ walk: Walk | null; index: number }>({ walk: null, index: 1 })
  // The stairs only work again after the player has stepped off them.
  const stairsArmed = useRef(true)
  const lastRoom = useRef<RoomId>(room)
  const camera = useThree((state) => state.camera)

  function face(dx: number, dz: number) {
    lookRef.current.heading = Math.atan2(dx, dz)
  }

  useFrame((state, delta) => {
    const here = position.current
    const dt = Math.min(delta, 0.1)
    let moving = false
    const stick = readInput()
    const pushing = Math.hypot(stick.x, stick.y) > 0.15

    if (pushing && walk.current) onCancel()

    const current = walk.current
    if (current && progress.current.walk !== current) progress.current = { walk: current, index: 1 }
    if (current) {
      const point = current.points[progress.current.index]
      if (point.floor !== floor.current) {
        // Up or down the stairs: appear on the other floor.
        here.copy(worldOf(point))
        onFloor(point.floor)
        progress.current.index++
      } else {
        const goal = worldOf(point)
        const step = WALK_SPEED * dt
        if (here.distanceTo(goal) <= step) {
          here.copy(goal)
          progress.current.index++
        } else {
          const direction = goal.clone().sub(here).normalize()
          here.addScaledVector(direction, step)
          face(direction.x, direction.z)
          moving = true
        }
      }
      if (progress.current.index >= current.points.length) {
        lastRoom.current = current.target
        onArrive(current.target)
      }
    } else if (pushing) {
      let move: THREE.Vector3
      if (firstPerson.current) {
        // Through the player's eyes: left and right turn, up and down walk forwards and backwards.
        lookRef.current.heading -= stick.x * TURN_SPEED * dt
        const heading = lookRef.current.heading
        move = new THREE.Vector3(Math.sin(heading), 0, Math.cos(heading)).multiplyScalar(stick.y)
      } else {
        // Walk relative to the camera: forward is away from the viewer.
        const forward = new THREE.Vector3()
        camera.getWorldDirection(forward)
        forward.y = 0
        forward.normalize()
        const right = new THREE.Vector3(-forward.z, 0, forward.x)
        move = forward.multiplyScalar(stick.y).add(right.multiplyScalar(stick.x))
      }
      if (move.lengthSq() > 1) move.normalize()
      move.multiplyScalar(FREE_SPEED * dt * UNITS_PER_METRE)

      const onFloorNow = floor.current
      // Small steps, so a slow frame cannot carry the player through a wall.
      const steps = Math.max(1, Math.ceil(move.length() / 3))
      let next = fromWorld(here.x, here.z, onFloorNow)
      for (let i = 0; i < steps; i++) next = slide(next, move.x / steps, move.z / steps, onFloorNow)
      const [wx, wz] = toWorld(next, onFloorNow)
      if (wx !== here.x || wz !== here.z) {
        // In first person the player keeps facing forwards, also when stepping back.
        if (!firstPerson.current) face(move.x, move.z)
        moving = true
      }
      here.set(wx, 0, wz)

      // Walking east off the top step goes upstairs; walking west into the opening upstairs goes down.
      const stairs = onFloorNow === 0 ? STAIRS_UP : STAIRS_DOWN
      const heading = onFloorNow === 0 ? move.x > 0 : move.x < 0
      const onStairs = inRect(next, stairs) && heading
      if (onStairs && stairsArmed.current) {
        stairsArmed.current = false
        const otherFloor: Floor = onFloorNow === 0 ? 1 : 0
        const arrival = otherFloor === 1 ? ARRIVE_UPSTAIRS : ARRIVE_DOWNSTAIRS
        here.copy(worldOf({ floor: otherFloor, ...arrival }))
        onFloor(otherFloor)
        const arrivedIn = otherFloor === 1 ? 'landing' : 'playroom'
        lastRoom.current = arrivedIn
        onRoom(arrivedIn)
      } else {
        if (!onStairs) stairsArmed.current = true
        const inRoom = roomAt(next, onFloorNow)
        if (inRoom && inRoom !== lastRoom.current) {
          lastRoom.current = inRoom
          onRoom(inRoom)
        }
      }
    }

    if (group.current) {
      group.current.rotation.y = lookRef.current.heading
      group.current.position.copy(here)
      // Climb the steps on the ground floor.
      if (floor.current === 0) group.current.position.y = stairHeight(fromWorld(here.x, here.z, 0))
    }
    if (body.current) body.current.position.y = moving ? Math.abs(Math.sin(state.clock.elapsedTime * 10)) * 0.06 : 0
  })

  return (
    <group ref={group} visible={visible}>
      <group ref={body}>
        <Figure look={look} />
        <Label position={[0, 1.25, 0]}>
          <div className="avatar3d" hidden={!visible}>
            {avatar}
          </div>
        </Label>
      </group>
    </group>
  )
}

type CameraRigProps = {
  target: React.RefObject<THREE.Vector3>
  firstPerson: boolean
  lookRef: React.RefObject<Look>
  floor: React.RefObject<Floor>
}

// Overview: keeps the camera centred on the avatar while the player can still turn and zoom.
// First person: puts the camera in the player's head, looking where they face.
function CameraRig({ target, firstPerson, lookRef, floor }: CameraRigProps) {
  const controls = useRef<OrbitControlsImpl>(null)
  const camera = useThree((state) => state.camera)
  const first = useRef(true)

  useEffect(() => {
    // Back in the overview, start again from above the player.
    if (!firstPerson) first.current = true
  }, [firstPerson])

  useFrame((state) => {
    // A wider view and a near plane close enough that walls right in front do not get cut away.
    const lens = state.camera as THREE.PerspectiveCamera
    const fov = firstPerson ? 70 : 45
    if (lens.fov !== fov) {
      lens.fov = fov
      lens.near = firstPerson ? 0.03 : 0.1
      lens.updateProjectionMatrix()
    }
    if (firstPerson) {
      const here = target.current
      const { heading, pitch } = lookRef.current
      const height = EYE_HEIGHT + (floor.current === 0 ? stairHeight(fromWorld(here.x, here.z, 0)) : 0)
      camera.position.set(here.x, height, here.z)
      camera.lookAt(
        here.x + Math.sin(heading) * Math.cos(pitch),
        height + Math.sin(pitch),
        here.z + Math.cos(heading) * Math.cos(pitch),
      )
      return
    }
    const orbit = controls.current
    if (!orbit) return
    const goal = target.current.clone().setY(0.5)
    if (first.current) {
      camera.position.set(goal.x, goal.y + 9, goal.z + 7)
      orbit.target.copy(goal)
      first.current = false
    }
    const shift = goal.sub(orbit.target).multiplyScalar(0.12)
    orbit.target.add(shift)
    camera.position.add(shift)
    orbit.update()
  })

  return (
    <OrbitControls
      ref={controls}
      enabled={!firstPerson}
      enablePan={false}
      minDistance={4}
      maxDistance={20}
      minPolarAngle={0.35}
      maxPolarAngle={1.15}
      enableDamping
    />
  )
}

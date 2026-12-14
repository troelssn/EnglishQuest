import { lazy, Suspense, useState } from 'react'
import type { RoomId } from '../house'
import type { Player, PlayerInfo } from '../players'
import { load, save } from '../storage'
import { HouseMap } from './HouseMap'

// Loaded only when someone switches to 3D, so the 2D map stays quick to open.
const House3D = lazy(() => import('./House3D'))

type View = '2d' | '3d'
const VIEW_KEY = 'englishquest.view'

type Props = {
  player: Player
  players: PlayerInfo[]
  onMove: (room: RoomId) => void
  onEnter: (room: RoomId) => void
  paused: boolean
  onFind: (itemId: string) => void
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function HouseView(props: Props) {
  const [canUse3D] = useState(hasWebGL)
  const [view, setView] = useState<View>(() => (canUse3D ? load<View>(VIEW_KEY, '2d') : '2d'))

  function choose(next: View) {
    setView(next)
    save(VIEW_KEY, next)
  }

  return (
    <>
      {canUse3D && (
        <div className="view-switch" role="group" aria-label="Visning">
          <button type="button" className={view === '2d' ? 'tab active' : 'tab'} aria-pressed={view === '2d'} onClick={() => choose('2d')}>
            🗺️ 2D-kort
          </button>
          <button type="button" className={view === '3d' ? 'tab active' : 'tab'} aria-pressed={view === '3d'} onClick={() => choose('3d')}>
            🧊 3D-hus
          </button>
        </div>
      )}
      {view === '3d' ? (
        <Suspense fallback={<p className="card muted">Bygger huset i 3D…</p>}>
          <House3D {...props} />
        </Suspense>
      ) : (
        <HouseMap player={props.player} players={props.players} onMove={props.onMove} onEnter={props.onEnter} />
      )}
    </>
  )
}

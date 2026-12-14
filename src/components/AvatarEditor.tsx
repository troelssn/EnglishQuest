import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type * as THREE from 'three'
import {
  HAIR_COLOURS,
  HAIR_STYLES,
  HATS,
  SHIRT_COLOURS,
  SKIN_TONES,
  TROUSER_COLOURS,
  DEFAULT_APPEARANCE,
  type Appearance,
  type Choice,
} from '../appearance'
import { possessive } from '../names'
import type { PlayerId } from '../players'
import { speak } from '../speech'
import { hasWebGL } from '../webgl'
import { Figure } from './Figure'

type Props = {
  playerId: PlayerId
  name: string
  look: Appearance
  onChange: (look: Appearance) => void
  onClose: () => void
}

type Row = { key: keyof Appearance; en: string; da: string; choices: Choice[]; colours: boolean }

const ROWS: Row[] = [
  { key: 'skin', en: 'Skin', da: 'Hud', choices: SKIN_TONES, colours: true },
  { key: 'hairStyle', en: 'Hair', da: 'Frisure', choices: HAIR_STYLES, colours: false },
  { key: 'hair', en: 'Hair colour', da: 'Hårfarve', choices: HAIR_COLOURS, colours: true },
  { key: 'shirt', en: 'T-shirt', da: 'Trøje', choices: SHIRT_COLOURS, colours: true },
  { key: 'trousers', en: 'Trousers', da: 'Bukser', choices: TROUSER_COLOURS, colours: true },
  { key: 'hat', en: 'On your head', da: 'På hovedet', choices: HATS, colours: false },
]

const PICTURES: Record<string, string> = {
  short: '💇',
  long: '👱‍♀️',
  ponytail: '🎀',
  pigtails: '👧',
  bun: '🍡',
  none: '🚫',
  cap: '🧢',
  crown: '👑',
  bow: '🎀',
  headphones: '🎧',
}

// The child dresses up their figure. Every choice is said aloud in English ("pink", "a crown").
export default function AvatarEditor({ playerId, name, look, onChange, onClose }: Props) {
  function choose(row: Row, choice: Choice) {
    onChange({ ...look, [row.key]: choice.id })
    speak(row.colours && row.key !== 'skin' ? `${choice.en} ${row.en.toLowerCase().replace('hair colour', 'hair')}` : choice.en)
  }

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={`${possessive(name)} figur`}>
      <div className="panel avatar-editor">
        <div className="panel-header">
          <span className="panel-emoji">🎨</span>
          <div>
            <h2>{possessive(name)} figur</h2>
            <p className="muted">Vælg, hvordan du ser ud i 3D-huset. Tryk, og hør det på engelsk.</p>
          </div>
        </div>
        <div className="avatar-layout">
          {hasWebGL() && (
            <div className="avatar-preview">
              <Canvas camera={{ position: [0, 0.6, 3], fov: 30 }} onCreated={({ camera }) => camera.lookAt(0, 0.5, 0)}>
                <ambientLight intensity={0.9} />
                <directionalLight position={[2, 3, 2]} intensity={1.4} />
                <Turntable>
                  <Figure look={look} />
                </Turntable>
              </Canvas>
            </div>
          )}
          <div className="avatar-rows">
            {ROWS.map((row) => (
              <fieldset key={row.key} className="avatar-row">
                <legend>
                  {row.en} <span className="muted">· {row.da}</span>
                </legend>
                <div className="avatar-choices">
                  {row.choices.map((choice) => {
                    const selected = look[row.key] === choice.id
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        className={selected ? 'avatar-choice selected' : 'avatar-choice'}
                        aria-pressed={selected}
                        title={`${choice.en} · ${choice.da}`}
                        aria-label={`${choice.en} (${choice.da})`}
                        onClick={() => choose(row, choice)}
                      >
                        {row.colours ? (
                          <span className="swatch" style={{ background: choice.id }} />
                        ) : (
                          <>
                            <span aria-hidden="true">{PICTURES[choice.id]}</span> {choice.en.replace(/^an? /, '')}
                          </>
                        )}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        </div>
        <div className="dialog-actions">
          <button type="button" className="ghost" onClick={() => onChange(DEFAULT_APPEARANCE[playerId])}>
            ↺ Start forfra
          </button>
          <button type="button" className="primary" onClick={onClose}>
            Færdig
          </button>
        </div>
      </div>
    </div>
  )
}

// Turns the figure slowly so the child sees it from all sides.
function Turntable({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.6
  })
  return (
    <group ref={group} position={[0, -0.1, 0]}>
      {children}
    </group>
  )
}

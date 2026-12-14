import { useRef, useState } from 'react'

export type Stick = { x: number; y: number }

const REACH = 44 // pixels the knob can move from the centre

// An on-screen stick for touch screens. It writes into a ref so the 3D loop can read it every frame
// without re-rendering React.
export function Joystick({ stickRef }: { stickRef: React.RefObject<Stick> }) {
  const base = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const pointer = useRef<number | null>(null)

  function update(clientX: number, clientY: number) {
    const rect = base.current!.getBoundingClientRect()
    let dx = clientX - (rect.left + rect.width / 2)
    let dy = clientY - (rect.top + rect.height / 2)
    const length = Math.hypot(dx, dy)
    if (length > REACH) {
      dx = (dx / length) * REACH
      dy = (dy / length) * REACH
    }
    setKnob({ x: dx, y: dy })
    // Screen y grows downwards; pushing up means walking forward.
    stickRef.current = { x: dx / REACH, y: -dy / REACH }
  }

  function release() {
    pointer.current = null
    setKnob({ x: 0, y: 0 })
    stickRef.current = { x: 0, y: 0 }
  }

  return (
    <div
      ref={base}
      className="joystick"
      aria-hidden="true"
      onPointerDown={(event) => {
        event.preventDefault()
        pointer.current = event.pointerId
        event.currentTarget.setPointerCapture(event.pointerId)
        update(event.clientX, event.clientY)
      }}
      onPointerMove={(event) => {
        if (pointer.current === event.pointerId) update(event.clientX, event.clientY)
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
    >
      <div className="joystick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
    </div>
  )
}

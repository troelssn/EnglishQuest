import type { RoundFlow } from './roundFlow'
import { speak } from '../speech'


export function SpeakButton({ text, slow = false, label }: { text: string; slow?: boolean; label?: string }) {
  return (
    <button type="button" className="speak-button" onClick={() => speak(text, slow)} aria-label={`Hør: ${text}`}>
      {slow ? '🐢' : '🔊'}
      {label && <span>{label}</span>}
    </button>
  )
}

export function Stars({ count, max = 3 }: { count: number; max?: number }) {
  return (
    <span className="stars" aria-label={`${count} af ${max} stjerner`}>
      {Array.from({ length: max }, (_, index) => (
        <span key={index} className={index < count ? 'star on' : 'star'}>
          ★
        </span>
      ))}
    </span>
  )
}

export function Progress({ index, total }: { index: number; total: number }) {
  return (
    <div className="round-progress" aria-label={`Opgave ${index + 1} af ${total}`}>
      <div className="round-progress-fill" style={{ width: `${(index / total) * 100}%` }} />
      <span>
        {index + 1} / {total}
      </span>
    </div>
  )
}

export function Feedback({ flow, children }: { flow: RoundFlow; children?: React.ReactNode }) {
  if (flow.result === null) return null
  return (
    <div className={flow.result ? 'feedback good' : 'feedback bad'} role="status">
      <strong>{flow.result ? `✅ ${flow.praise}` : '❌ Ikke helt'}</strong>
      {children}
      {!flow.result && (
        <button type="button" className="primary" onClick={flow.next} autoFocus>
          Næste ➜
        </button>
      )}
    </div>
  )
}

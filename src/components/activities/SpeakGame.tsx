import { useEffect, useMemo, useRef, useState } from 'react'
import type { Word } from '../../content'
import { shuffle, speechMatches, wordsFor } from '../../quiz'
import { canListen, listenOnce, speak } from '../../speech'
import { useRoundFlow, type RoundFlow } from '../roundFlow'
import { Feedback, Progress, SpeakButton } from '../ui'
import type { GameProps } from './types'

const MAX_TRIES = 3

// Say the English word out loud. Uses speech recognition where the browser has it,
// otherwise the player listens, repeats and says whether they did.
export function SpeakGame({ content, level, onFinish }: GameProps) {
  const rounds = useMemo(() => shuffle(wordsFor(content, level)).slice(0, level === 1 ? 4 : 6), [content, level])
  const flow = useRoundFlow(rounds.length, onFinish)
  const [micBlocked, setMicBlocked] = useState(false)
  const useMic = canListen() && !micBlocked
  return (
    <div className="game">
      <Progress index={flow.index} total={rounds.length} />
      <Round key={flow.index} word={rounds[flow.index]} flow={flow} useMic={useMic} onMicBlocked={() => setMicBlocked(true)} />
      {!useMic && (
        <p className="muted small">
          {micBlocked
            ? 'Mikrofonen er slået fra, så du svarer selv, om du sagde ordet.'
            : 'Din browser kan ikke lytte med, så du svarer selv, om du sagde ordet. Prøv Chrome, Edge eller Safari.'}
        </p>
      )}
    </div>
  )
}

type RoundProps = { word: Word; flow: RoundFlow; useMic: boolean; onMicBlocked: () => void }

function Round({ word, flow, useMic, onMicBlocked }: RoundProps) {
  const [listening, setListening] = useState(false)
  const [heard, setHeard] = useState<string | null>(null)
  const [tries, setTries] = useState(0)
  const stopRef = useRef<() => void>(() => {})

  useEffect(() => () => stopRef.current(), [])

  async function listen() {
    if (listening || flow.result !== null) return
    window.speechSynthesis?.cancel()
    setListening(true)
    setHeard(null)
    const { result, stop } = listenOnce()
    stopRef.current = stop
    try {
      const alternatives = await result
      const ok = speechMatches(alternatives, word.en)
      setHeard(alternatives[0] ?? '')
      const used = tries + 1
      setTries(used)
      if (ok) flow.answer(true)
      else if (used >= MAX_TRIES) flow.answer(false)
    } catch (error) {
      const code = error instanceof Error ? error.message : ''
      if (code === 'not-allowed' || code === 'service-not-allowed') onMicBlocked()
      else setHeard('')
    } finally {
      setListening(false)
    }
  }

  return (
    <>
      <div className="prompt">
        <div className="prompt-emoji">{word.emoji}</div>
        <p className="prompt-word">
          {word.en} <SpeakButton text={word.en} />
        </p>
        <p className="muted">({word.da})</p>
      </div>

      {flow.result === null &&
        (useMic ? (
          <div className="speak-area">
            <button type="button" className={listening ? 'mic listening' : 'mic'} onClick={listen} disabled={listening}>
              🎤 {listening ? 'Jeg lytter…' : 'Tryk og sig ordet'}
            </button>
            {heard !== null && !listening && (
              <p className="heard">
                {heard ? (
                  <>
                    Jeg hørte: <em>“{heard}”</em>. Prøv igen!
                  </>
                ) : (
                  'Jeg hørte ikke noget. Prøv igen!'
                )}{' '}
                ({tries}/{MAX_TRIES})
              </p>
            )}
            {tries > 0 && (
              <button type="button" className="link" onClick={() => flow.answer(false)}>
                Spring over
              </button>
            )}
          </div>
        ) : (
          <div className="speak-area">
            <p>Lyt, og sig ordet højt. Sagde du det?</p>
            <div className="row">
              <button type="button" className="primary" onClick={() => flow.answer(true)}>
                ✅ Ja, jeg sagde det
              </button>
              <button type="button" className="secondary" onClick={() => speak(word.en, true)}>
                🐢 Hør det langsomt
              </button>
            </div>
          </div>
        ))}

      <Feedback flow={flow}>
        <span>
          <strong>{word.en}</strong> <SpeakButton text={word.en} />
        </span>
      </Feedback>
    </>
  )
}

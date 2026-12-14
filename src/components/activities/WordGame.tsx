import { useMemo, useState } from 'react'
import { typedMatches, wordRounds, type WordRound } from '../../quiz'
import { speak } from '../../speech'
import { useRoundFlow, type RoundFlow } from '../roundFlow'
import { Feedback, Progress, SpeakButton } from '../ui'
import type { GameProps } from './types'

// See a picture and the Danish word, find (or on level 2 sometimes type) the English word.
export function WordGame({ content, level, onFinish }: GameProps) {
  const rounds = useMemo(() => wordRounds(content, level), [content, level])
  const flow = useRoundFlow(rounds.length, onFinish)
  return (
    <div className="game">
      <Progress index={flow.index} total={rounds.length} />
      <Round key={flow.index} round={rounds[flow.index]} flow={flow} />
    </div>
  )
}

function Round({ round, flow }: { round: WordRound; flow: RoundFlow }) {
  const [typed, setTyped] = useState('')
  const [picked, setPicked] = useState<string | null>(null)
  const { word } = round

  function choose(en: string) {
    if (flow.result !== null) return
    setPicked(en)
    flow.answer(en === word.en)
    speak(word.en)
  }

  function check() {
    if (flow.result !== null || !typed.trim()) return
    flow.answer(typedMatches(typed, word.en))
    speak(word.en)
  }

  return (
    <>
      <div className="prompt">
        <div className="prompt-emoji">{word.emoji}</div>
        <p className="prompt-text">
          Hvad hedder <strong>{word.da}</strong> på engelsk?
        </p>
      </div>

      {round.typed ? (
        <form
          className="type-answer"
          onSubmit={(event) => {
            event.preventDefault()
            check()
          }}
        >
          <p className="hint" aria-hidden="true">
            {word.en
              .split('')
              .map((letter, index) => (letter === ' ' ? '\u00a0' : index === 0 ? letter : '_'))
              .join(' ')}
          </p>
          <input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            disabled={flow.result !== null}
            autoFocus
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            aria-label="Skriv ordet på engelsk"
          />
          <button className="primary" type="submit" disabled={flow.result !== null || !typed.trim()}>
            Tjek
          </button>
        </form>
      ) : (
        <div className="choices">
          {round.choices.map((choice) => {
            const state =
              flow.result === null ? '' : choice.en === word.en ? 'right' : choice.en === picked ? 'wrong' : 'dim'
            return (
              <button key={choice.en} type="button" className={`choice ${state}`} onClick={() => choose(choice.en)}>
                {choice.en}
              </button>
            )
          })}
        </div>
      )}

      <Feedback flow={flow}>
        <span>
          {word.da} = <strong>{word.en}</strong> <SpeakButton text={word.en} />
        </span>
      </Feedback>
    </>
  )
}

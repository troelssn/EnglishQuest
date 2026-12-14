import { useEffect, useMemo, useState } from 'react'
import type { Word } from '../../content'
import { choiceCount, options, shuffle, wordsFor } from '../../quiz'
import { speak } from '../../speech'
import { useRoundFlow, type RoundFlow } from '../roundFlow'
import { Feedback, Progress, SpeakButton } from '../ui'
import type { GameProps } from './types'

type ListenRound = { word: Word; choices: Word[] }

// Hear an English word and tap the matching picture.
export function ListenGame({ content, level, onFinish }: GameProps) {
  const rounds = useMemo<ListenRound[]>(() => {
    const words = wordsFor(content, level)
    return shuffle(words)
      .slice(0, level === 1 ? 6 : 8)
      .map((word) => ({ word, choices: options(word, words, choiceCount(level)) }))
  }, [content, level])
  const flow = useRoundFlow(rounds.length, onFinish)
  return (
    <div className="game">
      <Progress index={flow.index} total={rounds.length} />
      <Round key={flow.index} round={rounds[flow.index]} flow={flow} slow={level === 1} />
    </div>
  )
}

function Round({ round, flow, slow }: { round: ListenRound; flow: RoundFlow; slow: boolean }) {
  const [picked, setPicked] = useState<string | null>(null)
  const { word } = round

  useEffect(() => {
    const timer = window.setTimeout(() => speak(word.en), 350)
    return () => window.clearTimeout(timer)
  }, [word])

  function choose(choice: Word) {
    if (flow.result !== null) return
    setPicked(choice.en)
    flow.answer(choice.en === word.en)
  }

  return (
    <>
      <div className="prompt">
        <p className="prompt-text">Lyt og tryk på det rigtige billede</p>
        <div className="listen-buttons">
          <SpeakButton text={word.en} label="Hør igen" />
          {slow && <SpeakButton text={word.en} slow label="Langsomt" />}
        </div>
      </div>
      <div className="choices pictures">
        {round.choices.map((choice) => {
          const state =
            flow.result === null ? '' : choice.en === word.en ? 'right' : choice.en === picked ? 'wrong' : 'dim'
          return (
            <button
              key={choice.en}
              type="button"
              className={`choice picture ${state}`}
              onClick={() => choose(choice)}
              aria-label={flow.result === null ? `Billede ${round.choices.indexOf(choice) + 1}` : choice.en}
            >
              <span className="picture-emoji">{choice.emoji}</span>
              {flow.result !== null && <span className="picture-word">{choice.en}</span>}
            </button>
          )
        })}
      </div>
      <Feedback flow={flow}>
        <span>
          <strong>{word.en}</strong> = {word.da}
        </span>
      </Feedback>
    </>
  )
}

import { useMemo, useState } from 'react'
import type { Sentence, StoryQuestion } from '../../content'
import { options, shuffle } from '../../quiz'
import { speak } from '../../speech'
import { useRoundFlow, type RoundFlow } from '../roundFlow'
import { Feedback, Progress, SpeakButton } from '../ui'
import type { GameProps } from './types'

// Level 1 reads short sentences and picks the picture. Level 2 reads a little story and answers questions.
export function ReadGame(props: GameProps) {
  return props.level === 1 ? <SentencePictures {...props} /> : <StoryQuestions {...props} />
}

type SentenceRound = { sentence: Sentence; choices: string[] }

function SentencePictures({ content, onFinish }: GameProps) {
  const rounds = useMemo<SentenceRound[]>(() => {
    const pictures = content.easy.map((sentence) => sentence.emoji!)
    return shuffle(content.easy).map((sentence) => ({ sentence, choices: options(sentence.emoji!, pictures, 3) }))
  }, [content])
  const flow = useRoundFlow(rounds.length, onFinish)
  return (
    <div className="game">
      <Progress index={flow.index} total={rounds.length} />
      <PictureRound key={flow.index} round={rounds[flow.index]} flow={flow} />
    </div>
  )
}

function PictureRound({ round, flow }: { round: SentenceRound; flow: RoundFlow }) {
  const [picked, setPicked] = useState<string | null>(null)
  const { sentence } = round
  return (
    <>
      <div className="prompt">
        <p className="muted">Læs sætningen og find billedet</p>
        <p className="prompt-sentence">
          {sentence.en} <SpeakButton text={sentence.en} />
        </p>
      </div>
      <div className="choices pictures">
        {round.choices.map((emoji) => {
          const state = flow.result === null ? '' : emoji === sentence.emoji ? 'right' : emoji === picked ? 'wrong' : 'dim'
          return (
            <button
              key={emoji}
              type="button"
              className={`choice picture ${state}`}
              onClick={() => {
                if (flow.result !== null) return
                setPicked(emoji)
                flow.answer(emoji === sentence.emoji)
                speak(sentence.en)
              }}
            >
              <span className="picture-emoji">{emoji}</span>
            </button>
          )
        })}
      </div>
      <Feedback flow={flow}>
        <span>På dansk: {sentence.da}</span>
      </Feedback>
    </>
  )
}

type QuestionRound = { question: StoryQuestion; choices: string[] }

function StoryQuestions({ content, onFinish }: GameProps) {
  const { story } = content
  const rounds = useMemo<QuestionRound[]>(
    () => story.questions.map((question) => ({ question, choices: shuffle([question.correct, ...question.wrong]) })),
    [story],
  )
  const flow = useRoundFlow(rounds.length, onFinish)
  return (
    <div className="game">
      <Progress index={flow.index} total={rounds.length} />
      <article className="story">
        <h3>
          📖 {story.title} <SpeakButton text={story.text} label="Læs op" />
        </h3>
        <p>{story.text}</p>
      </article>
      <QuestionRoundView key={flow.index} round={rounds[flow.index]} flow={flow} />
    </div>
  )
}

function QuestionRoundView({ round, flow }: { round: QuestionRound; flow: RoundFlow }) {
  const [picked, setPicked] = useState<string | null>(null)
  const [showDanish, setShowDanish] = useState(false)
  const { question } = round
  return (
    <>
      <div className="question">
        <p className="prompt-text">
          <strong>{question.q}</strong> <SpeakButton text={question.q} />
        </p>
        {showDanish ? (
          <p className="muted">På dansk: {question.da}</p>
        ) : (
          <button type="button" className="link" onClick={() => setShowDanish(true)}>
            💡 Vis på dansk
          </button>
        )}
      </div>
      <div className="choices answers">
        {round.choices.map((choice) => {
          const state =
            flow.result === null ? '' : choice === question.correct ? 'right' : choice === picked ? 'wrong' : 'dim'
          return (
            <button
              key={choice}
              type="button"
              className={`choice ${state}`}
              onClick={() => {
                if (flow.result !== null) return
                setPicked(choice)
                flow.answer(choice === question.correct)
              }}
            >
              {choice}
            </button>
          )
        })}
      </div>
      <Feedback flow={flow}>
        <span>
          Svaret er: <strong>{question.correct}</strong>
        </span>
      </Feedback>
    </>
  )
}

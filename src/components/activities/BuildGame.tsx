import { useMemo, useState } from 'react'
import type { Sentence } from '../../content'
import { sentencesFor, sentenceTiles, shuffle, tilesMatch } from '../../quiz'
import { speak } from '../../speech'
import { useRoundFlow, type RoundFlow } from '../roundFlow'
import { Feedback, Progress, SpeakButton } from '../ui'
import type { GameProps } from './types'

// Put the English words in the right order to match the Danish sentence.
export function BuildGame({ content, level, onFinish }: GameProps) {
  const rounds = useMemo(() => shuffle(sentencesFor(content, level)), [content, level])
  const flow = useRoundFlow(rounds.length, onFinish)
  return (
    <div className="game">
      <Progress index={flow.index} total={rounds.length} />
      <Round key={flow.index} sentence={rounds[flow.index]} flow={flow} />
    </div>
  )
}

type Tile = { id: number; text: string }

function Round({ sentence, flow }: { sentence: Sentence; flow: RoundFlow }) {
  // Tiles carry an id because a sentence can use the same word twice.
  const tiles = useMemo<Tile[]>(() => {
    const words = sentenceTiles(sentence.en).map((text, id) => ({ id, text }))
    let mixed = shuffle(words)
    // Never start with the answer already in place.
    for (let tries = 0; tries < 5 && mixed.every((tile, index) => tile.id === index); tries++) mixed = shuffle(words)
    return mixed
  }, [sentence])
  const [placed, setPlaced] = useState<Tile[]>([])
  const pool = tiles.filter((tile) => !placed.includes(tile))

  function check() {
    const ok = tilesMatch(
      placed.map((tile) => tile.text),
      sentence.en,
    )
    flow.answer(ok)
    speak(sentence.en)
  }

  return (
    <>
      <div className="prompt">
        {sentence.emoji && <div className="prompt-emoji small">{sentence.emoji}</div>}
        <p className="muted">Byg sætningen på engelsk:</p>
        <p className="prompt-sentence">„{sentence.da}“</p>
      </div>

      <div className={`build-line ${flow.result === null ? '' : flow.result ? 'right' : 'wrong'}`} aria-label="Din sætning">
        {placed.length === 0 && <span className="muted">Tryk på ordene nedenfor</span>}
        {placed.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className="tile placed"
            disabled={flow.result !== null}
            onClick={() => setPlaced(placed.filter((other) => other !== tile))}
          >
            {tile.text}
          </button>
        ))}
      </div>

      <div className="tile-pool">
        {pool.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className="tile"
            disabled={flow.result !== null}
            onClick={() => setPlaced([...placed, tile])}
          >
            {tile.text}
          </button>
        ))}
      </div>

      {flow.result === null && (
        <div className="row center">
          <SpeakButton text={sentence.en} label="Hør hjælp" />
          <button type="button" className="primary" disabled={pool.length > 0} onClick={check}>
            Tjek
          </button>
        </div>
      )}

      <Feedback flow={flow}>
        <span>
          <strong>{sentence.en}</strong> <SpeakButton text={sentence.en} />
        </span>
      </Feedback>
    </>
  )
}

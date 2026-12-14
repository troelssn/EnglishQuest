import { useEffect, useRef, useState } from 'react'

const PRAISE = ['Super!', 'Flot!', 'Godt klaret!', 'Sejt!', 'Perfekt!', 'Great!', 'Well done!']

export type RoundFlow = {
  index: number
  correct: number
  // null while the player is still answering.
  result: boolean | null
  praise: string
  answer: (ok: boolean) => void
  next: () => void
}

// Runs a fixed number of rounds. A right answer moves on by itself; a wrong one waits for "Næste".
export function useRoundFlow(total: number, onFinish: (correct: number, total: number) => void): RoundFlow {
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [result, setResult] = useState<boolean | null>(null)
  const [praise, setPraise] = useState(PRAISE[0])
  const timer = useRef<number | undefined>(undefined)
  const finished = useRef(false)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function next() {
    window.clearTimeout(timer.current)
    if (index + 1 >= total) {
      if (!finished.current) {
        finished.current = true
        onFinish(correct, total)
      }
      return
    }
    setIndex(index + 1)
    setResult(null)
  }

  function answer(ok: boolean) {
    if (result !== null) return
    setResult(ok)
    if (ok) {
      setCorrect((count) => count + 1)
      setPraise(PRAISE[Math.floor(Math.random() * PRAISE.length)])
    }
  }

  // Move on after a right answer. Uses an effect so `correct` is up to date when the last round ends.
  useEffect(() => {
    if (result !== true) return
    timer.current = window.setTimeout(next, 1300)
    return () => window.clearTimeout(timer.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, correct])

  return { index, correct, result, praise, answer, next }
}

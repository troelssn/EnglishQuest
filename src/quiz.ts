// Pure game logic: building rounds, checking answers and giving stars.

import type { RoomContent, Sentence, Word } from './content'

export type Level = 1 | 2
export type ActivityId = 'words' | 'listen' | 'speak' | 'read' | 'build'

export const ACTIVITIES: ActivityId[] = ['words', 'listen', 'speak', 'read', 'build']

type Rng = () => number

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function choiceCount(level: Level) {
  return level === 1 ? 3 : 4
}

// The words a player at this level practises in a room.
export function wordsFor(content: RoomContent, level: Level): Word[] {
  return level === 1 ? content.words.slice(0, 6) : content.words
}

export function sentencesFor(content: RoomContent, level: Level): Sentence[] {
  return level === 1 ? content.easy : content.hard
}

// The correct item plus distinct wrong ones from the pool, in random order.
export function options<T>(correct: T, pool: readonly T[], count: number, rng: Rng = Math.random): T[] {
  const others = shuffle(pool.filter((item) => item !== correct), rng).slice(0, count - 1)
  return shuffle([correct, ...others], rng)
}

export type WordRound = { word: Word; choices: Word[]; typed: boolean }

// Level 2 types every third word instead of picking it.
export function wordRounds(content: RoomContent, level: Level, rng: Rng = Math.random): WordRound[] {
  const words = wordsFor(content, level)
  const count = level === 1 ? 6 : 8
  return shuffle(words, rng)
    .slice(0, count)
    .map((word, index) => ({
      word,
      choices: options(word, words, choiceCount(level), rng),
      typed: level === 2 && index % 3 === 2,
    }))
}

export function starsFor(correct: number, total: number): number {
  if (total === 0) return 0
  const ratio = correct / total
  if (ratio >= 0.9) return 3
  if (ratio >= 0.65) return 2
  if (ratio >= 0.3) return 1
  return 0
}

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']

// Lower case, no punctuation, single spaces, digits as words ("2" -> "two").
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9æøå ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => (/^\d+$/.test(part) && Number(part) <= 10 ? NUMBER_WORDS[Number(part)] : part))
    .join(' ')
}

export function typedMatches(typed: string, target: string): boolean {
  return normalize(typed) === normalize(target)
}

// Speech recognition hears whole phrases, so any alternative that contains the word counts.
export function speechMatches(heard: readonly string[], target: string): boolean {
  const goal = normalize(target)
  return heard.some((text) => ` ${normalize(text)} `.includes(` ${goal} `))
}

// The tiles of a sentence: words without the end punctuation.
export function sentenceTiles(sentence: string): string[] {
  return sentence
    .replace(/[.!?]+$/, '')
    .split(/\s+/)
    .filter(Boolean)
}

export function tilesMatch(placed: readonly string[], sentence: string): boolean {
  const goal = sentenceTiles(sentence)
  return placed.length === goal.length && placed.every((tile, index) => tile === goal[index])
}

export function starKey(room: string, activity: ActivityId) {
  return `${room}:${activity}`
}

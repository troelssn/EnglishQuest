import { describe, expect, it } from 'vitest'
import { CONTENT } from './content'
import { normalize, options, sentenceTiles, speechMatches, starsFor, tilesMatch, typedMatches, wordRounds } from './quiz'

describe('options', () => {
  it('includes the correct item once and has no duplicates', () => {
    for (let i = 0; i < 50; i++) {
      const result = options(3, [1, 2, 3, 4, 5, 6], 4)
      expect(result).toHaveLength(4)
      expect(result.filter((item) => item === 3)).toHaveLength(1)
      expect(new Set(result).size).toBe(4)
    }
  })
})

describe('wordRounds', () => {
  it('uses six easy words and three choices on level 1', () => {
    const rounds = wordRounds(CONTENT.kitchen, 1)
    expect(rounds).toHaveLength(6)
    const easyWords = CONTENT.kitchen.words.slice(0, 6)
    for (const round of rounds) {
      expect(round.choices).toHaveLength(3)
      expect(round.typed).toBe(false)
      for (const choice of round.choices) expect(easyWords).toContain(choice)
    }
  })

  it('mixes in typing on level 2', () => {
    const rounds = wordRounds(CONTENT.kitchen, 2)
    expect(rounds).toHaveLength(8)
    expect(rounds.filter((round) => round.typed).length).toBe(2)
    for (const round of rounds) expect(round.choices).toHaveLength(4)
  })
})

describe('starsFor', () => {
  it('gives three stars for (nearly) everything right', () => {
    expect(starsFor(6, 6)).toBe(3)
    expect(starsFor(5, 6)).toBe(2)
    expect(starsFor(2, 6)).toBe(1)
    expect(starsFor(0, 6)).toBe(0)
    expect(starsFor(0, 0)).toBe(0)
  })
})

describe('matching', () => {
  it('normalizes case, punctuation and digits', () => {
    expect(normalize('  Hello, World! ')).toBe('hello world')
    expect(normalize('2')).toBe('two')
    expect(normalize("o'clock")).toBe('oclock')
  })

  it('accepts typed answers regardless of case and spaces', () => {
    expect(typedMatches(' Apple ', 'apple')).toBe(true)
    expect(typedMatches('aple', 'apple')).toBe(false)
  })

  it('finds the word inside what speech recognition heard', () => {
    expect(speechMatches(['an apple', 'and apple'], 'apple')).toBe(true)
    expect(speechMatches(['pineapple'], 'apple')).toBe(false)
    expect(speechMatches(['10'], 'ten')).toBe(true)
    expect(speechMatches(['teddy bear'], 'teddy bear')).toBe(true)
  })
})

describe('sentences', () => {
  it('splits into tiles without the end punctuation', () => {
    expect(sentenceTiles('I like apples.')).toEqual(['I', 'like', 'apples'])
    expect(sentenceTiles('Hello, how are you?')).toEqual(['Hello,', 'how', 'are', 'you'])
  })

  it('checks the order', () => {
    expect(tilesMatch(['I', 'like', 'apples'], 'I like apples.')).toBe(true)
    expect(tilesMatch(['like', 'I', 'apples'], 'I like apples.')).toBe(false)
  })
})

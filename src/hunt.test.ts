import { describe, expect, it } from 'vitest'
import { ITEMS } from './furniture'
import { ROOMS } from './house'
import { HUNT_ROUNDS, hintAfter, huntPhrase, huntStars, huntTargets, isMatch } from './hunt'

describe('find it', () => {
  it('picks five different words', () => {
    for (let seed = 0; seed < 20; seed++) {
      const targets = huntTargets(2, 0)
      expect(targets).toHaveLength(HUNT_ROUNDS)
      expect(new Set(targets.map((item) => item.en)).size).toBe(HUNT_ROUNDS)
    }
  })

  it('keeps level 1 on the floor the player is on', () => {
    for (let i = 0; i < 20; i++) {
      expect(huntTargets(1, 1).every((item) => ROOMS[item.room].floor === 1)).toBe(true)
      expect(huntTargets(1, 0).every((item) => ROOMS[item.room].floor === 0)).toBe(true)
    }
  })

  it('has enough different things upstairs for a level 1 hunt', () => {
    expect(huntTargets(1, 1)).toHaveLength(HUNT_ROUNDS)
  })

  it('accepts any thing with the same word', () => {
    const sinks = ITEMS.filter((item) => item.en === 'sink')
    expect(sinks.length).toBeGreaterThan(1)
    expect(isMatch(sinks[0], sinks[1])).toBe(true)
    expect(isMatch(sinks[0], ITEMS.find((item) => item.en === 'fridge')!)).toBe(false)
  })

  it('says the word, helps more after misses and scores', () => {
    expect(huntPhrase(ITEMS.find((item) => item.id === 'fridge')!)).toBe('Find the fridge!')
    expect([0, 1, 3].map(hintAfter)).toEqual(['none', 'danish', 'room'])
    expect([0, 2, 6].map(huntStars)).toEqual([3, 2, 1])
  })
})

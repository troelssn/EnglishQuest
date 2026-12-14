import { describe, expect, it } from 'vitest'
import { DEFAULT_APPEARANCE } from './appearance'
import { emptyProgress, type AllProgress } from './players'
import { clean, fromLegacy, merge, parseSave, toSaveCode, toSaveFile } from './save'

function progress(overrides: Partial<Record<'sia' | 'theo', Partial<AllProgress['sia']>>> = {}): AllProgress {
  return {
    sia: { ...emptyProgress(), ...overrides.sia },
    theo: { ...emptyProgress(), ...overrides.theo },
  }
}

describe('save file and code', () => {
  const saved = progress({
    sia: { position: 'kitchen', stars: { 'kitchen:words': 3 }, openRoom: 'kitchen', updatedAt: 5 },
    theo: { position: 'kidRoomUp', stars: { 'garage:read': 2 }, updatedAt: 7 },
  })

  it('round-trips through a file', () => {
    expect(parseSave(toSaveFile(saved))).toEqual(saved)
  })

  it('round-trips through a code, also with Danish letters', () => {
    const code = toSaveCode(saved)
    expect(code.startsWith('EQ1-')).toBe(true)
    expect(parseSave(`  ${code}\n`)).toEqual(saved)
  })

  it('rejects anything else', () => {
    expect(parseSave('hello')).toBeNull()
    expect(parseSave('{"app":"Other","progress":{}}')).toBeNull()
    expect(parseSave('EQ1-!!!')).toBeNull()
  })
})

describe('clean', () => {
  it('drops broken values', () => {
    const cleaned = clean({ sia: { position: 'moon', stars: { 'kitchen:words': 9, 'bad key': 1, 'office:read': 2 }, openRoom: 'landing' } })
    expect(cleaned.sia).toEqual({ position: 'entrance', stars: { 'office:read': 2 }, openRoom: null, found: [], appearance: null, updatedAt: 0 })
    expect(cleaned.theo).toEqual(emptyProgress())
  })
})

describe('merge', () => {
  it('keeps the best stars and the newest place', () => {
    const here = progress({ sia: { position: 'kitchen', stars: { 'kitchen:words': 3, 'office:read': 1 }, updatedAt: 10 } })
    const there = progress({ sia: { position: 'garage', stars: { 'kitchen:words': 1, 'office:read': 2, 'garage:build': 3 }, updatedAt: 20 } })
    const merged = merge(here, there)
    expect(merged.sia.position).toBe('garage')
    expect(merged.sia.stars).toEqual({ 'kitchen:words': 3, 'office:read': 2, 'garage:build': 3 })
    expect(merged.sia.updatedAt).toBe(20)
  })

  it('keeps everything either device has found', () => {
    const merged = merge(progress({ theo: { found: ['car', 'bike'] } }), progress({ theo: { found: ['bike', 'fridge'] } }))
    expect(merged.theo.found.sort()).toEqual(['bike', 'car', 'fridge'])
  })

  it('reads a saved look and fixes unknown values', () => {
    const look = clean({ sia: { appearance: { skin: '#a86e45', hair: '#b388ff', hairStyle: 'pigtails', shirt: 'rainbow', hat: 'crown' } } }).sia.appearance
    expect(look).toEqual({ ...DEFAULT_APPEARANCE.sia, skin: '#a86e45', hair: '#b388ff', hairStyle: 'pigtails', hat: 'crown' })
    expect(clean({ theo: { appearance: 'blue' } }).theo.appearance).toBeNull()
  })

  it('keeps the newest look, or the only one there is', () => {
    const crown = { ...DEFAULT_APPEARANCE.sia, hat: 'crown' as const }
    expect(merge(progress({ sia: { appearance: crown, updatedAt: 1 } }), progress({ sia: { updatedAt: 5 } })).sia.appearance).toEqual(crown)
    const cap = { ...DEFAULT_APPEARANCE.sia, hat: 'cap' as const }
    expect(merge(progress({ sia: { appearance: crown, updatedAt: 1 } }), progress({ sia: { appearance: cap, updatedAt: 5 } })).sia.appearance).toEqual(cap)
  })

  it('carries the look through a save code', () => {
    const all = progress({ theo: { appearance: { ...DEFAULT_APPEARANCE.theo, hairStyle: 'bun' } } })
    expect(parseSave(toSaveCode(all))?.theo.appearance?.hairStyle).toBe('bun')
  })

  it('drops unknown found ids', () => {
    expect(clean({ sia: { found: ['car', 'unicorn-castle', 7, 'car'] } }).sia.found).toEqual(['car'])
  })
})

describe('fromLegacy', () => {
  it('keeps progress of first-version profiles named Sia or Theo', () => {
    const legacy = [
      { name: ' sia ', position: 'office', stars: { 'office:words': 2 } },
      { name: 'Someone', position: 'garage', stars: { 'garage:words': 3 } },
    ]
    const result = clean(fromLegacy(legacy))
    expect(result.sia.position).toBe('office')
    expect(result.sia.stars).toEqual({ 'office:words': 2 })
    expect(result.theo.stars).toEqual({})
  })
})

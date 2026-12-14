// "Find it!": the player hears an English word and walks to the thing in the 3D house.

import { ITEMS, type Item } from './furniture'
import { ROOMS, type Floor } from './house'
import type { Level } from './quiz'

export const HUNT_ROUNDS = 5

// Level 1 hunts on one floor and sees the word; level 2 hunts the whole house by ear.
export function huntTargets(level: Level, floor: Floor, random: () => number = Math.random): Item[] {
  const pool = ITEMS.filter((item) => level === 2 || ROOMS[item.room].floor === floor)
  const byWord = new Map<string, Item>()
  for (const item of [...pool].sort(() => random() - 0.5)) if (!byWord.has(item.en)) byWord.set(item.en, item)
  return [...byWord.values()].slice(0, HUNT_ROUNDS)
}

// Any thing with the same English word counts: there is more than one sink in the house.
export function isMatch(target: Item, tapped: Item): boolean {
  return target.en === tapped.en
}

export function huntPhrase(item: Item): string {
  return `Find the ${item.en}!`
}

// How much help to give after a number of wrong taps.
export type Hint = 'none' | 'danish' | 'room'
export function hintAfter(misses: number): Hint {
  return misses >= 3 ? 'room' : misses >= 1 ? 'danish' : 'none'
}

export function huntStars(misses: number): number {
  return misses === 0 ? 3 : misses <= 3 ? 2 : 1
}

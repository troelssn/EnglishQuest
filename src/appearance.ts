// How each child's figure in the 3D house looks. Every choice has an English word, said aloud when picked.

import type { PlayerId } from './players'

export type Choice<T extends string = string> = { id: T; en: string; da: string }

export type HairStyle = 'short' | 'long' | 'ponytail' | 'pigtails' | 'bun'
export type Hat = 'none' | 'cap' | 'crown' | 'bow' | 'headphones'

export type Appearance = {
  skin: string
  hair: string
  hairStyle: HairStyle
  shirt: string
  trousers: string
  hat: Hat
}

// Colours use their hex code as id.
export const SKIN_TONES: Choice[] = [
  { id: '#ffe0c7', en: 'light', da: 'lys' },
  { id: '#f2c29b', en: 'peach', da: 'fersken' },
  { id: '#d9a273', en: 'tan', da: 'gyldenbrun' },
  { id: '#a86e45', en: 'brown', da: 'brun' },
  { id: '#6e4529', en: 'dark brown', da: 'mørkebrun' },
]

export const HAIR_COLOURS: Choice[] = [
  { id: '#f3d27a', en: 'blonde', da: 'lyst' },
  { id: '#e8b04b', en: 'golden', da: 'gyldent' },
  { id: '#a0522d', en: 'brown', da: 'brunt' },
  { id: '#3b2a20', en: 'dark brown', da: 'mørkebrunt' },
  { id: '#1f1f1f', en: 'black', da: 'sort' },
  { id: '#e2553a', en: 'red', da: 'rødt' },
  { id: '#b388ff', en: 'purple', da: 'lilla' },
  { id: '#4fc3f7', en: 'blue', da: 'blåt' },
]

export const SHIRT_COLOURS: Choice[] = [
  { id: '#ec4899', en: 'pink', da: 'lyserød' },
  { id: '#ef4444', en: 'red', da: 'rød' },
  { id: '#f59e0b', en: 'orange', da: 'orange' },
  { id: '#facc15', en: 'yellow', da: 'gul' },
  { id: '#22c55e', en: 'green', da: 'grøn' },
  { id: '#14b8a6', en: 'turquoise', da: 'turkis' },
  { id: '#2f6fde', en: 'blue', da: 'blå' },
  { id: '#8b5cf6', en: 'purple', da: 'lilla' },
  { id: '#ffffff', en: 'white', da: 'hvid' },
  { id: '#262626', en: 'black', da: 'sort' },
]

export const TROUSER_COLOURS: Choice[] = [
  { id: '#1e3a8a', en: 'navy blue', da: 'mørkeblå' },
  { id: '#60a5fa', en: 'light blue', da: 'lyseblå' },
  { id: '#374151', en: 'grey', da: 'grå' },
  { id: '#262626', en: 'black', da: 'sort' },
  { id: '#be185d', en: 'pink', da: 'lyserød' },
  { id: '#7c3aed', en: 'purple', da: 'lilla' },
  { id: '#065f46', en: 'green', da: 'grøn' },
  { id: '#a16207', en: 'brown', da: 'brun' },
]

export const HAIR_STYLES: Choice<HairStyle>[] = [
  { id: 'short', en: 'short hair', da: 'kort hår' },
  { id: 'long', en: 'long hair', da: 'langt hår' },
  { id: 'ponytail', en: 'a ponytail', da: 'hestehale' },
  { id: 'pigtails', en: 'pigtails', da: 'to tøser' },
  { id: 'bun', en: 'a bun', da: 'knold' },
]

export const HATS: Choice<Hat>[] = [
  { id: 'none', en: 'nothing', da: 'ingenting' },
  { id: 'cap', en: 'a cap', da: 'kasket' },
  { id: 'crown', en: 'a crown', da: 'krone' },
  { id: 'bow', en: 'a bow', da: 'sløjfe' },
  { id: 'headphones', en: 'headphones', da: 'høretelefoner' },
]

export const DEFAULT_APPEARANCE: Record<PlayerId, Appearance> = {
  sia: { skin: '#ffe0c7', hair: '#e8b04b', hairStyle: 'ponytail', shirt: '#ec4899', trousers: '#1e3a8a', hat: 'none' },
  theo: { skin: '#ffe0c7', hair: '#a0522d', hairStyle: 'short', shirt: '#2f6fde', trousers: '#374151', hat: 'none' },
}

const pick = <T extends string>(choices: Choice<T>[], value: unknown, fallback: T): T =>
  choices.some((choice) => choice.id === value) ? (value as T) : fallback

// Reads a saved look. Unknown values fall back to the default; anything that is not a look gives null.
export function cleanAppearance(value: unknown, fallback: Appearance): Appearance | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  return {
    skin: pick(SKIN_TONES, raw.skin, fallback.skin),
    hair: pick(HAIR_COLOURS, raw.hair, fallback.hair),
    hairStyle: pick(HAIR_STYLES, raw.hairStyle, fallback.hairStyle),
    shirt: pick(SHIRT_COLOURS, raw.shirt, fallback.shirt),
    trousers: pick(TROUSER_COLOURS, raw.trousers, fallback.trousers),
    hat: pick(HATS, raw.hat, fallback.hat),
  }
}

export function appearanceOf(player: { id: PlayerId; appearance: Appearance | null }): Appearance {
  return player.appearance ?? DEFAULT_APPEARANCE[player.id]
}

// Saving progress: localStorage on this device, plus a save file or code to move it to another device.

import { cleanAppearance, DEFAULT_APPEARANCE } from './appearance'
import { ITEM_IDS } from './furniture'
import { ROOMS, type RoomId } from './house'
import { emptyProgress, PLAYERS, type AllProgress, type PlayerId, type Progress } from './players'
import { load, save } from './storage'

const PROGRESS_KEY = 'englishquest.progress'
const CURRENT_KEY = 'englishquest.current'
// The first version stored free-form profiles here.
const LEGACY_PLAYERS_KEY = 'englishquest.players'

const IDS = PLAYERS.map((player) => player.id)

export function loadProgress(): AllProgress {
  const stored = load<Partial<AllProgress> | null>(PROGRESS_KEY, null)
  if (stored) return clean(stored)
  return clean(fromLegacy(load<unknown>(LEGACY_PLAYERS_KEY, [])))
}

export function saveProgress(all: AllProgress) {
  save(PROGRESS_KEY, all)
}

export function loadCurrent(): PlayerId | null {
  const id = load<string | null>(CURRENT_KEY, null)
  return IDS.includes(id as PlayerId) ? (id as PlayerId) : null
}

export function saveCurrent(id: PlayerId | null) {
  save(CURRENT_KEY, id)
}

// Profiles from the first version whose name is Sia or Theo keep their stars and position.
export function fromLegacy(legacy: unknown): Partial<AllProgress> {
  if (!Array.isArray(legacy)) return {}
  const result: Partial<AllProgress> = {}
  for (const info of PLAYERS) {
    const match = legacy.find(
      (entry) => entry && typeof entry.name === 'string' && entry.name.trim().toLowerCase() === info.name.toLowerCase(),
    )
    if (match) result[info.id] = { position: match.position, stars: match.stars, openRoom: null, found: [], appearance: null, updatedAt: Date.now() }
  }
  return result
}

function isRoom(value: unknown): value is RoomId {
  return typeof value === 'string' && value in ROOMS
}

// Anything read from storage or a file is checked field by field, so a broken file cannot break the game.
function cleanOne(value: unknown, id: PlayerId): Progress {
  const base = emptyProgress()
  if (!value || typeof value !== 'object') return base
  const raw = value as Record<string, unknown>
  const stars: Record<string, number> = {}
  if (raw.stars && typeof raw.stars === 'object') {
    for (const [key, count] of Object.entries(raw.stars as Record<string, unknown>)) {
      if (typeof count === 'number' && count >= 0 && count <= 3 && /^[a-zA-Z]+:[a-z]+$/.test(key)) stars[key] = Math.round(count)
    }
  }
  return {
    position: isRoom(raw.position) ? raw.position : base.position,
    stars,
    openRoom: isRoom(raw.openRoom) && ROOMS[raw.openRoom].playable ? raw.openRoom : null,
    found: Array.isArray(raw.found) ? [...new Set(raw.found.filter((id): id is string => typeof id === 'string' && ITEM_IDS.has(id)))] : [],
    appearance: cleanAppearance(raw.appearance, DEFAULT_APPEARANCE[id]),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : 0,
  }
}

export function clean(value: unknown): AllProgress {
  const raw = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  return Object.fromEntries(IDS.map((id) => [id, cleanOne(raw[id], id)])) as AllProgress
}

// Combines two saves: the best stars from both, and the place from whichever was played last.
export function merge(a: AllProgress, b: AllProgress): AllProgress {
  return Object.fromEntries(
    IDS.map((id) => {
      const mine = a[id]
      const theirs = b[id]
      const newer = theirs.updatedAt > mine.updatedAt ? theirs : mine
      const stars = { ...mine.stars }
      for (const [key, count] of Object.entries(theirs.stars)) stars[key] = Math.max(stars[key] ?? 0, count)
      const found = [...new Set([...mine.found, ...theirs.found])]
      const appearance = newer.appearance ?? (newer === mine ? theirs : mine).appearance
      return [id, { ...newer, stars, found, appearance, updatedAt: Math.max(mine.updatedAt, theirs.updatedAt) }]
    }),
  ) as AllProgress
}

type SaveFile = { app: 'EnglishQuest'; version: 1; savedAt: string; progress: AllProgress }

export function toSaveFile(all: AllProgress): string {
  const file: SaveFile = { app: 'EnglishQuest', version: 1, savedAt: new Date().toISOString(), progress: all }
  return JSON.stringify(file, null, 2)
}

// A save code is the save file squeezed into one line of text that can be pasted on another device.
export function toSaveCode(all: AllProgress): string {
  const json = JSON.stringify({ app: 'EnglishQuest', version: 1, progress: all })
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return `EQ1-${btoa(binary)}`
}

// Reads a save file or a save code. Returns null if it is not an EnglishQuest save.
export function parseSave(text: string): AllProgress | null {
  let json = text.trim()
  if (json.startsWith('EQ1-')) {
    try {
      const binary = atob(json.slice(4).replace(/\s+/g, ''))
      json = new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)))
    } catch {
      return null
    }
  }
  try {
    const parsed = JSON.parse(json)
    if (parsed?.app !== 'EnglishQuest' || !parsed.progress) return null
    return clean(parsed.progress)
  } catch {
    return null
  }
}

// Asks the browser not to clear our storage when space runs low or the site has not been used for a while.
export async function askForPersistentStorage() {
  try {
    if (navigator.storage?.persisted && !(await navigator.storage.persisted())) await navigator.storage.persist()
  } catch {
    // Not supported; localStorage still works.
  }
}

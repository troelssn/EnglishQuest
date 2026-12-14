// Things in the 3D house that say their English name when tapped. Positions are in map units,
// like house.ts; width (w) runs along x and depth (d) along y. Height (h) is in metres.

import type { RoomId } from './house'

export type Item = {
  id: string
  room: RoomId
  en: string
  da: string
  emoji: string
  x: number
  y: number
  w: number
  d: number
  h: number
  colour: string
  round?: boolean
}

export const ITEMS: Item[] = [
  // Conservatory
  { id: 'table', room: 'conservatory', en: 'table', da: 'bord', emoji: '🍽️', x: 135, y: 85, w: 70, d: 35, h: 0.75, colour: '#c89b6d' },
  { id: 'chair', room: 'conservatory', en: 'chair', da: 'stol', emoji: '🪑', x: 135, y: 120, w: 16, d: 14, h: 0.45, colour: '#f2f2f2' },
  { id: 'plant', room: 'conservatory', en: 'plant', da: 'plante', emoji: '🪴', x: 188, y: 55, w: 16, d: 16, h: 0.8, colour: '#3f9a4b', round: true },
  // Living room
  { id: 'sofa', room: 'living', en: 'sofa', da: 'sofa', emoji: '🛋️', x: 62, y: 420, w: 28, d: 80, h: 0.55, colour: '#6b8fd6' },
  { id: 'tv', room: 'living', en: 'television', da: 'fjernsyn', emoji: '📺', x: 46, y: 250, w: 8, d: 50, h: 0.9, colour: '#2b2b2b' },
  { id: 'bookcase', room: 'living', en: 'bookcase', da: 'reol', emoji: '📚', x: 200, y: 458, w: 50, d: 14, h: 1.3, colour: '#a0703f' },
  // Kitchen
  { id: 'fridge', room: 'kitchen', en: 'fridge', da: 'køleskab', emoji: '🧊', x: 316, y: 186, w: 24, d: 26, h: 1.8, colour: '#e8eef3' },
  { id: 'cooker', room: 'kitchen', en: 'cooker', da: 'komfur', emoji: '🔥', x: 245, y: 182, w: 30, d: 20, h: 0.9, colour: '#4a4a4a' },
  { id: 'kitchenSink', room: 'kitchen', en: 'sink', da: 'vask', emoji: '🚰', x: 280, y: 182, w: 30, d: 20, h: 0.9, colour: '#cfd6dc' },
  // Utility room
  { id: 'washingMachine', room: 'utility', en: 'washing machine', da: 'vaskemaskine', emoji: '🫧', x: 401, y: 245, w: 22, d: 24, h: 0.85, colour: '#f4f4f4' },
  { id: 'basket', room: 'utility', en: 'laundry basket', da: 'vasketøjskurv', emoji: '🧺', x: 344, y: 205, w: 16, d: 16, h: 0.4, colour: '#d6b37a', round: true },
  // Bathroom
  { id: 'bathtub', room: 'bathroom', en: 'bathtub', da: 'badekar', emoji: '🛁', x: 455, y: 186, w: 70, d: 26, h: 0.55, colour: '#ffffff' },
  { id: 'bathSink', room: 'bathroom', en: 'sink', da: 'håndvask', emoji: '🚰', x: 484, y: 250, w: 16, d: 26, h: 0.85, colour: '#e4eef2' },
  // Office
  { id: 'desk', room: 'office', en: 'desk', da: 'skrivebord', emoji: '🖥️', x: 560, y: 186, w: 60, d: 26, h: 0.75, colour: '#b5895a' },
  { id: 'officeChair', room: 'office', en: 'chair', da: 'stol', emoji: '🪑', x: 560, y: 215, w: 16, d: 16, h: 0.5, colour: '#333333' },
  { id: 'bookshelf', room: 'office', en: 'bookshelf', da: 'bogreol', emoji: '📚', x: 590, y: 270, w: 14, d: 50, h: 1.4, colour: '#8b5e34' },
  // Playroom
  { id: 'toyBox', room: 'playroom', en: 'toy box', da: 'legetøjskasse', emoji: '🧸', x: 478, y: 455, w: 26, d: 20, h: 0.5, colour: '#f2a93b' },
  { id: 'ball', room: 'playroom', en: 'ball', da: 'bold', emoji: '⚽', x: 395, y: 450, w: 12, d: 12, h: 0.25, colour: '#ffffff', round: true },
  // Entrance and guest toilet
  { id: 'coatRack', room: 'entrance', en: 'coat rack', da: 'knagerække', emoji: '🧥', x: 264, y: 410, w: 6, d: 40, h: 1.6, colour: '#7a5230' },
  { id: 'toilet', room: 'guestToilet', en: 'toilet', da: 'toilet', emoji: '🚽', x: 352, y: 388, w: 18, d: 16, h: 0.45, colour: '#ffffff' },
  { id: 'toiletSink', room: 'guestToilet', en: 'sink', da: 'håndvask', emoji: '🚰', x: 358, y: 462, w: 12, d: 12, h: 0.85, colour: '#e4eef2' },
  // Sia's room
  { id: 'siaBed', room: 'kidRoomDown', en: 'bed', da: 'seng', emoji: '🛏️', x: 576, y: 400, w: 40, d: 70, h: 0.45, colour: '#f7a8d0' },
  { id: 'siaLamp', room: 'kidRoomDown', en: 'lamp', da: 'lampe', emoji: '💡', x: 512, y: 455, w: 12, d: 12, h: 1.1, colour: '#ffd54f', round: true },
  // Garage
  { id: 'car', room: 'garage', en: 'car', da: 'bil', emoji: '🚗', x: 665, y: 260, w: 60, d: 110, h: 0.9, colour: '#d62828' },
  { id: 'bike', room: 'garage', en: 'bike', da: 'cykel', emoji: '🚲', x: 716, y: 420, w: 10, d: 40, h: 0.7, colour: '#2f6fde' },
  { id: 'toolbox', room: 'garage', en: 'toolbox', da: 'værktøjskasse', emoji: '🧰', x: 614, y: 195, w: 16, d: 24, h: 0.4, colour: '#c0392b' },
  // Outside
  { id: 'trampoline', room: 'gardenNorth', en: 'trampoline', da: 'trampolin', emoji: '🤸', x: 560, y: 60, w: 70, d: 70, h: 0.6, colour: '#333333', round: true },
  { id: 'slide', room: 'gardenNorth', en: 'slide', da: 'rutsjebane', emoji: '🛝', x: 270, y: 110, w: 20, d: 50, h: 0.8, colour: '#2f6fde' },
  { id: 'tree', room: 'gardenNorth', en: 'tree', da: 'træ', emoji: '🌳', x: 700, y: 60, w: 40, d: 40, h: 2.6, colour: '#2e7d32', round: true },
  { id: 'mailbox', room: 'frontSouth', en: 'mailbox', da: 'postkasse', emoji: '📫', x: 380, y: 530, w: 12, d: 12, h: 1.1, colour: '#d62828' },
  // Upstairs (upstairs map units)
  { id: 'parentsBed', room: 'bedroom', en: 'double bed', da: 'dobbeltseng', emoji: '🛏️', x: 410, y: 160, w: 80, d: 70, h: 0.5, colour: '#b39ddb' },
  { id: 'wardrobe', room: 'bedroom', en: 'wardrobe', da: 'klædeskab', emoji: '👕', x: 496, y: 215, w: 24, d: 60, h: 1.9, colour: '#d7ccc8' },
  { id: 'theoBed', room: 'kidRoomUp', en: 'bed', da: 'seng', emoji: '🛏️', x: 475, y: 445, w: 50, d: 70, h: 0.45, colour: '#64b5f6' },
  { id: 'theoDesk', room: 'kidRoomUp', en: 'desk', da: 'skrivebord', emoji: '🖥️', x: 330, y: 385, w: 26, d: 50, h: 0.75, colour: '#90a4ae' },
  { id: 'football', room: 'kidRoomUp', en: 'football', da: 'fodbold', emoji: '⚽', x: 410, y: 470, w: 12, d: 12, h: 0.25, colour: '#ffffff', round: true },
]

export const ITEM_IDS = new Set(ITEMS.map((item) => item.id))

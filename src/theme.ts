export type Theme = 'unicorn' | 'football'

export const THEMES: Theme[] = ['unicorn', 'football']

export const THEME_NAMES: Record<Theme, string> = { unicorn: 'Enhjørning', football: 'Fodbold' }

export const AVATARS = ['🦄', '🧚', '👧', '🧒', '👦', '⚽', '🐱', '🐶', '🦊', '🐼', '🐸', '🤖']

export const CONFETTI: Record<Theme, string[]> = {
  unicorn: ['🦄', '✨', '🌈', '💖', '⭐', '🌸'],
  football: ['⚽', '🏆', '⭐', '🥇', '👟', '🎉'],
}

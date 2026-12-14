import { describe, expect, it } from 'vitest'
import { CONTENT, contentFor } from './content'
import { PLAYABLE_ROOMS } from './house'
import { sentenceTiles } from './quiz'

describe('content', () => {
  it('exists for every playable room', () => {
    for (const room of PLAYABLE_ROOMS) expect(contentFor(room), room).not.toBeNull()
  })

  for (const [room, content] of Object.entries(CONTENT)) {
    describe(room, () => {
      it('has ten words with distinct pictures and English', () => {
        expect(content.words).toHaveLength(10)
        expect(new Set(content.words.map((word) => word.emoji)).size).toBe(10)
        expect(new Set(content.words.map((word) => word.en)).size).toBe(10)
      })

      it('has easy sentences with distinct pictures, short enough for level 1', () => {
        expect(content.easy.length).toBeGreaterThanOrEqual(3)
        expect(new Set(content.easy.map((sentence) => sentence.emoji)).size).toBe(content.easy.length)
        for (const sentence of content.easy) expect(sentenceTiles(sentence.en).length, sentence.en).toBeLessThanOrEqual(5)
      })

      it('has hard sentences', () => {
        expect(content.hard.length).toBeGreaterThanOrEqual(3)
      })

      it('has a story with questions whose answers differ from the wrong options', () => {
        expect(content.story.questions.length).toBeGreaterThanOrEqual(3)
        for (const question of content.story.questions) {
          expect(question.wrong.length).toBeGreaterThanOrEqual(2)
          expect(question.wrong).not.toContain(question.correct)
        }
      })
    })
  }
})

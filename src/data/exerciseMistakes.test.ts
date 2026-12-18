import { describe, expect, it } from 'vitest'
import { BUILT_IN_EXERCISES } from '../db/builtInExercises.ts'
import { EXERCISE_MISTAKES, mistakesFor } from './exerciseMistakes.ts'

const entries = Object.entries(EXERCISE_MISTAKES)

describe('common mistakes (PRD 13.23)', () => {
  it('covers every built-in exercise and nothing else', () => {
    expect(entries.map(([key]) => key).sort()).toEqual(BUILT_IN_EXERCISES.map((e) => e.key).sort())
  })

  it('has two different mistakes per exercise, each with a fix, in every language', () => {
    for (const [key, mistakes] of entries) {
      expect(mistakes, key).toHaveLength(2)
      for (const locale of ['en', 'id'] as const) {
        expect(new Set(mistakes.map((m) => m.mistake[locale])).size, key).toBe(2)
        for (const { mistake, fix } of mistakes) {
          // The mistake is a heading, the fix a sentence.
          expect(mistake[locale], key).toMatch(/[^.\s]$/)
          expect(fix[locale], key).toMatch(/\S\.$/)
        }
      }
    }
  })

  it('has none for own exercises', () => {
    expect(mistakesFor(null)).toEqual([])
    expect(mistakesFor('bench-press')).toHaveLength(2)
  })
})

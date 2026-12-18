import { describe, expect, it } from 'vitest'
import { BUILT_IN_EXERCISES } from '../db/builtInExercises.ts'
import { EXERCISE_ALTERNATIVES } from './exerciseAlternatives.ts'

const entries = Object.entries(EXERCISE_ALTERNATIVES)
const keys = BUILT_IN_EXERCISES.map((e) => e.key)

describe('exercise alternatives (PRD 13.22)', () => {
  it('covers every built-in exercise and nothing else', () => {
    expect(entries.map(([key]) => key).sort()).toEqual([...keys].sort())
  })

  it('lists one to four other built-in exercises, each once', () => {
    for (const [key, alternatives] of entries) {
      expect(alternatives.length, key).toBeGreaterThanOrEqual(1)
      expect(alternatives.length, key).toBeLessThanOrEqual(4)
      expect(new Set(alternatives).size, key).toBe(alternatives.length)
      expect(alternatives, key).not.toContain(key)
      for (const alternative of alternatives) expect(keys, key).toContain(alternative)
    }
  })
})

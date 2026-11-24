import { describe, expect, it } from 'vitest'
import { BUILT_IN_EXERCISES } from '../db/builtInExercises.ts'
import { isMuscleGroup } from '../domain/exercises.ts'
import { EXERCISE_GUIDES, guideFor, guideImages } from './exerciseGuides.ts'

const entries = Object.entries(EXERCISE_GUIDES)
const builtIn = new Map(BUILT_IN_EXERCISES.map((e) => [e.key, e]))
// File names in public/guides (only the names are listed; nothing is imported).
const guideFiles = new Set(
  Object.keys(import.meta.glob('../../public/guides/*.svg')).map((path) => path.replace('../../public', '')),
)

describe('exercise guides', () => {
  it('covers 43 matches and 9 variants (docs/phase-5-illustration-spike.md, appendix A)', () => {
    expect(entries).toHaveLength(52)
    expect(entries.filter(([, g]) => g.variant)).toHaveLength(9)
  })

  it('only refers to built-in exercises', () => {
    for (const [key] of entries) expect(builtIn.has(key), key).toBe(true)
  })

  it('has both illustrations in public/guides', () => {
    for (const [key, guide] of entries) {
      for (const url of guideImages(guide)) {
        expect(guideFiles.has(url), `${key}: ${url}`).toBe(true)
      }
    }
  })

  it('has text in every language, at least one step', () => {
    for (const [key, guide] of entries) {
      expect(guide.steps.length, key).toBeGreaterThan(0)
      for (const text of [...guide.steps, ...guide.tips]) {
        expect(text.en.trim(), key).not.toBe('')
        expect(text.id.trim(), key).not.toBe('')
      }
    }
  })

  it('lists valid secondary muscles, never the exercise’s own group', () => {
    for (const [key, guide] of entries) {
      for (const muscle of guide.secondaryMuscles) {
        expect(isMuscleGroup(muscle), key).toBe(true)
        expect(muscle, key).not.toBe(builtIn.get(key)!.muscleGroup)
      }
      expect(new Set(guide.secondaryMuscles).size, key).toBe(guide.secondaryMuscles.length)
    }
  })

  it('has no guide for own exercises or built-ins without a source', () => {
    expect(guideFor(null)).toBeUndefined()
    expect(guideFor('pec-deck')).toBeUndefined()
    expect(guideFor('bench-press')?.everkineticId).toBe('0042')
  })
})

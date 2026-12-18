import { describe, expect, it } from 'vitest'
import { BUILT_IN_EXERCISES } from '../db/builtInExercises.ts'
import { isMuscleGroup } from '../domain/exercises.ts'
import { EXERCISE_GUIDES, guideAttribution, guideFor, guideVariantNote } from './exerciseGuides.ts'

const entries = Object.entries(EXERCISE_GUIDES)
const builtIn = new Map(BUILT_IN_EXERCISES.map((e) => [e.key, e]))
// File names in public/guides (only the names are listed; nothing is imported).
const guideFiles = new Set(
  Object.keys(import.meta.glob('../../public/guides/*.{svg,png}')).map((path) => path.replace('../../public', '')),
)

describe('exercise guides', () => {
  it('has a guide for every built-in exercise (PRD 13.18, 13.21)', () => {
    expect(entries).toHaveLength(BUILT_IN_EXERCISES.length)
    for (const exercise of BUILT_IN_EXERCISES) expect(guideFor(exercise.key), exercise.key).toBeDefined()
  })

  it('illustrates every guide, 13 with a variant and 24 with AI drawings (PRD 13.19, 13.21)', () => {
    expect(entries.filter(([, g]) => g.images === null)).toHaveLength(0)
    expect(entries.filter(([, g]) => g.variant)).toHaveLength(13)
    expect(entries.filter(([, g]) => g.imageCredit === 'ai').map(([key]) => key).sort()).toEqual([
      'arnold-press',
      'bulgarian-split-squat',
      'cycling',
      'dead-hang',
      'elliptical',
      'face-pull',
      'glute-bridge',
      'hip-thrust',
      'hollow-body-hold',
      'jump-rope',
      'kettlebell-swing',
      'one-arm-dumbbell-row',
      'plank',
      'power-clean',
      'rowing-machine',
      'running',
      'russian-twist',
      'side-plank',
      'stair-climber',
      'stationary-bike',
      'treadmill-run',
      'walking',
      'wall-sit',
      'wrist-curl',
    ])
  })

  it('knows the shape of every illustration', () => {
    for (const [key, guide] of entries) {
      expect(guide.imageAspect, key).toBeGreaterThan(0.3)
      expect(guide.imageAspect, key).toBeLessThan(4)
    }
    expect(guideFor('bench-press')?.imageAspect).toBe(216 / 300)
    expect(guideFor('glute-bridge')?.imageAspect).toBeGreaterThan(1)
  })

  it('only refers to built-in exercises', () => {
    for (const [key] of entries) expect(builtIn.has(key), key).toBe(true)
  })

  it('has both illustrations in public/guides', () => {
    for (const [key, guide] of entries) {
      for (const url of guide.images ?? []) {
        expect(guideFiles.has(url), `${key}: ${url}`).toBe(true)
      }
    }
  })

  it('names a source and a credit for every illustration, and none without one', () => {
    for (const [key, guide] of entries) {
      expect(guide.imageCredit === null, key).toBe(guide.images === null)
      // Drawings taken from a source name the exercise they show there; AI drawings have none.
      const fromSource = guide.imageCredit === 'everkinetic' || guide.imageCredit === 'wger'
      expect(guide.sourceTitle.trim() !== '', key).toBe(fromSource)
      if (!fromSource) expect(guide.variant, key).toBe(false)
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

  it('has no guide for own exercises', () => {
    expect(guideFor(null)).toBeUndefined()
    expect(guideFor('bench-press')?.images).toEqual(['/guides/ek-0042-1.svg', '/guides/ek-0042-2.svg'])
    expect(guideFor('pec-deck')?.images).toEqual(['/guides/wger-98-1.png', '/guides/wger-98-2.png'])
  })

  it('credits Everkinetic, wger or AI, matching where the pictures and text come from', () => {
    expect(guideAttribution(guideFor('bench-press')!)).toBe('guide.attribution')
    expect(guideAttribution(guideFor('cable-lateral-raise')!)).toBe('guide.attributionImages')
    expect(guideAttribution(guideFor('pec-deck')!)).toBe('guide.attributionWger')
    expect(guideAttribution(guideFor('hip-thrust')!)).toBe('guide.attributionAi')
  })

  it('says whether only the picture or the whole guide shows a variant', () => {
    expect(guideVariantNote(guideFor('barbell-row')!)).toBe('guide.variantNote')
    expect(guideVariantNote(guideFor('hanging-leg-raise')!)).toBe('guide.variantImageNote')
    expect(guideVariantNote(guideFor('bench-press')!)).toBeNull()
  })
})

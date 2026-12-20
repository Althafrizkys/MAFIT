import { describe, expect, it } from 'vitest'
import { BODY_BACK, BODY_FRONT } from '../data/bodyMap.ts'
import { MUSCLE_GROUPS } from './exercises.ts'
import { muscleRoles } from './muscles.ts'

describe('muscleRoles', () => {
  it('marks the main muscle and the secondary ones', () => {
    expect([...muscleRoles('chest', ['triceps', 'shoulders'])]).toEqual([
      ['chest', 'primary'],
      ['triceps', 'secondary'],
      ['shoulders', 'secondary'],
    ])
  })

  it('keeps a muscle primary when it is listed as secondary too', () => {
    expect([...muscleRoles('back', ['back', 'biceps'])]).toEqual([
      ['back', 'primary'],
      ['biceps', 'secondary'],
    ])
  })

  it('lights up every part of the body for full body', () => {
    const roles = muscleRoles('fullBody', ['core'])
    expect(roles.size).toBe(MUSCLE_GROUPS.length - 2)
    expect([...roles.values()].every((role) => role === 'primary')).toBe(true)
  })

  it('has no main muscle for cardio', () => {
    expect([...muscleRoles('cardio', ['quads'])]).toEqual([['quads', 'secondary']])
    expect(muscleRoles('cardio', []).size).toBe(0)
  })

  it('finds every part it can return in the body picture', () => {
    for (const part of muscleRoles('fullBody', []).keys()) {
      expect(BODY_FRONT.muscles[part] ?? BODY_BACK.muscles[part], part).toBeTruthy()
    }
  })
})

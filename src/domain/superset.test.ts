import { describe, expect, it } from 'vitest'
import {
  joinWithNext,
  leaveSuperset,
  moveInSupersets,
  normalizeSupersets,
  supersetLabels,
  supersetTurn,
} from './superset.ts'

/** "a1 b1 c" = a and b in superset 1, c on its own. */
const rows = (text: string) =>
  text.split(' ').map((part) => ({ id: part[0]!, supersetId: part.slice(1) || null }))
const show = (items: readonly { id: string; supersetId: string | null }[]) =>
  items.map((item) => item.id + (item.supersetId ?? '')).join(' ')

describe('supersets', () => {
  it('joins a row with the next one', () => {
    expect(show(joinWithNext(rows('a b c'), 'a', '1'))).toBe('a1 b1 c')
  })

  it('makes a superset longer, and joins two supersets into one', () => {
    expect(show(joinWithNext(rows('a1 b1 c'), 'b', '2'))).toBe('a1 b1 c1')
    expect(show(joinWithNext(rows('a b1 c1'), 'a', '2'))).toBe('a1 b1 c1')
    expect(show(joinWithNext(rows('a1 b1 c2 d2'), 'b', '3'))).toBe('a1 b1 c1 d1')
  })

  it('does nothing for the last row', () => {
    expect(show(joinWithNext(rows('a b'), 'b', '1'))).toBe('a b')
  })

  it('releases a row, and the one that would stay alone', () => {
    expect(show(leaveSuperset(rows('a1 b1 c'), 'a'))).toBe('a b c')
    expect(show(leaveSuperset(rows('a1 b1 c1'), 'c'))).toBe('a1 b1 c')
    expect(show(leaveSuperset(rows('a1 b1 c1 d1 e1'), 'c'))).toBe('a1 b1 c d1+ e1+')
  })

  it('keeps a superset together when another row passes it', () => {
    expect(show(moveInSupersets(rows('a b1 c1 d'), 'a', 1))).toBe('b1 c1 a d')
    expect(show(moveInSupersets(rows('a b1 c1 d'), 'd', -1))).toBe('a d b1 c1')
  })

  it('moves inside the superset and out of it', () => {
    expect(show(moveInSupersets(rows('a1 b1 c'), 'a', 1))).toBe('b1 a1 c')
    expect(show(moveInSupersets(rows('a1 b1 c'), 'b', 1))).toBe('a c b')
    expect(show(moveInSupersets(rows('a1 b1 c1 d'), 'c', 1))).toBe('a1 b1 d c')
  })

  it('stays put at the ends of the list', () => {
    expect(show(moveInSupersets(rows('a b'), 'a', -1))).toBe('a b')
    expect(show(moveInSupersets(rows('a b'), 'b', 1))).toBe('a b')
  })

  it('releases a row whose partner is gone', () => {
    expect(show(normalizeSupersets(rows('a1 c')))).toBe('a c')
  })

  it('labels the rows', () => {
    expect([...supersetLabels(rows('a1 b1 c d2 e2'))]).toEqual([
      ['a', 'A1'],
      ['b', 'A2'],
      ['d', 'B1'],
      ['e', 'B2'],
    ])
  })
})

describe('supersetTurn', () => {
  const exercise = (id: string, sets: string) => ({
    id,
    supersetId: '1',
    sets: [...sets].map((c) => ({ done: c === c.toUpperCase(), isWarmup: c.toUpperCase() === 'W', isDrop: c.toUpperCase() === 'D' })),
  })
  const turn = (a: string, b: string) => supersetTurn([exercise('a', a), exercise('b', b)], '1')?.id ?? null

  it('sends you to the exercise that is behind, in either order', () => {
    expect(turn('Sss', 'sss')).toBe('b')
    expect(turn('sss', 'Sss')).toBe('a')
  })

  it('is nobody when the round is complete or nothing is done', () => {
    expect(turn('sss', 'sss')).toBeNull()
    expect(turn('Sss', 'Sss')).toBeNull()
    expect(turn('SSS', 'SSS')).toBeNull()
  })

  it('is nobody when the other exercise has no sets left', () => {
    expect(turn('SSS', 'SS')).toBeNull()
  })

  it('ignores warm-ups and drops', () => {
    expect(turn('Wss', 'sss')).toBeNull()
    expect(turn('SDs', 'Ss')).toBeNull()
  })

  it('is nobody without a superset', () => {
    expect(supersetTurn([{ ...exercise('a', 'Ss'), supersetId: null }], null)).toBeNull()
  })
})

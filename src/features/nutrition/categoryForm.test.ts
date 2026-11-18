import { describe, expect, it } from 'vitest'
import { validateCategory } from './categoryForm.ts'

describe('validateCategory', () => {
  it('trims the name and treats an empty time as none', () => {
    expect(validateCategory({ name: ' Supper ', time: '' })).toEqual({
      ok: true,
      value: { name: 'Supper', time: null },
    })
  })
  it('accepts HH:MM and rejects other times', () => {
    expect(validateCategory({ name: 'A', time: '07:30' }).ok).toBe(true)
    expect(validateCategory({ name: 'A', time: '24:00' }).ok).toBe(false)
  })
  it('requires a name', () => {
    expect(validateCategory({ name: '  ', time: '' }).ok).toBe(false)
  })
})

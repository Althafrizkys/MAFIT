import { useRef } from 'react'
import type { InputHTMLAttributes } from 'react'
import { parseNumberInput } from '../../lib/number.ts'
import type { NumberRule } from '../../lib/number.ts'
import { inputClass } from './Field.tsx'

type BaseProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'onBlur'>

const display = (value: number | null) => (value === null ? '' : String(value))

/**
 * A number field that saves as you type (every valid value is committed right away).
 * It is uncontrolled, so a slow save can never swallow keystrokes. An invalid value is
 * not saved; on leaving the field it is put back to the last saved value.
 * Give it a `key` that changes only when the record changes (e.g. the row id).
 */
export function LiveNumberInput({
  value,
  rule,
  onCommit,
  className = '',
  ...rest
}: BaseProps & { value: number | null; rule: NumberRule; onCommit: (value: number | null) => void }) {
  const committed = useRef(value)
  return (
    <input
      {...rest}
      inputMode={rule.integer ? 'numeric' : 'decimal'}
      defaultValue={display(value)}
      onChange={(e) => {
        const parsed = parseNumberInput(e.target.value, rule)
        if (parsed.ok && parsed.value !== committed.current) {
          committed.current = parsed.value
          onCommit(parsed.value)
        }
      }}
      onBlur={(e) => {
        if (!parseNumberInput(e.target.value, rule).ok) e.target.value = display(committed.current)
      }}
      className={`${inputClass} ${className}`}
    />
  )
}

/** Text version of LiveNumberInput. Saves the trimmed text; a required field is never saved empty. */
export function LiveTextInput({
  value,
  required = false,
  onCommit,
  className = '',
  ...rest
}: BaseProps & { value: string; required?: boolean; onCommit: (value: string) => void }) {
  const committed = useRef(value)
  return (
    <input
      {...rest}
      defaultValue={value}
      onChange={(e) => {
        const text = e.target.value.trim()
        if (required && text === '') return
        if (text !== committed.current) {
          committed.current = text
          onCommit(text)
        }
      }}
      onBlur={(e) => {
        if (required && e.target.value.trim() === '') e.target.value = committed.current
      }}
      className={`${inputClass} ${className}`}
    />
  )
}

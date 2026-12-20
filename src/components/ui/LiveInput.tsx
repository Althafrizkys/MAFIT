import { useId, useRef, useState } from 'react'
import type { InputHTMLAttributes } from 'react'
import { parseNumberInput } from '../../lib/number.ts'
import type { NumberRule } from '../../lib/number.ts'
import { inputClass } from './Field.tsx'
import { t } from '../../i18n/index.ts'

type BaseProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'onBlur'>

const display = (value: number | null) => (value === null ? '' : String(value))

/**
 * A number field that saves as you type (every valid value is committed right away).
 * It is uncontrolled, so a slow save can never swallow keystrokes. An invalid value is
 * not saved: while it is in the field the allowed range shows under it, and on leaving
 * the field it is put back to the last saved value.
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
  const [invalid, setInvalid] = useState(false)
  const errorId = useId()
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <input
        {...rest}
        inputMode={rule.integer ? 'numeric' : 'decimal'}
        defaultValue={display(value)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        onChange={(e) => {
          const parsed = parseNumberInput(e.target.value, rule)
          setInvalid(!parsed.ok)
          if (parsed.ok && parsed.value !== committed.current) {
            committed.current = parsed.value
            onCommit(parsed.value)
          }
        }}
        onBlur={(e) => {
          if (!parseNumberInput(e.target.value, rule).ok) e.target.value = display(committed.current)
          setInvalid(false)
        }}
        className={`${inputClass} ${className}`}
      />
      {invalid && (
        <span id={errorId} className="appear text-center text-xs font-semibold text-fg">
          ⚠ <span className="sr-only">{t('common.allowedRange')} </span>
          {rule.min}–{rule.max}
        </span>
      )}
    </span>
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

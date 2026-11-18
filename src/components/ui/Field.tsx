import type { ReactNode } from 'react'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'

export const inputClass =
  'min-h-11 w-full rounded-control border border-border bg-surface px-3 text-fg placeholder:text-muted'

/** Label + control + error message. The error is announced to screen readers. */
export function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string
  htmlFor?: string
  error?: MessageKey
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-secondary">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-fg">
          ⚠ {t(error)}
        </p>
      )}
    </div>
  )
}

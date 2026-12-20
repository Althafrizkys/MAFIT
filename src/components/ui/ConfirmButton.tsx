import { useState } from 'react'
import { Button } from './Button.tsx'

/** A button that needs two taps: the first arms it (and shows the note), the second acts. */
export function ConfirmButton({
  label,
  confirmLabel,
  note,
  onConfirm,
  disabled,
  variant = 'secondary',
  className = '',
}: {
  label: string
  confirmLabel: string
  note?: string
  onConfirm: () => void
  disabled?: boolean
  variant?: 'primary' | 'secondary'
  className?: string
}) {
  const [armed, setArmed] = useState(false)
  return (
    <>
      <Button
        variant={variant}
        disabled={disabled}
        onClick={() => (armed ? onConfirm() : setArmed(true))}
        className={`disabled:opacity-60 ${className}`}
      >
        <span key={String(armed)} className={armed ? 'appear block' : 'block'}>
          {armed ? confirmLabel : label}
        </span>
      </Button>
      {armed && note && <p className="appear -mt-2 text-sm text-secondary">{note}</p>}
    </>
  )
}

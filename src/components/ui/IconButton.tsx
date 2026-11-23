import type { ButtonHTMLAttributes } from 'react'

/** A square 44 × 44 button for a symbol (↑ ↓ ✕). `label` is what screen readers announce. */
export function IconButton({
  label,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex size-11 shrink-0 items-center justify-center rounded-control text-lg text-secondary disabled:opacity-30 ${className}`}
      {...props}
    />
  )
}

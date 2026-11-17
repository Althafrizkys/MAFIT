import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-accent text-accent-fg',
  secondary: 'border border-border bg-surface text-fg',
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`min-h-11 rounded-control px-4 font-semibold transition-opacity active:opacity-80 ${variantClasses[variant]} ${className}`}
      {...props}
    />
  )
}

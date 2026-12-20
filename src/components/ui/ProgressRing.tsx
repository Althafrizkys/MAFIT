import type { CSSProperties, ReactNode } from 'react'

/** Circular progress. Decorative: the caller always shows the numbers as text too. */
export function ProgressRing({
  value,
  max,
  size = 120,
  children,
}: {
  value: number
  max: number
  size?: number
  children?: ReactNode
}) {
  const stroke = 12
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const fraction = max > 0 ? Math.min(value / max, 1) : 0
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true" className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent-ink)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          className="ring-in"
          style={{ '--ring-empty': circumference } as CSSProperties}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children}
      </div>
    </div>
  )
}

/** Horizontal progress bar. Decorative, like ProgressRing. */
export function ProgressBar({ value, max }: { value: number; max: number }) {
  const percent = max > 0 ? Math.min(value / max, 1) * 100 : 0
  return (
    <div aria-hidden="true" className="h-2 w-full overflow-hidden rounded-full bg-border">
      <div className="bar-in h-full rounded-full bg-accent-ink" style={{ width: `${percent}%` }} />
    </div>
  )
}

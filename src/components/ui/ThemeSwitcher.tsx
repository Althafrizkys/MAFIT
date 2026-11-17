import { useState } from 'react'
import { getThemePreference, setThemePreference } from '../../theme/theme.ts'
import type { ThemePreference } from '../../theme/theme.ts'

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'System' },
]

export function ThemeSwitcher() {
  const [preference, setPreference] = useState<ThemePreference>(getThemePreference)

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="inline-flex gap-1 rounded-control border border-border bg-surface p-1"
    >
      {OPTIONS.map(({ value, label }) => {
        const selected = preference === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => {
              setPreference(value)
              setThemePreference(value)
            }}
            className={`min-h-11 rounded-[0.625rem] px-4 text-sm font-semibold ${
              selected ? 'bg-accent text-accent-fg' : 'text-secondary'
            }`}
          >
            {selected ? '✓ ' : ''}
            {label}
          </button>
        )
      })}
    </div>
  )
}

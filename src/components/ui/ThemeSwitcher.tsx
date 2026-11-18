import { useState } from 'react'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { getThemePreference, setThemePreference } from '../../theme/theme.ts'
import type { ThemePreference } from '../../theme/theme.ts'

const OPTIONS: { value: ThemePreference; labelKey: MessageKey }[] = [
  { value: 'dark', labelKey: 'theme.dark' },
  { value: 'light', labelKey: 'theme.light' },
  { value: 'system', labelKey: 'theme.system' },
]

export function ThemeSwitcher() {
  const [preference, setPreference] = useState<ThemePreference>(getThemePreference)

  return (
    <div
      role="radiogroup"
      aria-label={t('theme.label')}
      className="inline-flex gap-1 rounded-control border border-border bg-surface p-1"
    >
      {OPTIONS.map(({ value, labelKey }) => {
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
            {t(labelKey)}
          </button>
        )
      })}
    </div>
  )
}

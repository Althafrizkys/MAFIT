import { useState } from 'react'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { getThemePreference, setThemePreference } from '../../theme/theme.ts'
import type { ThemePreference } from '../../theme/theme.ts'
import { Segmented } from './Segmented.tsx'

const OPTIONS: { value: ThemePreference; labelKey: MessageKey }[] = [
  { value: 'dark', labelKey: 'theme.dark' },
  { value: 'light', labelKey: 'theme.light' },
  { value: 'system', labelKey: 'theme.system' },
]

/** Same look as the other choices in Profile (Language, Units). Stored in localStorage, not the database. */
export function ThemeSwitcher() {
  const [preference, setPreference] = useState<ThemePreference>(getThemePreference)

  return (
    <Segmented
      label={t('theme.label')}
      options={OPTIONS.map(({ value, labelKey }) => ({ value, label: t(labelKey) }))}
      value={preference}
      onChange={(value) => {
        setPreference(value)
        setThemePreference(value)
      }}
    />
  )
}

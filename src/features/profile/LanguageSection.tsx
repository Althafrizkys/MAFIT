import { Segmented } from '../../components/ui/Segmented.tsx'
import { setLanguage } from '../../db/settings.ts'
import { getLocale, t } from '../../i18n/index.ts'
import type { Locale } from '../../i18n/index.ts'

// Each language is named in itself, so it can be found whatever is shown now.
const LANGUAGE_OPTIONS: { value: Locale; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'id', label: 'Bahasa Indonesia' },
]

/** Language choice (docs/phase-5-plan.md, decision B). Applies at once, no reload. */
export function LanguageSection() {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('language.label')}</h2>
      <Segmented
        label={t('language.label')}
        options={LANGUAGE_OPTIONS}
        value={getLocale()}
        onChange={(locale) => void setLanguage(locale)}
      />
    </section>
  )
}

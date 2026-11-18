import { Page } from '../../components/layout/Page.tsx'
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher.tsx'
import { t } from '../../i18n/index.ts'

export function ProfilePage() {
  return (
    <Page title={t('profile.title')}>
      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">{t('theme.label')}</h2>
        <ThemeSwitcher />
      </section>
    </Page>
  )
}

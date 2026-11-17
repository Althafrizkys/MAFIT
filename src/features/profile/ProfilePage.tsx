import { Page } from '../../components/layout/Page.tsx'
import { ThemeSwitcher } from '../../components/ui/ThemeSwitcher.tsx'

export function ProfilePage() {
  return (
    <Page title="Profile">
      <section>
        <h2 className="mb-2 text-sm font-semibold text-secondary">Theme</h2>
        <ThemeSwitcher />
      </section>
    </Page>
  )
}

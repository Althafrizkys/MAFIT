import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { HomeIcon, NutritionIcon, ProfileIcon, ProgressIcon, TrainingIcon } from './icons.tsx'

const TABS: { to: string; labelKey: MessageKey; icon: ReactNode }[] = [
  { to: '/', labelKey: 'nav.home', icon: <HomeIcon /> },
  { to: '/nutrition', labelKey: 'nav.nutrition', icon: <NutritionIcon /> },
  { to: '/training', labelKey: 'nav.training', icon: <TrainingIcon /> },
  { to: '/progress', labelKey: 'nav.progress', icon: <ProgressIcon /> },
  { to: '/profile', labelKey: 'nav.profile', icon: <ProfileIcon /> },
]

export function TabBar() {
  return (
    <nav
      aria-label={t('nav.main')}
      className="shrink-0 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-md">
        {TABS.map(({ to, labelKey, icon }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={to === '/'}
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-7 w-12 items-center justify-center rounded-full ${
                      isActive ? 'bg-accent text-accent-fg' : 'text-secondary'
                    }`}
                  >
                    {icon}
                  </span>
                  <span className={isActive ? 'font-semibold text-fg' : 'text-secondary'}>
                    {t(labelKey)}
                  </span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

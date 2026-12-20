import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { HomeIcon, NutritionIcon, ProfileIcon, ProgressIcon, TrainingIcon } from './icons.tsx'
import { TAB_PATHS, activeTabIndex } from './tabs.ts'

const TABS: { labelKey: MessageKey; icon: ReactNode }[] = [
  { labelKey: 'nav.home', icon: <HomeIcon /> },
  { labelKey: 'nav.nutrition', icon: <NutritionIcon /> },
  { labelKey: 'nav.training', icon: <TrainingIcon /> },
  { labelKey: 'nav.progress', icon: <ProgressIcon /> },
  { labelKey: 'nav.profile', icon: <ProfileIcon /> },
]

/**
 * Floating glass capsule over the screen (docs/glass-ui-design.md, 4.4). One glass
 * "lens" slides to the active tab; with Reduce Motion it moves without sliding.
 */
export function TabBar() {
  const active = activeTabIndex(useLocation().pathname)
  return (
    <nav
      aria-label={t('nav.main')}
      className="glass-chrome absolute inset-x-[18px] bottom-[var(--tabbar-bottom)] z-30 mx-auto h-[var(--tabbar-height)] max-w-md rounded-full p-[5px]"
    >
      <div className="relative h-full">
        {active >= 0 && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1/5 rounded-full border border-glass-border bg-glass-lens shadow-[inset_0_1px_0_var(--glass-highlight)] transition-transform duration-250 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(${active * 100}%)` }}
          />
        )}
        <ul className="relative flex h-full">
          {TABS.map(({ labelKey, icon }, index) => {
            const to = TAB_PATHS[index]!
            return (
              <li key={to} className="flex-1">
                <NavLink
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `flex h-full flex-col items-center justify-center gap-0.5 text-[11px] ${
                      isActive ? 'font-bold text-accent-ink' : 'font-semibold text-fg'
                    }`
                  }
                >
                  <span key={String(index === active)} className={index === active ? 'pop' : ''}>
                    {icon}
                  </span>
                  {t(labelKey)}
                </NavLink>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}

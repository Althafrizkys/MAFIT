import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { HomeIcon, NutritionIcon, ProfileIcon, ProgressIcon, TrainingIcon } from './icons.tsx'

const TABS: { to: string; label: string; icon: ReactNode }[] = [
  { to: '/', label: 'Home', icon: <HomeIcon /> },
  { to: '/nutrition', label: 'Nutrition', icon: <NutritionIcon /> },
  { to: '/training', label: 'Training', icon: <TrainingIcon /> },
  { to: '/progress', label: 'Progress', icon: <ProgressIcon /> },
  { to: '/profile', label: 'Profile', icon: <ProfileIcon /> },
]

export function TabBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex max-w-md">
        {TABS.map(({ to, label, icon }) => (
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
                    {label}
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

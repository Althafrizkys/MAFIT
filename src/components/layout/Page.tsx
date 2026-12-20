import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { t } from '../../i18n/index.ts'
import { screenPath } from './pageMotion.ts'

/** Longer than the whole entrance in index.css (last delay + duration). */
const ENTER_MS = 500

type PageProps = {
  title: string
  /** Optional small line above the title (Home: today's date). */
  eyebrow?: string
  /** Shows a back link to this route above the title. */
  backTo?: string
  /** Optional element shown to the right of the title (e.g. an add button). */
  action?: ReactNode
  children: ReactNode
}

export function Page({ title, eyebrow, backTo, action, children }: PageProps) {
  // The entrance plays once per screen. The mark is removed afterwards, so parts that
  // appear later (a warning, search results) do not slide in too.
  const ref = useRef<HTMLElement>(null)
  const screen = screenPath(useLocation())
  useLayoutEffect(() => {
    const main = ref.current
    if (!main) return
    main.dataset.enter = ''
    const id = window.setTimeout(() => delete main.dataset.enter, ENTER_MS)
    return () => {
      window.clearTimeout(id)
      delete main.dataset.enter
      // Applies the removal now, so setting the mark again restarts the animation.
      void main.offsetWidth
    }
  }, [screen])

  return (
    <main ref={ref} className="mx-auto max-w-md px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)]">
      {backTo && (
        <Link
          to={backTo}
          className="-ml-2 mb-1 inline-flex min-h-11 items-center px-2 font-semibold text-accent-ink"
        >
          ‹ {t('common.back')}
        </Link>
      )}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          {eyebrow && <p className="text-sm font-semibold text-secondary">{eyebrow}</p>}
          {/* Large title, as in iOS (docs/glass-ui-design.md, 4.7). */}
          <h1 className="text-[2.125rem] leading-tight font-bold tracking-tight">{title}</h1>
        </div>
        {action}
      </div>
      <div className="page-content flex flex-col gap-4">{children}</div>
    </main>
  )
}

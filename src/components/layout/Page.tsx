import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { t } from '../../i18n/index.ts'

type PageProps = {
  title: string
  /** Shows a back link to this route above the title. */
  backTo?: string
  /** Optional element shown to the right of the title (e.g. an add button). */
  action?: ReactNode
  children: ReactNode
}

export function Page({ title, backTo, action, children }: PageProps) {
  return (
    <main className="mx-auto max-w-md px-5 pt-[calc(env(safe-area-inset-top)+1.25rem)]">
      {backTo && (
        <Link
          to={backTo}
          className="-ml-2 mb-1 inline-flex min-h-11 items-center px-2 font-semibold text-accent-ink"
        >
          ‹ {t('common.back')}
        </Link>
      )}
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        {action}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </main>
  )
}

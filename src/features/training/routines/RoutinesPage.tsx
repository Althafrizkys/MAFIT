import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Page } from '../../../components/layout/Page.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { EmptyState } from '../../../components/ui/EmptyState.tsx'
import { createRoutine, listRoutines } from '../../../db/routines.ts'
import { t } from '../../../i18n/index.ts'

export function RoutinesPage() {
  const navigate = useNavigate()
  const routines = useLiveQuery(listRoutines)
  const [creating, setCreating] = useState(false)
  const [failed, setFailed] = useState(false)
  if (routines === undefined) return null

  async function create() {
    if (creating) return
    setCreating(true)
    setFailed(false)
    try {
      const id = await createRoutine(t('routines.defaultName'))
      navigate(`/training/routines/${id}`)
    } catch {
      setFailed(true)
      setCreating(false)
    }
  }

  return (
    <Page
      title={t('routines.title')}
      backTo="/training"
      action={
        <button
          type="button"
          disabled={creating}
          onClick={() => void create()}
          className="inline-flex min-h-11 items-center rounded-control bg-accent px-4 font-semibold text-accent-fg disabled:opacity-60"
        >
          + {t('routines.new')}
        </button>
      }
    >
      {failed && (
        <p role="alert" className="text-sm text-fg">
          ⚠ {t('routines.saveFailed')}
        </p>
      )}
      {routines.length === 0 ? (
        <EmptyState title={t('routines.emptyTitle')} description={t('routines.emptyDescription')} />
      ) : (
        <Card className="p-0!">
          <ul className="divide-y divide-border">
            {routines.map((routine) => (
              <li key={routine.id}>
                <Link
                  to={`/training/routines/${routine.id}`}
                  className="flex min-h-14 items-center justify-between gap-3 px-4 py-2"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{routine.name}</span>
                    <span className="block text-sm text-secondary">
                      {t(`routines.mode.${routine.scheduleMode}`)} · {t('routines.workoutDays')}:{' '}
                      {routine.days.filter((d) => !d.isRest).length}
                    </span>
                  </span>
                  {routine.isActive && (
                    <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-fg">
                      {t('routines.activeTag')}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </Page>
  )
}

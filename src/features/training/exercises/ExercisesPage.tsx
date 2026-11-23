import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router'
import { Page } from '../../../components/layout/Page.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { listExercises } from '../../../db/exercises.ts'
import { t } from '../../../i18n/index.ts'
import { ExerciseFilterList } from './ExerciseFilterList.tsx'
import { exerciseSubtitle } from './exerciseForm.ts'

export function ExercisesPage() {
  const [showHidden, setShowHidden] = useState(false)
  const exercises = useLiveQuery(() => listExercises({ includeHidden: true }))
  if (exercises === undefined) return null

  const hiddenCount = exercises.filter((e) => e.deletedAt !== null).length
  const list = showHidden ? exercises : exercises.filter((e) => e.deletedAt === null)

  return (
    <Page
      title={t('exercises.title')}
      backTo="/training"
      action={
        <Link
          to="/training/exercises/new"
          className="inline-flex min-h-11 items-center rounded-control bg-accent px-4 font-semibold text-accent-fg"
        >
          + {t('exercises.new')}
        </Link>
      }
    >
      <ExerciseFilterList
        exercises={list}
        renderRow={(exercise) => (
          <Link
            to={`/training/exercises/${exercise.id}`}
            className="flex min-h-14 items-center justify-between gap-3 px-4 py-2"
          >
            <span className="min-w-0">
              <span className="block truncate font-semibold">{exercise.name}</span>
              <span className="block text-sm text-secondary">{exerciseSubtitle(exercise)}</span>
            </span>
            {(exercise.builtInKey === null || exercise.deletedAt !== null) && (
              <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-xs text-secondary">
                {exercise.deletedAt !== null ? t('exercises.hiddenTag') : t('exercises.customTag')}
              </span>
            )}
          </Link>
        )}
      />
      {hiddenCount > 0 && (
        <Button variant="secondary" onClick={() => setShowHidden((v) => !v)} className="min-h-12">
          {showHidden ? t('exercises.hideHidden') : `${t('exercises.showHidden')} (${hiddenCount})`}
        </Button>
      )}
    </Page>
  )
}

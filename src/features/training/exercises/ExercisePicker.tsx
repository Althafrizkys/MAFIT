import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { PickerDialog } from '../../../components/ui/PickerDialog.tsx'
import { listExercises } from '../../../db/exercises.ts'
import type { Exercise } from '../../../db/types.ts'
import { t } from '../../../i18n/index.ts'
import { ExerciseFilterList } from './ExerciseFilterList.tsx'
import { exerciseSubtitle } from './exerciseForm.ts'

/** Full-screen exercise chooser. `returnTo` is where "New exercise" comes back to. */
export function ExercisePicker({
  title,
  returnTo,
  onPick,
  onClose,
}: {
  title: string
  returnTo: string
  onPick: (exercise: Exercise) => void
  onClose: () => void
}) {
  const exercises = useLiveQuery(() => listExercises())
  return (
    <PickerDialog title={title} onClose={onClose}>
      {exercises && (
        <ExerciseFilterList
          exercises={exercises}
          renderRow={(exercise) => (
            <button
              type="button"
              onClick={() => onPick(exercise)}
              className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2 text-left"
            >
              <span className="min-w-0">
                <span className="block truncate font-semibold">{exercise.name}</span>
                <span className="block text-sm text-secondary">{exerciseSubtitle(exercise)}</span>
              </span>
              <span aria-hidden="true" className="text-xl text-accent-ink">
                +
              </span>
            </button>
          )}
        />
      )}
      <Link
        to={`/training/exercises/new?returnTo=${encodeURIComponent(returnTo)}`}
        className="inline-flex min-h-11 items-center font-semibold text-accent-ink"
      >
        + {t('exercises.newTitle')}
      </Link>
    </PickerDialog>
  )
}

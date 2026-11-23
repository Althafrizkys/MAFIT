import { useState } from 'react'
import type { ReactNode } from 'react'
import { Card } from '../../../components/ui/Card.tsx'
import { inputClass } from '../../../components/ui/Field.tsx'
import type { Exercise } from '../../../db/types.ts'
import { MUSCLE_GROUPS } from '../../../domain/exercises.ts'
import type { MuscleGroup } from '../../../domain/exercises.ts'
import { t } from '../../../i18n/index.ts'

/** Search box + muscle filter above a list of exercises; each row is rendered by the caller. */
export function ExerciseFilterList({
  exercises,
  renderRow,
}: {
  exercises: Exercise[]
  renderRow: (exercise: Exercise) => ReactNode
}) {
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState<MuscleGroup | ''>('')

  const needle = query.trim().toLowerCase()
  const visible = exercises.filter(
    (e) => (muscle === '' || e.muscleGroup === muscle) && (needle === '' || e.name.toLowerCase().includes(needle)),
  )

  return (
    <>
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <input
          type="search"
          aria-label={t('exercises.search')}
          placeholder={t('exercises.search')}
          className={inputClass}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label={t('exercises.muscleFilter')}
          className={inputClass}
          value={muscle}
          onChange={(e) => setMuscle(e.target.value as MuscleGroup | '')}
        >
          <option value="">{t('exercises.allMuscles')}</option>
          {MUSCLE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {t(`muscle.${group}`)}
            </option>
          ))}
        </select>
      </div>
      {visible.length === 0 ? (
        <p className="text-center text-secondary">{t('exercises.noMatch')}</p>
      ) : (
        <Card className="p-0!">
          <ul className="divide-y divide-border">
            {visible.map((exercise) => (
              <li key={exercise.id}>{renderRow(exercise)}</li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}

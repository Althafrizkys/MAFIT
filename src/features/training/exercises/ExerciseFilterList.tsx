import { useState } from 'react'
import type { ReactNode } from 'react'
import { Card } from '../../../components/ui/Card.tsx'
import { inputClass } from '../../../components/ui/Field.tsx'
import type { Exercise } from '../../../db/types.ts'
import { EQUIPMENT, MUSCLE_GROUPS } from '../../../domain/exercises.ts'
import type { Equipment, MuscleGroup } from '../../../domain/exercises.ts'
import { t } from '../../../i18n/index.ts'
import { filterExercises, NO_FILTER } from './exerciseFilter.ts'
import type { ExerciseFilter } from './exerciseFilter.ts'

/** Search box + muscle and equipment filters (PRD 7.4) above a list of exercises; each row is rendered by the caller. */
export function ExerciseFilterList({
  exercises,
  renderRow,
}: {
  exercises: Exercise[]
  renderRow: (exercise: Exercise) => ReactNode
}) {
  const [filter, setFilter] = useState<ExerciseFilter>(NO_FILTER)
  const update = (patch: Partial<ExerciseFilter>) => setFilter((current) => ({ ...current, ...patch }))

  const visible = filterExercises(exercises, filter)

  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        <input
          type="search"
          aria-label={t('exercises.search')}
          placeholder={t('exercises.search')}
          className={`${inputClass} col-span-2`}
          value={filter.query}
          onChange={(e) => update({ query: e.target.value })}
        />
        <select
          aria-label={t('exercises.muscleFilter')}
          className={inputClass}
          value={filter.muscleGroup}
          onChange={(e) => update({ muscleGroup: e.target.value as MuscleGroup | '' })}
        >
          <option value="">{t('exercises.allMuscles')}</option>
          {MUSCLE_GROUPS.map((group) => (
            <option key={group} value={group}>
              {t(`muscle.${group}`)}
            </option>
          ))}
        </select>
        <select
          aria-label={t('exercises.equipmentFilter')}
          className={inputClass}
          value={filter.equipment}
          onChange={(e) => update({ equipment: e.target.value as Equipment | '' })}
        >
          <option value="">{t('exercises.allEquipment')}</option>
          {EQUIPMENT.map((item) => (
            <option key={item} value={item}>
              {t(`equipment.${item}`)}
            </option>
          ))}
        </select>
      </div>
      {visible.length === 0 ? (
        <p className="appear text-center text-secondary">{t('exercises.noMatch')}</p>
      ) : (
        // The key replays the entrance for another filter, not for every typed letter.
        <Card key={`${filter.muscleGroup}-${filter.equipment}`} className="appear p-0!">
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

import type { BodyWeightLog, WeightGoal } from '../../db/types.ts'
import type { ProgressOverview, WeekSummary } from '../../domain/overview.ts'
import { t } from '../../i18n/index.ts'
import { formatKcal, formatSigned } from '../../lib/number.ts'
import { formatVolume, formatWeight } from '../../lib/units.ts'
import type { WeightUnit } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'
import { progressFor } from '../progress/goalFormat.ts'
import { GoalProgressLine } from '../progress/GoalSection.tsx'

const EMPTY = '—'

type Row = { label: string; cell: (week: WeekSummary) => { value: string; note?: string } }

function rows(unit: WeightUnit): Row[] {
  return [
    { label: t('home.workouts'), cell: (w) => ({ value: String(w.workouts) }) },
    { label: t('home.volume'), cell: (w) => ({ value: formatVolume(w.volumeKg, unit) }) },
    {
      label: t('home.caloriesPerDay'),
      cell: (w) => ({
        value: w.avgCalories === null ? EMPTY : formatKcal(w.avgCalories),
        note:
          w.avgCalories !== null && w.avgCalorieTarget !== null
            ? `${t('nutrition.target')} ${Math.round(w.avgCalorieTarget)}`
            : undefined,
      }),
    },
    {
      label: t('home.avgWeight'),
      cell: (w) => ({ value: w.avgWeightKg === null ? EMPTY : formatWeight(w.avgWeightKg, unit) }),
    },
  ]
}

/**
 * Content of the Home "Progress overview" card (docs/phase-5-plan.md, Q7 and S7):
 * this week (Monday to today) next to last week, then the weight goal.
 */
export function ProgressOverviewContent({
  overview,
  goal,
  latest,
}: {
  overview: ProgressOverview
  goal: WeightGoal | null
  latest: BodyWeightLog | null
}) {
  const unit = useUnits().weight
  const progress = goal && latest ? progressFor(goal, latest) : null

  return (
    <>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-xs text-secondary">
            <td />
            <th scope="col" className="pb-1 text-right font-normal">
              {t('home.thisWeek')}
            </th>
            <th scope="col" className="pb-1 text-right font-normal">
              {t('home.lastWeek')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows(unit).map((row) => (
            <tr key={row.label}>
              <th scope="row" className="py-1.5 pr-2 text-left font-normal text-secondary">
                {row.label}
              </th>
              {[overview.thisWeek, overview.lastWeek].map((week, i) => {
                const { value, note } = row.cell(week)
                return (
                  <td key={i} className="py-1.5 text-right align-top">
                    <span className="block font-semibold">{value}</span>
                    {note && <span className="block text-xs text-secondary">{note}</span>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="-mt-1 flex justify-between gap-3 text-sm">
        <span className="text-secondary">{t('home.weightChange')}</span>
        <span className="font-semibold">
          {overview.weightChangeKg === null ? EMPTY : formatSigned(overview.weightChangeKg, (v) => formatWeight(v, unit))}
        </span>
      </p>
      <div className="border-t border-border pt-3">
        {goal && progress ? (
          <>
            <p className="mb-1 text-sm text-secondary">{t('home.goal')}</p>
            <GoalProgressLine goal={goal} progress={progress} />
          </>
        ) : (
          <p className="text-sm text-secondary">{t('home.noGoal')}</p>
        )}
      </div>
    </>
  )
}

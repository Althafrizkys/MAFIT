import { ProgressBar, ProgressRing } from '../../components/ui/ProgressRing.tsx'
import type { NutritionTarget } from '../../db/types.ts'
import type { NutritionTotals } from '../../domain/dailyTotals.ts'
import { calculateCarbGrams } from '../../domain/nutrition.ts'
import { t } from '../../i18n/index.ts'
import type { MessageKey } from '../../i18n/index.ts'
import { formatAmount, formatKcal } from '../../lib/number.ts'

/**
 * Calorie ring and macro bars for one day, always with the numbers (PRD 5.6).
 * Shared by the Nutrition tab and Home; the caller provides the surrounding card.
 */
export function NutritionSummary({ totals, target }: { totals: NutritionTotals; target: NutritionTarget | undefined }) {
  const carbTarget = target
    ? calculateCarbGrams({
        calorieTarget: target.calorieTarget,
        proteinGrams: target.proteinGrams,
        fatGrams: target.fatGrams,
      }).carbGrams
    : 0
  const remaining = target ? target.calorieTarget - totals.calories : 0
  const macros: { label: MessageKey; value: number; max: number }[] = [
    { label: 'nutrition.protein', value: totals.protein, max: target?.proteinGrams ?? 0 },
    { label: 'nutrition.carbs', value: totals.carbs, max: carbTarget },
    { label: 'nutrition.fat', value: totals.fat, max: target?.fatGrams ?? 0 },
  ]

  return (
    <>
      {target ? (
        <div className="flex items-center gap-4">
          <ProgressRing value={totals.calories} max={target.calorieTarget}>
            <span className="text-xl font-bold">{Math.round(Math.abs(remaining))}</span>
            <span className="text-xs text-secondary">
              {remaining >= 0 ? t('nutrition.kcalLeft') : t('nutrition.kcalOver')}
            </span>
          </ProgressRing>
          <dl className="flex flex-col gap-1 text-sm">
            <div>
              <dt className="text-secondary">{t('nutrition.eaten')}</dt>
              <dd className="font-semibold">{formatKcal(totals.calories)}</dd>
            </div>
            <div>
              <dt className="text-secondary">{t('nutrition.target')}</dt>
              <dd className="font-semibold">{formatKcal(target.calorieTarget)}</dd>
            </div>
          </dl>
        </div>
      ) : (
        <div>
          <p className="font-semibold">{formatKcal(totals.calories)}</p>
          <p className="text-sm text-secondary">{t('nutrition.noTarget')}</p>
        </div>
      )}
      <div className="flex flex-col gap-3">
        {macros.map((macro) => (
          <div key={macro.label} className="flex flex-col gap-1">
            <div className="flex justify-between text-sm">
              <span className="text-secondary">{t(macro.label)}</span>
              <span className="font-semibold">
                {formatAmount(macro.value)}
                {target ? ` / ${Math.round(macro.max)}` : ''} g
              </span>
            </div>
            {target && <ProgressBar value={macro.value} max={macro.max} />}
          </div>
        ))}
      </div>
    </>
  )
}

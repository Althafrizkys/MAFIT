import { Link } from 'react-router'
import { Card } from '../../components/ui/Card.tsx'
import { ProgressBar } from '../../components/ui/ProgressRing.tsx'
import type { BodyWeightLog, WeightGoal } from '../../db/types.ts'
import type { GoalProgress } from '../../domain/goal.ts'
import { t } from '../../i18n/index.ts'
import { formatSigned } from '../../lib/number.ts'
import { formatLongDate } from '../../lib/time.ts'
import { formatWeight, formatWeightValue } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'
import { formatPercent, progressFor } from './goalFormat.ts'

/**
 * Percent, "start → target" and a bar (docs/phase-5-plan.md, S5). The bar is clamped to
 * 0–100 %; the number is not. Shared by Progress and the Home overview card.
 */
export function GoalProgressLine({ goal, progress }: { goal: WeightGoal; progress: GoalProgress }) {
  const unit = useUnits().weight
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-lg font-bold">
          {formatPercent(progress.percent)}
          {progress.reached && <span className="ml-2 text-sm font-semibold text-accent-ink">✓ {t('weightGoal.reached')}</span>}
        </span>
        <span className="text-sm text-secondary">
          {formatWeightValue(goal.startWeightKg, unit)} → {formatWeight(goal.targetWeightKg, unit)}
        </span>
      </div>
      <ProgressBar value={progress.fraction} max={1} />
    </div>
  )
}

const linkClass = 'flex min-h-11 items-center justify-center rounded-control border border-border font-semibold'

/** Fitness goal progress on Progress (PRD 8.6; docs/phase-5-plan.md, S6). */
export function GoalSection({ goal, latest }: { goal: WeightGoal | null; latest: BodyWeightLog }) {
  const unit = useUnits().weight
  const progress = goal ? progressFor(goal, latest) : null

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('weightGoal.section')}</h2>
      <Card className="flex flex-col gap-3">
        {goal && progress ? (
          <>
            <dl className="grid grid-cols-2 gap-3">
              <div>
                <dt className="text-sm text-secondary">{t('weightGoal.start')}</dt>
                <dd className="font-semibold">{formatWeight(goal.startWeightKg, unit)}</dd>
                <dd className="text-xs text-secondary">
                  {t('weightGoal.since')} {formatLongDate(goal.effectiveDate)}
                </dd>
              </div>
              <div>
                <dt className="text-sm text-secondary">{t('weightGoal.target')}</dt>
                <dd className="font-semibold">{formatWeight(goal.targetWeightKg, unit)}</dd>
              </div>
              <div>
                <dt className="text-sm text-secondary">{t('weightGoal.current')}</dt>
                <dd className="font-semibold">{formatWeight(latest.weightKg, unit)}</dd>
              </div>
              <div>
                <dt className="text-sm text-secondary">{t('weightGoal.change')}</dt>
                <dd className="font-semibold">{formatSigned(progress.changeKg, (v) => formatWeight(v, unit))}</dd>
              </div>
            </dl>
            <div>
              <p className="mb-1 text-sm text-secondary">{t('weightGoal.progress')}</p>
              <GoalProgressLine goal={goal} progress={progress} />
            </div>
            <Link to="/progress/goal" className={linkClass}>
              {t('weightGoal.changeTarget')}
            </Link>
          </>
        ) : (
          <>
            <div>
              <p className="font-semibold">{t('weightGoal.emptyTitle')}</p>
              <p className="text-sm text-secondary">{t('weightGoal.emptyDescription')}</p>
            </div>
            <Link to="/progress/goal" className={linkClass}>
              {t('weightGoal.set')}
            </Link>
          </>
        )}
      </Card>
    </section>
  )
}

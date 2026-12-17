import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router'
import { Page } from '../../components/layout/Page.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { listMeasurements } from '../../db/bodyMeasurements.ts'
import { listWeightLogs } from '../../db/bodyWeight.ts'
import { listPhotos } from '../../db/photos.ts'
import { getWeightGoalForDate } from '../../db/weightGoals.ts'
import { t } from '../../i18n/index.ts'
import { todayString } from '../../lib/date.ts'
import { formatLongDate } from '../../lib/time.ts'
import { formatWeightValue } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'
import { GoalSection } from './GoalSection.tsx'
import { MeasurementsSection } from './MeasurementsSection.tsx'
import { PhotosSection } from './photos/PhotosSection.tsx'
import { RECENT_WEIGHT_COUNT, WEIGHT_HISTORY, WeightList } from './WeightList.tsx'
import { WeightTrend } from './WeightTrend.tsx'

const primaryLinkClass =
  'inline-flex min-h-12 items-center justify-center rounded-control bg-accent px-4 font-semibold text-accent-fg'
const secondaryLinkClass =
  'flex min-h-11 items-center justify-center rounded-control border border-border px-4 font-semibold'

// Charts and weekly averages come in Phase 4 (docs/phase-3-plan.md, decision A).
export function ProgressPage() {
  const unit = useUnits().weight
  const logs = useLiveQuery(listWeightLogs)
  const measurements = useLiveQuery(listMeasurements)
  const photos = useLiveQuery(listPhotos)
  const today = todayString()
  // null = no goal set yet (undefined is still loading).
  const goal = useLiveQuery(async () => (await getWeightGoalForDate(today)) ?? null, [today])
  if (logs === undefined || measurements === undefined || photos === undefined || goal === undefined) return null
  const latest = logs[0]

  return (
    <Page title={t('progress.title')}>
      {latest ? (
        <Card className="flex flex-col gap-3">
          <div>
            <p className="text-sm font-semibold text-secondary">{t('progress.latestWeight')}</p>
            <p className="text-3xl font-bold">
              {formatWeightValue(latest.weightKg, unit)} <span className="text-lg font-semibold">{unit}</span>
            </p>
            <p className="text-sm text-secondary">{formatLongDate(latest.date)}</p>
          </div>
          <Link to="/progress/log" className={primaryLinkClass}>
            {t('progress.logWeight')}
          </Link>
        </Card>
      ) : (
        <>
          <EmptyState title={t('progress.emptyTitle')} description={t('progress.emptyDescription')} />
          <Link to="/progress/log" className={primaryLinkClass}>
            {t('progress.logWeight')}
          </Link>
        </>
      )}

      {latest && <GoalSection goal={goal} latest={latest} />}
      {logs.length > 0 && <WeightTrend logs={logs} />}
      <MeasurementsSection records={measurements} />
      <PhotosSection photos={photos} />

      {logs.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-secondary">{t('progress.history')}</h2>
          <WeightList logs={logs.slice(0, RECENT_WEIGHT_COUNT)} />
          {logs.length > RECENT_WEIGHT_COUNT && (
            <Link to={WEIGHT_HISTORY} className={secondaryLinkClass}>
              {t('progress.seeAll')} ({logs.length})
            </Link>
          )}
        </section>
      )}
    </Page>
  )
}

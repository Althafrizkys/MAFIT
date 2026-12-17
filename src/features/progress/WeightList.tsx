import { Link } from 'react-router'
import { Card } from '../../components/ui/Card.tsx'
import type { BodyWeightLog } from '../../db/types.ts'
import { formatLongDate } from '../../lib/time.ts'
import { formatWeight } from '../../lib/units.ts'
import { useUnits } from '../../lib/unitsContext.ts'

export const WEIGHT_HISTORY = '/progress/weights'

/** How many logs the Progress screen shows; the rest is on the history screen (batch 2, Q5). */
export const RECENT_WEIGHT_COUNT = 7

/** Weight logs, newest first; each row opens the edit screen. */
export function WeightList({ logs, fromHistory = false }: { logs: BodyWeightLog[]; fromHistory?: boolean }) {
  const unit = useUnits().weight
  return (
    <Card className="p-0!">
      <ul className="divide-y divide-border">
        {logs.map((log) => (
          <li key={log.id}>
            <Link
              to={`${WEIGHT_HISTORY}/${log.id}${fromHistory ? '?from=history' : ''}`}
              className="flex min-h-12 items-center justify-between gap-3 px-4 py-2"
            >
              <span className="text-secondary">{formatLongDate(log.date)}</span>
              <span className="flex items-center gap-3">
                <span className="font-semibold">{formatWeight(log.weightKg, unit)}</span>
                <span aria-hidden="true" className="text-xl text-secondary">
                  ›
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}

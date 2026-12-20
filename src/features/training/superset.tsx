import { Button } from '../../components/ui/Button.tsx'
import { t } from '../../i18n/index.ts'
import { linked } from './supersetCard.ts'

// Superset parts shared by the workout, the routine editor and the history
// (docs/drop-set-superset-plan.md, section 4).

type Row = { supersetId: string | null }

/** "A1" before the name of an exercise that is in a superset. */
export function SupersetBadge({ label }: { label: string | undefined }) {
  if (!label) return null
  return (
    <span className="mr-2 inline-block rounded-md bg-tint px-1.5 text-sm font-bold text-accent-ink">
      <span className="sr-only">{t('superset.label')} </span>
      {label}
    </span>
  )
}

export function SupersetButtons({
  items,
  index,
  name,
  onJoin,
  onRelease,
}: {
  items: readonly Row[]
  index: number
  name: string
  onJoin: () => void
  onRelease: () => void
}) {
  const canJoin = index < items.length - 1 && !linked(items[index], items[index + 1])
  return (
    <>
      {canJoin && (
        <Button variant="secondary" aria-label={`${t('superset.join')}: ${name}`} onClick={onJoin}>
          {t('superset.join')} ↓
        </Button>
      )}
      {items[index]?.supersetId != null && (
        <Button variant="secondary" aria-label={`${t('superset.release')}: ${name}`} onClick={onRelease}>
          {t('superset.release')}
        </Button>
      )}
    </>
  )
}

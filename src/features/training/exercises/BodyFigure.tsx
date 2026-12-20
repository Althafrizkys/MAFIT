import { BODY_BACK, BODY_FRONT } from '../../../data/bodyMap.ts'
import type { BodySide } from '../../../data/bodyMap.ts'
import { MUSCLE_GROUPS } from '../../../domain/exercises.ts'
import type { MuscleGroup } from '../../../domain/exercises.ts'
import { t } from '../../../i18n/index.ts'

type Props = {
  /** The colour of a worked muscle; undefined = not worked. */
  fill: (group: MuscleGroup) => string | undefined
  /** Size of one figure, e.g. "h-48 w-24". */
  className: string
}

/**
 * The body from the front and the back (PRD 13.28, 13.30). Hidden from screen readers:
 * every screen that shows it lists the same muscles as text.
 */
export function BodyFigure(props: Props) {
  return (
    <div aria-hidden="true" className="flex shrink-0 justify-center gap-2">
      <Side side={BODY_FRONT} viewBox="0 0 724 1448" label={t('muscleMap.front')} {...props} />
      <Side side={BODY_BACK} viewBox="724 0 724 1448" label={t('muscleMap.back')} {...props} />
    </div>
  )
}

function Side({ side, viewBox, label, fill, className }: Props & { side: BodySide; viewBox: string; label: string }) {
  return (
    <div className="text-center text-xs text-secondary">
      <svg viewBox={viewBox} className={className}>
        <path d={side.rest} fill="var(--body)" />
        {MUSCLE_GROUPS.map((group) => {
          const d = side.muscles[group]
          if (!d) return null
          const color = fill(group)
          // The key replays the fade when the colour changes (another week).
          return <path key={`${group}${color ?? ''}`} d={d} fill={color ?? 'var(--body)'} className={color && 'muscle-in'} />
        })}
      </svg>
      {label}
    </div>
  )
}

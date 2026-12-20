import { Card } from '../../../components/ui/Card.tsx'
import { BODY_BACK, BODY_FRONT } from '../../../data/bodyMap.ts'
import type { BodySide } from '../../../data/bodyMap.ts'
import { MUSCLE_GROUPS } from '../../../domain/exercises.ts'
import type { MuscleGroup } from '../../../domain/exercises.ts'
import { muscleRoles } from '../../../domain/muscles.ts'
import type { MuscleRole } from '../../../domain/muscles.ts'
import { t } from '../../../i18n/index.ts'

const FILL: Record<MuscleRole, string> = {
  primary: 'var(--accent-ink)',
  secondary: 'color-mix(in srgb, var(--accent-ink) 42%, var(--body))',
}

/** The body from the front and the back with the worked muscles in lime (PRD 7.3, 13.28). */
export function MuscleMapSection({ main, secondary }: { main: MuscleGroup; secondary: readonly MuscleGroup[] }) {
  const roles = muscleRoles(main, secondary)
  if (roles.size === 0) return null
  const others = secondary.filter((group) => group !== main)

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('muscleMap.title')}</h2>
      <Card className="flex items-center gap-4">
        {/* Hidden from screen readers: the list beside it says the same. */}
        <div aria-hidden="true" className="flex shrink-0 gap-2">
          <Body side={BODY_FRONT} viewBox="0 0 724 1448" label={t('muscleMap.front')} roles={roles} />
          <Body side={BODY_BACK} viewBox="724 0 724 1448" label={t('muscleMap.back')} roles={roles} />
        </div>
        <dl className="flex min-w-0 flex-col gap-3">
          {main !== 'cardio' && <Group role="primary" label={t('muscleMap.primary')} groups={[main]} />}
          {others.length > 0 && <Group role="secondary" label={t('muscleMap.secondary')} groups={others} />}
        </dl>
      </Card>
    </section>
  )
}

function Body({
  side,
  viewBox,
  label,
  roles,
}: {
  side: BodySide
  viewBox: string
  label: string
  roles: Map<MuscleGroup, MuscleRole>
}) {
  return (
    <div className="text-center text-xs text-secondary">
      <svg viewBox={viewBox} className="h-48 w-24">
        <path d={side.rest} fill="var(--body)" />
        {MUSCLE_GROUPS.map((group) => {
          const d = side.muscles[group]
          const role = roles.get(group)
          if (!d) return null
          return <path key={group} d={d} fill={role ? FILL[role] : 'var(--body)'} className={role && 'muscle-in'} />
        })}
      </svg>
      {label}
    </div>
  )
}

function Group({ role, label, groups }: { role: MuscleRole; label: string; groups: readonly MuscleGroup[] }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-sm text-secondary">
        <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: FILL[role] }} />
        {label}
      </dt>
      <dd className="font-semibold">{groups.map((group) => t(`muscle.${group}`)).join(', ')}</dd>
    </div>
  )
}

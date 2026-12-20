import { Card } from '../../../components/ui/Card.tsx'
import type { MuscleGroup } from '../../../domain/exercises.ts'
import { muscleRoles } from '../../../domain/muscles.ts'
import type { MuscleRole } from '../../../domain/muscles.ts'
import { t } from '../../../i18n/index.ts'
import { BodyFigure } from './BodyFigure.tsx'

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
        <BodyFigure
          fill={(group) => {
            const role = roles.get(group)
            return role && FILL[role]
          }}
          className="h-48 w-24"
        />
        <dl className="flex min-w-0 flex-col gap-3">
          {main !== 'cardio' && <Group role="primary" label={t('muscleMap.primary')} groups={[main]} />}
          {others.length > 0 && <Group role="secondary" label={t('muscleMap.secondary')} groups={others} />}
        </dl>
      </Card>
    </section>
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

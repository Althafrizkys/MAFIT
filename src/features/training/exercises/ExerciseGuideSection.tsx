import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { Card } from '../../../components/ui/Card.tsx'
import { guideImages } from '../../../data/exerciseGuides.ts'
import type { ExerciseGuide } from '../../../data/exerciseGuides.ts'
import { getLocale, t } from '../../../i18n/index.ts'

/**
 * A line drawing coloured with the theme's text colour: the SVG is used as a mask
 * (docs/phase-5-plan.md, I3), so it reads well in dark and light themes.
 */
function Illustration({ url, label }: { url: string; label: string }) {
  const mask = `url(${url}) center / contain no-repeat`
  const style: CSSProperties = { WebkitMask: mask, mask }
  return (
    <figure className="flex flex-col items-center gap-1">
      <div role="img" aria-label={label} className="aspect-square w-full bg-fg" style={style} />
      <figcaption className="text-xs text-secondary">{label}</figcaption>
    </figure>
  )
}

/** "How to" on the exercise detail page (PRD 7.1, 7.3; docs/phase-5-plan.md, I2–I6). */
export function ExerciseGuideSection({ guide }: { guide: ExerciseGuide }) {
  const locale = getLocale()
  const [first, second] = guideImages(guide)

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('guide.title')}</h2>
      <Card className="flex flex-col gap-4">
        {guide.variant && (
          <p className="text-sm text-secondary">
            {t('guide.variantNote')} <span className="font-semibold text-fg">{guide.sourceTitle}</span>
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Illustration url={first} label={t('guide.position1')} />
          <Illustration url={second} label={t('guide.position2')} />
        </div>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
          {guide.steps.map((step, i) => (
            <li key={i}>{step[locale]}</li>
          ))}
        </ol>
        {guide.tips.length > 0 && (
          <div>
            <h3 className="mb-1 text-sm font-semibold">{t('guide.tips')}</h3>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
              {guide.tips.map((tip, i) => (
                <li key={i}>{tip[locale]}</li>
              ))}
            </ul>
          </div>
        )}
        {guide.secondaryMuscles.length > 0 && (
          <p className="text-sm">
            <span className="text-secondary">{t('guide.secondaryMuscles')}:</span>{' '}
            {guide.secondaryMuscles.map((m) => t(`muscle.${m}`)).join(', ')}
          </p>
        )}
        <p className="text-xs text-secondary">
          {t('guide.attribution')}{' '}
          <Link to="/profile/credits" className="font-semibold text-accent-ink underline">
            {t('guide.creditsLink')}
          </Link>
        </p>
      </Card>
    </section>
  )
}

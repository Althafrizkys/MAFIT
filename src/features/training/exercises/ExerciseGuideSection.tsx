import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { PlayIcon } from '../../../components/layout/icons.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { guideAttribution, guideVariantNote } from '../../../data/exerciseGuides.ts'
import type { ExerciseGuide } from '../../../data/exerciseGuides.ts'
import type { ExerciseMistake } from '../../../data/exerciseMistakes.ts'
import { getLocale, t } from '../../../i18n/index.ts'

/** How long each position shows while the movement plays (PRD 13.17). */
const POSITION_MS = 900

/** Height of the picture, in rem; wide pictures get less when the card is too narrow (PRD 13.19). */
const PICTURE_REM = 15.5

/**
 * A line drawing coloured with the theme's text colour: the image is used as a mask
 * (docs/phase-5-plan.md, I3), so it reads well in dark and light themes. Both
 * positions sit in the same grid cell; only one is visible at a time.
 */
function Drawing({ url, aspect, visible }: { url: string; aspect: number; visible: boolean }) {
  const mask = `url(${url}) center / contain no-repeat`
  const style: CSSProperties = { WebkitMask: mask, mask, aspectRatio: aspect }
  return (
    <div
      className={`col-start-1 row-start-1 w-full bg-fg transition-opacity duration-200 motion-reduce:transition-none ${visible ? 'opacity-100' : 'opacity-0'}`}
      style={style}
    />
  )
}

/**
 * The two positions as one picture that plays like a GIF: tap to swap between them
 * every POSITION_MS, tap again to stop on the starting position (PRD 7.3, 13.17).
 */
function MovementPlayer({ urls, aspect }: { urls: readonly [string, string]; aspect: number }) {
  const [playing, setPlaying] = useState(false)
  const [showSecond, setShowSecond] = useState(false)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setShowSecond((second) => !second), POSITION_MS)
    return () => clearInterval(id)
  }, [playing])

  const toggle = () => {
    setPlaying(!playing)
    // Starting shows the second position at once, so the tap visibly does something.
    setShowSecond(!playing)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? t('guide.pause') : t('guide.play')}
      className="relative flex w-full flex-col items-center gap-2 rounded-[1.25rem] bg-tint px-4 pt-4 pb-3"
    >
      <div aria-hidden="true" className="grid" style={{ width: `min(100%, ${PICTURE_REM * aspect}rem)` }}>
        <Drawing url={urls[0]} aspect={aspect} visible={!showSecond} />
        <Drawing url={urls[1]} aspect={aspect} visible={showSecond} />
      </div>
      <span
        aria-hidden="true"
        className={`absolute inset-0 m-auto grid size-16 place-items-center rounded-full border border-white/25 bg-black/60 text-accent backdrop-blur-md transition-opacity duration-200 motion-reduce:transition-none ${playing ? 'opacity-0' : 'opacity-100'}`}
      >
        <PlayIcon size={26} />
      </span>
      <span aria-hidden="true" className="flex gap-1.5">
        <span className={`size-1.5 rounded-full transition-colors duration-200 ${showSecond ? 'bg-muted' : 'bg-accent-ink'}`} />
        <span className={`size-1.5 rounded-full transition-colors duration-200 ${showSecond ? 'bg-accent-ink' : 'bg-muted'}`} />
      </span>
    </button>
  )
}

/** "How to" on the exercise detail page (PRD 7.1, 7.3; docs/phase-5-plan.md, I2–I6). */
export function ExerciseGuideSection({ guide, mistakes }: { guide: ExerciseGuide; mistakes: readonly ExerciseMistake[] }) {
  const locale = getLocale()
  const variantNote = guideVariantNote(guide)
  const attribution = guideAttribution(guide)

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('guide.title')}</h2>
      <Card className="flex flex-col gap-4">
        {variantNote && (
          <p className="text-sm text-secondary">
            {t(variantNote)} <span className="font-semibold text-fg">{guide.sourceTitle}</span>
          </p>
        )}
        {guide.images && <MovementPlayer urls={guide.images} aspect={guide.imageAspect} />}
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
        {mistakes.length > 0 && (
          <div>
            <h3 className="mb-1 text-sm font-semibold">{t('guide.mistakes')}</h3>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm">
              {mistakes.map(({ mistake, fix }, i) => (
                <li key={i}>
                  <span className="block font-semibold">{mistake[locale]}</span>
                  <span className="block text-secondary">{fix[locale]}</span>
                </li>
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
        {attribution && (
          <p className="text-xs text-secondary">
            {t(attribution)}{' '}
            <Link to="/profile/credits" className="font-semibold text-accent-ink underline">
              {t('guide.creditsLink')}
            </Link>
          </p>
        )}
      </Card>
    </section>
  )
}

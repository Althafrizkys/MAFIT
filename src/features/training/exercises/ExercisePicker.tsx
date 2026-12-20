import { useLiveQuery } from 'dexie-react-hooks'
import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { GlassBackdrop } from '../../../components/layout/GlassBackdrop.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { listExercises } from '../../../db/exercises.ts'
import type { Exercise } from '../../../db/types.ts'
import { t } from '../../../i18n/index.ts'
import { motionAllowed } from '../../../lib/motion.ts'
import { ExerciseFilterList } from './ExerciseFilterList.tsx'
import { exerciseSubtitle } from './exerciseForm.ts'

/** Closing: the removed chooser is shown once more, outside React, while it sinks away. */
function leave(dialog: HTMLElement, scrollTop: number): void {
  if (dialog.isConnected || !motionAllowed()) return
  dialog.inert = true
  dialog.classList.remove('dialog-in')
  document.body.append(dialog)
  dialog.scrollTop = scrollTop
  dialog.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(48px)' }], {
    duration: 200,
    easing: 'ease-in',
    fill: 'forwards',
  }).onfinish = () => dialog.remove()
}

/**
 * Full-screen exercise chooser shown above the current page, so the page underneath
 * keeps its scroll position and state. `returnTo` is where "New exercise" comes back to.
 */
export function ExercisePicker({
  title,
  returnTo,
  onPick,
  onClose,
}: {
  title: string
  returnTo: string
  onPick: (exercise: Exercise) => void
  onClose: () => void
}) {
  const exercises = useLiveQuery(() => listExercises())
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    return () => {
      if (!dialog) return
      const { scrollTop } = dialog
      // React removes the element right after this; before the next paint it is back, leaving.
      queueMicrotask(() => leave(dialog, scrollTop))
    }
  }, [])
  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
      className="dialog-in fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-bg"
    >
      <GlassBackdrop />
      <div className="mx-auto flex max-w-md flex-col gap-4 px-5 pt-[var(--page-top)] pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">{title}</h2>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
        </div>
        {exercises && (
          <ExerciseFilterList
            exercises={exercises}
            renderRow={(exercise) => (
              <button
                type="button"
                onClick={() => onPick(exercise)}
                className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2 text-left"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{exercise.name}</span>
                  <span className="block text-sm text-secondary">{exerciseSubtitle(exercise)}</span>
                </span>
                <span aria-hidden="true" className="text-xl text-accent-ink">
                  +
                </span>
              </button>
            )}
          />
        )}
        <Link
          to={`/training/exercises/new?returnTo=${encodeURIComponent(returnTo)}`}
          className="inline-flex min-h-11 items-center font-semibold text-accent-ink"
        >
          + {t('exercises.newTitle')}
        </Link>
      </div>
    </div>
  )
}

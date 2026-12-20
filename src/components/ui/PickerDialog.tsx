import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { t } from '../../i18n/index.ts'
import { motionAllowed } from '../../lib/motion.ts'
import { GlassBackdrop } from '../layout/GlassBackdrop.tsx'
import { Button } from './Button.tsx'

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
 * Full-screen chooser shown above the current page, so the page underneath keeps its
 * scroll position and state.
 */
export function PickerDialog({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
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
        {children}
      </div>
    </div>
  )
}

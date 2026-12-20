import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { ConfirmButton } from '../../components/ui/ConfirmButton.tsx'
import { setProfilePhoto } from '../../db/profile.ts'
import { t } from '../../i18n/index.ts'
import { compressAvatar } from '../../lib/image.ts'
import { useJpegUrl } from '../../lib/useObjectUrl.ts'

/** The profile photo in a circle, or the first letter of the name without one (PRD 13.29). */
export function Avatar({ name, photo, className }: { name: string; photo: ArrayBuffer | null; className: string }) {
  const url = useJpegUrl(photo)
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-accent font-bold text-accent-fg ${className}`}
    >
      {url ? (
        <img key={url.length} src={url} alt="" className="appear size-full object-cover" />
      ) : (
        <span aria-hidden="true">{[...name.trim()][0]?.toUpperCase() ?? '?'}</span>
      )}
    </span>
  )
}

/** Choosing or removing the photo is saved at once, apart from the form below it. */
export function ProfilePhotoField({ name, photo }: { name: string; photo: ArrayBuffer | null }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function run(load: () => Promise<ArrayBuffer | null>) {
    setBusy(true)
    setFailed(false)
    try {
      await setProfilePhoto(await load())
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) void run(() => compressAvatar(file))
  }

  return (
    <section className="flex items-center gap-4">
      <h2 className="sr-only">{t('photo.label')}</h2>
      <Avatar name={name} photo={photo} className="size-24 text-4xl" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <label
            className={`glass press flex min-h-11 cursor-pointer items-center rounded-control px-4 font-semibold focus-within:outline-2 ${
              busy ? 'opacity-60' : ''
            }`}
          >
            {busy ? t('photo.processing') : t('photo.choose')}
            <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={choose} />
          </label>
          {photo && (
            <ConfirmButton
              // A fresh button for another photo, not one that is already armed.
              key={photo.byteLength}
              label={t('photo.remove')}
              confirmLabel={t('photo.confirmRemove')}
              disabled={busy}
              onConfirm={() => void run(() => Promise.resolve(null))}
            />
          )}
        </div>
        <p className="text-xs text-secondary">{t('photo.note')}</p>
        {failed && (
          <p role="alert" className="text-sm text-fg">
            ⚠ {t('photo.failed')}
          </p>
        )}
      </div>
    </section>
  )
}

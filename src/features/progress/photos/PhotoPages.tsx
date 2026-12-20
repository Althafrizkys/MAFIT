import { useLiveQuery } from 'dexie-react-hooks'
import { useId, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { Page } from '../../../components/layout/Page.tsx'
import { Button } from '../../../components/ui/Button.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { ConfirmButton } from '../../../components/ui/ConfirmButton.tsx'
import { EmptyState } from '../../../components/ui/EmptyState.tsx'
import { Field, inputClass } from '../../../components/ui/Field.tsx'
import { Segmented } from '../../../components/ui/Segmented.tsx'
import { db } from '../../../db/db.ts'
import { addPhoto, deletePhoto, listPhotos, photosSize } from '../../../db/photos.ts'
import type { PhotoLabel, ProgressPhoto } from '../../../db/types.ts'
import { t } from '../../../i18n/index.ts'
import { isValidDateString, todayString } from '../../../lib/date.ts'
import { compressPhoto, formatBytes } from '../../../lib/image.ts'
import type { CompressedPhoto } from '../../../lib/image.ts'
import { formatSigned } from '../../../lib/number.ts'
import { formatLongDate } from '../../../lib/time.ts'
import { formatWeight } from '../../../lib/units.ts'
import { useUnits } from '../../../lib/unitsContext.ts'
import { useJpegUrl } from '../../../lib/useObjectUrl.ts'
import { PhotoThumb } from './PhotoThumb.tsx'

const LIST = '/progress/photos'
const primaryLinkClass =
  'flex min-h-11 flex-1 items-center justify-center rounded-control bg-accent px-4 font-semibold text-accent-fg'
const secondaryLinkClass =
  'flex min-h-11 flex-1 items-center justify-center rounded-control border border-border px-4 font-semibold'

type LabelChoice = PhotoLabel | 'none'
const labelOptions = (): { value: LabelChoice; label: string }[] => [
  { value: 'none', label: t('photos.label.none') },
  { value: 'front', label: t('photos.label.front') },
  { value: 'side', label: t('photos.label.side') },
  { value: 'back', label: t('photos.label.back') },
]

function photoCaption(photo: ProgressPhoto): string {
  return [formatLongDate(photo.date), photo.label ? t(`photos.label.${photo.label}`) : null].filter(Boolean).join(' · ')
}

function Alert({ text }: { text: string }) {
  return (
    <p role="alert" className="text-sm text-fg">
      ⚠ {text}
    </p>
  )
}

/** All photos by date, newest first (decision D). */
export function PhotoListPage() {
  const photos = useLiveQuery(listPhotos)
  if (photos === undefined) return null
  const dates = [...new Set(photos.map((p) => p.date))]

  return (
    <Page title={t('photos.title')} backTo="/progress">
      <div className="flex gap-2">
        <Link to={`${LIST}/add`} className={primaryLinkClass}>
          {t('photos.add')}
        </Link>
        {photos.length >= 2 && (
          <Link to={`${LIST}/compare`} className={secondaryLinkClass}>
            {t('photos.compare')}
          </Link>
        )}
      </div>
      {photos.length === 0 ? (
        <EmptyState title={t('photos.emptyTitle')} description={t('photos.emptyHint')} />
      ) : (
        <>
          {dates.map((date) => (
            <section key={date}>
              <h2 className="mb-2 text-sm font-semibold text-secondary">{formatLongDate(date)}</h2>
              <div className="grid grid-cols-3 gap-2">
                {photos
                  .filter((p) => p.date === date)
                  .map((photo) => (
                    <PhotoThumb key={photo.id} photo={photo} showDate={false} />
                  ))}
              </div>
            </section>
          ))}
          <p className="text-sm text-secondary">
            {t('photos.storage')}: {formatBytes(photosSize(photos))} · {photos.length} {t('photos.count')}
          </p>
        </>
      )}
    </Page>
  )
}

/** New photo: camera or library, a date (today or earlier) and an optional label (D, E, G). */
export function AddPhotoPage() {
  const navigate = useNavigate()
  const id = useId()
  const [today] = useState(todayString)
  const [date, setDate] = useState(today)
  const [label, setLabel] = useState<LabelChoice>('none')
  const [photo, setPhoto] = useState<CompressedPhoto | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const preview = useJpegUrl(photo?.image)

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      setPhoto(await compressPhoto(file))
    } catch {
      setError(t('photos.readFailed'))
    } finally {
      setBusy(false)
    }
  }

  async function save() {
    if (!photo || busy) return
    if (!isValidDateString(date) || date > today) {
      setError(t('weight.error.date'))
      return
    }
    setBusy(true)
    setError(null)
    try {
      await addPhoto({ date, label: label === 'none' ? null : label, ...photo })
      navigate(LIST, { replace: true })
    } catch {
      setError(t('photos.saveFailed'))
      setBusy(false)
    }
  }

  return (
    <Page title={t('photos.addTitle')} backTo={LIST}>
      <Field label={t('measurement.date')} htmlFor={`${id}-date`}>
        <input
          id={`${id}-date`}
          type="date"
          max={today}
          className={inputClass}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </Field>
      <Field label={t('photos.labelTitle')}>
        <Segmented
          label={t('photos.labelTitle')}
          options={labelOptions()}
          value={label}
          onChange={setLabel}
          columns={2}
        />
      </Field>
      <label
        className={`flex min-h-12 cursor-pointer items-center justify-center rounded-control border border-border font-semibold ${
          busy ? 'opacity-60' : ''
        }`}
      >
        {busy ? t('photos.processing') : photo ? t('photos.chooseOther') : t('photos.choose')}
        <input type="file" accept="image/*" className="hidden" disabled={busy} onChange={(e) => void choose(e)} />
      </label>
      {preview && photo && (
        <Card className="appear flex flex-col gap-2 p-2!">
          <img src={preview} alt={t('photos.preview')} className="max-h-96 w-full rounded-control object-contain" />
          <p className="px-2 pb-1 text-xs text-secondary">
            {photo.width} × {photo.height} · {formatBytes(photo.image.byteLength)}
          </p>
        </Card>
      )}
      {error && <Alert text={error} />}
      <Button disabled={!photo || busy} className="min-h-12 disabled:opacity-60" onClick={() => void save()}>
        {t('photos.save')}
      </Button>
    </Page>
  )
}

/** One photo full size, with the weight logged that day (decision D). */
export function PhotoViewPage() {
  const { photoId } = useParams()
  const navigate = useNavigate()
  const unit = useUnits().weight
  const [failed, setFailed] = useState(false)
  const data = useLiveQuery(async () => {
    const photo = photoId ? await db.progressPhotos.get(photoId) : undefined
    if (!photo) return null
    const weight = await db.bodyWeightLogs.where('date').equals(photo.date).first()
    return { photo, weightKg: weight?.weightKg ?? null }
  }, [photoId])
  const url = useJpegUrl(data?.photo.image)

  if (data === undefined) return null
  if (data === null) return <Navigate to={LIST} replace />
  const { photo, weightKg } = data

  return (
    <Page title={photoCaption(photo)} backTo={LIST}>
      {url && <img src={url} alt={photoCaption(photo)} className="w-full rounded-card object-contain" />}
      <p className="text-sm text-secondary">
        {t('profile.weight')}: {weightKg === null ? t('photos.noWeight') : formatWeight(weightKg, unit)}
      </p>
      {failed && <Alert text={t('photos.deleteFailed')} />}
      <ConfirmButton
        label={t('photos.delete')}
        confirmLabel={t('photos.confirmDelete')}
        note={t('history.deleteNote')}
        className="min-h-12"
        onConfirm={() => {
          deletePhoto(photo.id)
            .then(() => navigate(LIST, { replace: true }))
            .catch(() => setFailed(true))
        }}
      />
    </Page>
  )
}

/** Two photos side by side with their dates and weights (decision F). */
export function ComparePhotosPage() {
  const unit = useUnits().weight
  const id = useId()
  const data = useLiveQuery(async () => {
    const photos = await listPhotos()
    const dates = [...new Set(photos.map((p) => p.date))]
    const logs = await db.bodyWeightLogs.where('date').anyOf(dates).toArray()
    return { photos, weights: new Map(logs.map((l) => [l.date, l.weightKg])) }
  })
  const [leftId, setLeftId] = useState<string | null>(null)
  const [rightId, setRightId] = useState<string | null>(null)

  if (data === undefined) return null
  const { photos, weights } = data
  if (photos.length < 2) return <Navigate to={LIST} replace />

  // Default: the oldest photo on the left, the newest on the right.
  const left = photos.find((p) => p.id === leftId) ?? photos.at(-1)!
  const right = photos.find((p) => p.id === rightId) ?? photos[0]!
  const leftWeight = weights.get(left.date) ?? null
  const rightWeight = weights.get(right.date) ?? null

  const picker = (value: ProgressPhoto, onChange: (id: string) => void, which: string) => (
    <select
      id={`${id}-${which}`}
      aria-label={which === 'left' ? t('photos.before') : t('photos.after')}
      className={inputClass}
      value={value.id}
      onChange={(e) => onChange(e.target.value)}
    >
      {photos.map((p) => (
        <option key={p.id} value={p.id}>
          {photoCaption(p)}
        </option>
      ))}
    </select>
  )

  return (
    <Page title={t('photos.compare')} backTo={LIST}>
      <div className="grid grid-cols-2 gap-2">
        {picker(left, setLeftId, 'left')}
        {picker(right, setRightId, 'right')}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <ComparePhoto photo={left} weightKg={leftWeight} />
        <ComparePhoto photo={right} weightKg={rightWeight} />
      </div>
      {leftWeight !== null && rightWeight !== null && (
        <p className="text-sm">
          <span className="text-secondary">{t('progress.change')}: </span>
          <span className="font-semibold">{formatSigned(rightWeight - leftWeight, (v) => formatWeight(v, unit))}</span>
        </p>
      )}
    </Page>
  )
}

function ComparePhoto({ photo, weightKg }: { photo: ProgressPhoto; weightKg: number | null }) {
  const unit = useUnits().weight
  const url = useJpegUrl(photo.image)
  return (
    <figure className="flex min-w-0 flex-col gap-1">
      <span className="block aspect-[3/4] overflow-hidden rounded-control border border-border bg-bg">
        {url && <img src={url} alt={photoCaption(photo)} className="size-full object-cover" />}
      </span>
      <figcaption className="text-xs">
        <span className="block font-semibold">{photoCaption(photo)}</span>
        <span className="text-secondary">{weightKg === null ? t('photos.noWeight') : formatWeight(weightKg, unit)}</span>
      </figcaption>
    </figure>
  )
}

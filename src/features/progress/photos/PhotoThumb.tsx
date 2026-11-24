import { Link } from 'react-router'
import type { ProgressPhoto } from '../../../db/types.ts'
import { t } from '../../../i18n/index.ts'
import { formatShortDate } from '../../../lib/time.ts'
import { useJpegUrl } from '../../../lib/useObjectUrl.ts'

/** A square thumbnail that opens the photo; date and label are written under it. */
export function PhotoThumb({ photo, showDate = true }: { photo: ProgressPhoto; showDate?: boolean }) {
  const url = useJpegUrl(photo.thumbnail)
  const caption = [showDate ? formatShortDate(photo.date) : null, photo.label ? t(`photos.label.${photo.label}`) : null]
    .filter(Boolean)
    .join(' · ')
  return (
    <Link to={`/progress/photos/${photo.id}`} className="flex min-w-0 flex-col gap-1">
      <span className="block aspect-square overflow-hidden rounded-control border border-border bg-bg">
        {url && <img src={url} alt={caption || t('photos.photo')} className="size-full object-cover" />}
      </span>
      {caption && <span className="truncate text-xs text-secondary">{caption}</span>}
    </Link>
  )
}

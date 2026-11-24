import { Link } from 'react-router'
import { Card } from '../../../components/ui/Card.tsx'
import type { ProgressPhoto } from '../../../db/types.ts'
import { t } from '../../../i18n/index.ts'
import { PhotoThumb } from './PhotoThumb.tsx'

const primaryLinkClass =
  'flex min-h-11 items-center justify-center rounded-control bg-accent px-4 font-semibold text-accent-fg'
const secondaryLinkClass =
  'flex min-h-11 items-center justify-center rounded-control border border-border px-4 font-semibold'

/** The newest photos on the Progress tab (PRD 8.3; phase-5 decision D). */
export function PhotosSection({ photos }: { photos: ProgressPhoto[] }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('photos.title')}</h2>
      <Card className="flex flex-col gap-3">
        {photos.length === 0 ? (
          <p className="text-sm text-secondary">{t('photos.emptyHint')}</p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {photos.slice(0, 4).map((photo) => (
              <PhotoThumb key={photo.id} photo={photo} />
            ))}
          </div>
        )}
        <p className="text-xs text-secondary">{t('photos.privacy')}</p>
        <div className="flex flex-col gap-2">
          <Link to="/progress/photos/add" className={primaryLinkClass}>
            {t('photos.add')}
          </Link>
          {photos.length > 0 && (
            <Link to="/progress/photos" className={secondaryLinkClass}>
              {t('photos.all')}
            </Link>
          )}
        </div>
      </Card>
    </section>
  )
}

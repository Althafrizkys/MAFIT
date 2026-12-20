import { useEffect, useState } from 'react'
import { Button } from '../../../components/ui/Button.tsx'
import { Card } from '../../../components/ui/Card.tsx'
import { t } from '../../../i18n/index.ts'
import { saveFile } from '../../../lib/saveFile.ts'
import { drawPrCard } from './prCard.ts'
import type { PrCardData } from './prCard.ts'

type Picture = { file: File; url: string }

/**
 * Makes a picture of the workout's records and hands it to the share sheet (PRD 13.30).
 * Two steps, because the share sheet only opens straight from a tap: the file must exist.
 */
export function PrCardSection({ data, date }: { data: PrCardData; date: string }) {
  const [picture, setPicture] = useState<Picture | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => () => void (picture && URL.revokeObjectURL(picture.url)), [picture])

  async function make() {
    setFailed(false)
    try {
      const blob = await drawPrCard(data)
      const file = new File([blob], `mafit-pr-${date}.png`, { type: 'image/png' })
      setPicture({ file, url: URL.createObjectURL(file) })
    } catch {
      setFailed(true)
    }
  }

  const count = data.exercises.reduce((sum, exercise) => sum + exercise.records.length, 0)
  return (
    <Card className="flex flex-col gap-3">
      <div>
        <h2 className="font-bold">
          {t('prCard.title')}: {count}
        </h2>
        <p className="text-sm text-secondary">{t('prCard.note')}</p>
      </div>
      {picture ? (
        <>
          <img src={picture.url} alt={t('prCard.alt')} className="appear w-full rounded-control" />
          <Button className="min-h-12" onClick={() => saveFile(picture.file).catch(() => setFailed(true))}>
            {t('prCard.share')}
          </Button>
        </>
      ) : (
        <Button variant="secondary" onClick={() => void make()}>
          {t('prCard.make')}
        </Button>
      )}
      {failed && (
        <p role="alert" className="text-sm text-fg">
          ⚠ {t('prCard.failed')}
        </p>
      )}
    </Card>
  )
}

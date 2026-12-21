import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import type { ChangeEvent, ReactNode } from 'react'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { ConfirmButton } from '../../components/ui/ConfirmButton.tsx'
import { createBackup, deleteAllData, getLastExportAt, markExported, restoreBackup } from '../../db/backup.ts'
import { backupFileName, parseBackup, summarizeBackup } from '../../db/backupFormat.ts'
import type { Backup, BackupProblem, BackupSummary } from '../../db/backupFormat.ts'
import { t } from '../../i18n/index.ts'
import { formatInteger } from '../../lib/number.ts'
import { saveFile } from '../../lib/saveFile.ts'
import { formatDateTime } from '../../lib/time.ts'
import { account } from '../../lib/useAccount.ts'
import { restartApp } from './restartApp.ts'

type ExportState =
  | { step: 'idle' }
  | { step: 'preparing' }
  | { step: 'ready'; file: File; exportedAt: Date }
  | { step: 'done' }
  | { step: 'failed'; detail: string | null }

type ImportState =
  | { step: 'idle' }
  | { step: 'checking' }
  | { step: 'review'; backup: Backup; summary: BackupSummary }
  | { step: 'problem'; problem: BackupProblem }
  | { step: 'importing' }
  | { step: 'failed' }


export function Alert({ children }: { children: string }) {
  return (
    <p role="alert" className="text-sm text-fg">
      ⚠ {children}
    </p>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1">
      <dt className="text-secondary">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  )
}

export function DataSection({ beforeDelete }: { beforeDelete?: ReactNode } = {}) {
  const lastExportAt = useLiveQuery(getLastExportAt)
  const [exportState, setExportState] = useState<ExportState>({ step: 'idle' })
  const [importState, setImportState] = useState<ImportState>({ step: 'idle' })
  const [deleting, setDeleting] = useState(false)
  const [deleteFailed, setDeleteFailed] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)

  async function prepareExport() {
    setExportState({ step: 'preparing' })
    try {
      const exportedAt = new Date()
      const text = JSON.stringify(await createBackup(exportedAt))
      // A backup that could not be imported again is worse than none: check it first.
      const check = parseBackup(text)
      if (!check.ok) {
        const { problem } = check
        setExportState({ step: 'failed', detail: problem.kind === 'invalid' ? problem.detail : problem.kind })
        return
      }
      const file = new File([text], backupFileName(exportedAt), { type: 'application/json' })
      setExportState({ step: 'ready', file, exportedAt })
    } catch {
      setExportState({ step: 'failed', detail: null })
    }
  }

  // Called straight from the tap (no await first), so iOS still opens the share sheet.
  function save(file: File, exportedAt: Date) {
    saveFile(file)
      .then(async (result) => {
        if (result === 'cancelled') return
        await markExported(exportedAt)
        setExportState({ step: 'done' })
      })
      .catch(() => setExportState({ step: 'failed', detail: null }))
  }

  async function checkFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = '' // so choosing the same file again still triggers a change
    if (!file) return
    setImportState({ step: 'checking' })
    try {
      const result = parseBackup(await file.text())
      setImportState(
        result.ok
          ? { step: 'review', backup: result.backup, summary: summarizeBackup(result.backup) }
          : { step: 'problem', problem: result.problem },
      )
    } catch {
      setImportState({ step: 'problem', problem: { kind: 'notJson' } })
    }
  }

  async function replaceData(backup: Backup) {
    setImportState({ step: 'importing' })
    try {
      await restoreBackup(backup)
      restartApp()
    } catch {
      setImportState({ step: 'failed' })
    }
  }

  async function deleteEverything() {
    setDeleting(true)
    setDeleteFailed(false)
    try {
      await deleteAllData()
      await account.reset()
      restartApp()
    } catch {
      setDeleteFailed(true)
      setDeleting(false)
    }
  }

  const busy = exportState.step === 'preparing' || importState.step === 'importing' || deleting

  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('data.title')}</h2>
      <div className="flex flex-col gap-3">
        <Card className="flex flex-col gap-3">
          <p className="text-sm text-secondary">{t('data.note')}</p>
          <p className="text-sm">
            <span className="text-secondary">{t('data.lastBackup')}: </span>
            <span className="font-semibold">
              {lastExportAt ? formatDateTime(lastExportAt) : lastExportAt === null ? t('data.never') : ''}
            </span>
          </p>

          {exportState.step === 'ready' ? (
            <div className="flex flex-col gap-2">
              <p className="text-sm">
                <span className="font-semibold">{t('data.ready')}:</span> {exportState.file.name}
              </p>
              <Button onClick={() => save(exportState.file, exportState.exportedAt)}>{t('data.save')}</Button>
              <p className="text-sm text-secondary">{t('data.saveHint')}</p>
              <Button variant="secondary" onClick={() => setExportState({ step: 'idle' })}>
                {t('common.cancel')}
              </Button>
            </div>
          ) : (
            <Button disabled={busy} className="disabled:opacity-60" onClick={() => void prepareExport()}>
              {exportState.step === 'preparing' ? t('data.preparing') : t('data.export')}
            </Button>
          )}
          {exportState.step === 'done' && (
            <p role="status" className="text-sm text-secondary">
              ✓ {t('data.exportDone')}
            </p>
          )}
          {exportState.step === 'failed' && (
            <>
              <Alert>{t('data.exportFailed')}</Alert>
              {exportState.detail && <p className="text-sm break-all text-secondary">{exportState.detail}</p>}
            </>
          )}
        </Card>

        <Card className="flex flex-col gap-3">
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => void checkFile(event)}
          />

          {importState.step === 'review' || importState.step === 'importing' ? (
            importState.step === 'review' ? (
              <ImportReview
                summary={importState.summary}
                onConfirm={() => void replaceData(importState.backup)}
                onCancel={() => setImportState({ step: 'idle' })}
              />
            ) : (
              <p role="status" className="text-sm text-secondary">
                {t('data.importing')}
              </p>
            )
          ) : (
            <Button
              variant="secondary"
              disabled={busy || importState.step === 'checking'}
              className="disabled:opacity-60"
              onClick={() => fileInput.current?.click()}
            >
              {importState.step === 'checking' ? t('data.checking') : t('data.import')}
            </Button>
          )}
          {importState.step === 'problem' && (
            <>
              <Alert>{t(`data.problem.${importState.problem.kind}`)}</Alert>
              {importState.problem.kind === 'invalid' && (
                <p className="text-sm break-all text-secondary">{importState.problem.detail}</p>
              )}
            </>
          )}
          {importState.step === 'failed' && <Alert>{t('data.importFailed')}</Alert>}
        </Card>

        {beforeDelete}

        <Card className="flex flex-col gap-3">
          <p className="text-sm text-secondary">{t('data.deleteNote')}</p>
          <ConfirmButton
            label={t('data.deleteAll')}
            confirmLabel={t('data.deleteConfirm')}
            note={t('data.deleteWarning')}
            disabled={busy}
            onConfirm={() => void deleteEverything()}
          />
          {deleteFailed && <Alert>{t('data.deleteFailed')}</Alert>}
        </Card>
      </div>
    </section>
  )
}

export function ImportReview({
  summary,
  onConfirm,
  onCancel,
  keepsPhotos = false,
}: {
  summary: BackupSummary
  onConfirm: () => void
  onCancel: () => void
  /** An online backup: it has no progress photos, and the ones on the device stay. */
  keepsPhotos?: boolean
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="font-semibold">
        {t('data.backupFrom')} {formatDateTime(summary.exportedAt)}
      </p>
      <dl className="text-sm">
        <Row label={t('data.workouts')} value={formatInteger(summary.workouts)} />
        <Row label={t('data.foodEntries')} value={formatInteger(summary.foodEntries)} />
        <Row label={t('data.weightLogs')} value={formatInteger(summary.weightLogs)} />
        {!keepsPhotos && <Row label={t('data.photos')} value={formatInteger(summary.photos)} />}
      </dl>
      <p className="text-sm text-secondary">{t('data.replaceNote')}</p>
      {keepsPhotos && <p className="text-sm text-secondary">{t('onlineBackup.photosKept')}</p>}
      <ConfirmButton label={t('data.replace')} confirmLabel={t('data.replaceConfirm')} onConfirm={onConfirm} />
      <Button variant="secondary" onClick={onCancel}>
        {t('common.cancel')}
      </Button>
    </div>
  )
}

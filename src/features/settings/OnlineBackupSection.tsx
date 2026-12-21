import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { Segmented } from '../../components/ui/Segmented.tsx'
import { restoreBackup } from '../../db/backup.ts'
import { summarizeBackup } from '../../db/backupFormat.ts'
import type { Backup, BackupSummary } from '../../db/backupFormat.ts'
import { t } from '../../i18n/index.ts'
import { getLastOnlineBackupAt, isOnlineBackupOn, setOnlineBackupOn } from '../../db/settings.ts'
import { downloadOnlineBackup, listOnlineBackups, uploadOnlineBackup } from '../../lib/onlineBackup.ts'
import type { OnlineBackupFile } from '../../lib/onlineBackup.ts'
import { formatDateTime } from '../../lib/time.ts'
import { useAccount } from '../../lib/useAccount.ts'
import { Alert, ImportReview } from './DataSection.tsx'
import { restartApp } from './restartApp.ts'
import { SETTINGS } from './paths.ts'

type Upload = 'idle' | 'uploading' | 'done' | 'failed'
type Restore =
  | { step: 'idle' }
  | { step: 'loading' }
  | { step: 'list'; files: OnlineBackupFile[] }
  | { step: 'review'; backup: Backup; summary: BackupSummary }
  | { step: 'restoring' }
  | { step: 'failed'; message: 'onlineBackup.listFailed' | 'onlineBackup.downloadFailed' | 'data.importFailed' }

/** Settings › Backup online (PRD 13.35): the backup file, kept on the server for this account. */
export function OnlineBackupSection() {
  const { session } = useAccount()
  const data = useLiveQuery(async () => ({ on: await isOnlineBackupOn(), lastAt: await getLastOnlineBackupAt() }))
  const [upload, setUpload] = useState<Upload>('idle')
  const [restore, setRestore] = useState<Restore>({ step: 'idle' })

  if (session !== 'signedIn') {
    return (
      <Wrapper>
        <Card className="flex flex-col gap-3">
          <p className="text-sm text-secondary">{t('onlineBackup.signInNote')}</p>
          <Link
            to={`${SETTINGS}/account`}
            className="glass flex min-h-11 items-center justify-center rounded-control px-4 font-semibold text-fg"
          >
            {t('account.signInOrRegister')}
          </Link>
        </Card>
      </Wrapper>
    )
  }
  if (data === undefined) return null

  async function backUpNow() {
    setUpload('uploading')
    try {
      await uploadOnlineBackup()
      setUpload('done')
    } catch {
      setUpload('failed')
    }
  }

  async function turn(on: boolean) {
    await setOnlineBackupOn(on)
    // Turning it on backs up at once, so there is something online right away.
    if (on) await backUpNow()
  }

  async function showList() {
    setRestore({ step: 'loading' })
    try {
      setRestore({ step: 'list', files: await listOnlineBackups() })
    } catch {
      setRestore({ step: 'failed', message: 'onlineBackup.listFailed' })
    }
  }

  async function choose(file: OnlineBackupFile) {
    setRestore({ step: 'loading' })
    try {
      const result = await downloadOnlineBackup(file.name)
      if (!result.ok) {
        setRestore({ step: 'failed', message: 'onlineBackup.downloadFailed' })
        return
      }
      setRestore({ step: 'review', backup: result.backup, summary: summarizeBackup(result.backup) })
    } catch {
      setRestore({ step: 'failed', message: 'onlineBackup.downloadFailed' })
    }
  }

  async function replaceData(backup: Backup) {
    setRestore({ step: 'restoring' })
    try {
      await restoreBackup(backup, { keepProgressPhotos: true })
      restartApp()
    } catch {
      setRestore({ step: 'failed', message: 'data.importFailed' })
    }
  }

  const busy = upload === 'uploading' || restore.step === 'loading' || restore.step === 'restoring'

  return (
    <Wrapper>
      <Card className="flex flex-col gap-3">
        <Segmented
          label={t('onlineBackup.title')}
          options={[
            { value: 'on', label: t('settings.on') },
            { value: 'off', label: t('settings.off') },
          ]}
          value={data.on ? 'on' : 'off'}
          onChange={(value) => void turn(value === 'on')}
        />
        <p className="text-sm text-secondary">{t('onlineBackup.note')}</p>
        <p className="text-sm">
          <span className="text-secondary">{t('onlineBackup.last')}: </span>
          <span className="font-semibold">{data.lastAt ? formatDateTime(data.lastAt) : t('data.never')}</span>
        </p>
        {data.on && (
          <Button disabled={busy} className="disabled:opacity-60" onClick={() => void backUpNow()}>
            {upload === 'uploading' ? t('onlineBackup.uploading') : t('onlineBackup.backUpNow')}
          </Button>
        )}
        {upload === 'done' && (
          <p role="status" className="text-sm text-secondary">
            ✓ {t('onlineBackup.done')}
          </p>
        )}
        {upload === 'failed' && <Alert>{t('onlineBackup.failed')}</Alert>}
      </Card>

      <Card className="flex flex-col gap-3">
        {restore.step === 'review' ? (
          <ImportReview
            summary={restore.summary}
            keepsPhotos
            onConfirm={() => void replaceData(restore.backup)}
            onCancel={() => setRestore({ step: 'idle' })}
          />
        ) : restore.step === 'list' ? (
          <div className="flex flex-col gap-2">
            <p className="font-semibold">{t('onlineBackup.choose')}</p>
            {restore.files.length === 0 ? (
              <p className="text-sm text-secondary">{t('onlineBackup.none')}</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {restore.files.map((file) => (
                  <li key={file.name}>
                    <Button variant="secondary" className="w-full" onClick={() => void choose(file)}>
                      {Number.isFinite(file.createdAt) ? formatDateTime(file.createdAt) : file.name}
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <Button variant="secondary" onClick={() => setRestore({ step: 'idle' })}>
              {t('common.cancel')}
            </Button>
          </div>
        ) : (
          <Button variant="secondary" disabled={busy} className="disabled:opacity-60" onClick={() => void showList()}>
            {restore.step === 'loading'
              ? t('onlineBackup.loading')
              : restore.step === 'restoring'
                ? t('data.importing')
                : t('onlineBackup.restore')}
          </Button>
        )}
        {restore.step === 'failed' && <Alert>{t(restore.message)}</Alert>}
      </Card>
    </Wrapper>
  )
}

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-secondary">{t('onlineBackup.title')}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  )
}

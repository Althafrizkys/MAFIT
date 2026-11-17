import { useCallback, useEffect, useRef, useState } from 'react'

// TEMPORARY technical spike (Phase 0, Step 0.3). Delete after results are recorded.

const DB_NAME = 'mafit-spike'
const STORE = 'kv'
const TIMER_MS = 60_000

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function dbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const req = db.transaction(STORE).objectStore(STORE).get(key)
    req.onsuccess = () => {
      db.close()
      resolve(req.result as T | undefined)
    }
    req.onerror = () => reject(req.error)
  })
}

async function dbSet(key: string, value: unknown): Promise<void> {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put(value, key)
    tx.oncomplete = () => {
      db.close()
      resolve()
    }
    tx.onerror = () => reject(tx.error)
  })
}

const clock = () => new Date().toLocaleTimeString('en-GB')

export default function Spike() {
  const [count, setCount] = useState(0)
  const [firstSavedAt, setFirstSavedAt] = useState<string | null>(null)
  const [log, setLog] = useState<string[]>([])
  const [endAt, setEndAt] = useState<number | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [persisted, setPersisted] = useState<string>('unknown')
  const [quota, setQuota] = useState<string>('unknown')
  const audioRef = useRef<AudioContext | null>(null)
  const finishedFor = useRef<number | null>(null)
  const logRef = useRef<string[]>([])

  const addLog = useCallback((msg: string) => {
    logRef.current = [`${clock()}  ${msg}`, ...logRef.current].slice(0, 60)
    setLog(logRef.current)
    void dbSet('log', logRef.current)
  }, [])

  // Load persisted state on mount.
  useEffect(() => {
    void (async () => {
      setCount((await dbGet<number>('count')) ?? 0)
      setFirstSavedAt((await dbGet<string>('firstSavedAt')) ?? null)
      logRef.current = (await dbGet<string[]>('log')) ?? []
      setLog(logRef.current)
      setEndAt((await dbGet<number>('timerEndAt')) ?? null)
      finishedFor.current = (await dbGet<number>('finishedFor')) ?? null
      if (navigator.storage?.persisted) {
        setPersisted(String(await navigator.storage.persisted()))
      }
      if (navigator.storage?.estimate) {
        const e = await navigator.storage.estimate()
        setQuota(`${Math.round((e.usage ?? 0) / 1024)} KB used of ${Math.round((e.quota ?? 0) / 1048576)} MB`)
      }
      addLog('page loaded')
    })()
  }, [addLog])

  // Log lock/unlock (page hidden/visible).
  useEffect(() => {
    const onVis = () => addLog(`visibility: ${document.visibilityState}`)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [addLog])

  // Clock-based tick.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [])

  // Detect timer completion; report how late we noticed it.
  useEffect(() => {
    if (endAt === null || now < endAt || finishedFor.current === endAt) return
    finishedFor.current = endAt
    void dbSet('finishedFor', endAt)
    addLog(`timer done; noticed ${Math.round((now - endAt) / 1000)}s after its end time`)
    try {
      const ctx = audioRef.current
      if (ctx) {
        const osc = ctx.createOscillator()
        osc.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + 0.4)
      }
      navigator.vibrate?.(300)
    } catch {
      addLog('beep/vibrate failed')
    }
  }, [now, endAt, addLog])

  const save = async () => {
    const next = count + 1
    setCount(next)
    await dbSet('count', next)
    if (!firstSavedAt) {
      const t = new Date().toLocaleString('en-GB')
      setFirstSavedAt(t)
      await dbSet('firstSavedAt', t)
    }
  }

  const requestPersist = async () => {
    if (!navigator.storage?.persist) return addLog('storage.persist() not available')
    const ok = await navigator.storage.persist()
    setPersisted(String(ok))
    addLog(`persist() returned ${ok}`)
  }

  const startTimer = async () => {
    // Audio must be unlocked by a user gesture on iOS.
    audioRef.current ??= new AudioContext()
    await audioRef.current.resume()
    const end = Date.now() + TIMER_MS
    setEndAt(end)
    await dbSet('timerEndAt', end)
    addLog('timer started (60s)')
  }

  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  const remaining = endAt === null ? null : Math.max(0, Math.ceil((endAt - now) / 1000))

  return (
    <main style={{ padding: '1.25rem', maxWidth: 480, margin: '0 auto', lineHeight: 1.5 }}>
      <h1 style={{ color: 'var(--accent)' }}>Spike</h1>
      <h2>Environment</h2>
      <ul>
        <li>Home Screen (standalone) mode: <b>{String(standalone)}</b></li>
        <li>Service worker controlling page: <b>{String(!!navigator.serviceWorker?.controller)}</b></li>
        <li>Online: <b>{String(navigator.onLine)}</b></li>
        <li>Persistent storage granted: <b>{persisted}</b></li>
        <li>Storage: <b>{quota}</b></li>
      </ul>
      <button onClick={requestPersist}>Request persistent storage</button>

      <h2>IndexedDB persistence</h2>
      <p>Saved count: <b>{count}</b> (first save: {firstSavedAt ?? 'never'})</p>
      <button onClick={save}>Save +1</button>

      <h2>Timer (60s, clock-based)</h2>
      <p>Remaining: <b>{remaining === null ? '—' : `${remaining}s`}</b></p>
      <button onClick={startTimer}>Start 60s timer</button>

      <h2>Event log</h2>
      <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12, color: 'var(--muted)' }}>{log.join('\n')}</pre>
      <p><a href="/" style={{ color: 'var(--accent)' }}>← back</a></p>
    </main>
  )
}

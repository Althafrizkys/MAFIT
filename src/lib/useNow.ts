import { useEffect, useState } from 'react'
import { currentTime } from './time.ts'

/** The current time in ms, refreshed every `intervalMs` and when the app becomes visible again. */
export function useNow(intervalMs: number): number {
  const [now, setNow] = useState(currentTime)
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = window.setInterval(tick, intervalMs)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [intervalMs])
  return now
}

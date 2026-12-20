import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Card } from '../../components/ui/Card.tsx'
import { viewportLog } from '../../lib/viewportLog.ts'

// TEMPORARY, see src/lib/viewportLog.ts. English only: it is for reading a screenshot.

const HEIGHTS = ['100%', '100vh', '100svh', '100lvh', '100dvh', '-webkit-fill-available']

/** Height in px that the browser gives a fixed box with this CSS. */
function measure(css: string): number {
  const probe = document.createElement('div')
  probe.style.cssText = `position:fixed;top:0;left:0;width:0;visibility:hidden;${css}`
  document.body.appendChild(probe)
  const { height } = probe.getBoundingClientRect()
  probe.remove()
  return Math.round(height)
}

function read(): string {
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  const ios = /OS ([\d_]+)/.exec(navigator.userAgent)?.[1] ?? '?'
  return [
    `screen ${screen.width}x${screen.height}, app ${innerWidth}x${innerHeight}`,
    `standalone ${standalone}, OS ${ios}, html ${document.documentElement.clientHeight}`,
    `inset-0 ${measure('bottom:0')}, safe top ${measure('height:env(safe-area-inset-top)')}, safe bottom ${measure('height:env(safe-area-inset-bottom)')}`,
    ...HEIGHTS.map((value) => `${value} = ${measure(`height:${value}`)}`),
    'time: app / visible / offset / scroll',
    ...viewportLog(),
  ].join('\n')
}

export function ViewportCheck() {
  const [text, setText] = useState(read)
  useEffect(() => {
    const id = window.setInterval(() => setText(read()), 500)
    return () => window.clearInterval(id)
  }, [])

  return (
    <Card>
      <p className="mb-2 font-semibold">Screen check (temporary)</p>
      <pre className="text-xs whitespace-pre-wrap text-secondary">{text}</pre>
      {/* Drawn just below what iOS calls the bottom of the app: visible only if iOS paints there. */}
      {createPortal(
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 z-50 bg-accent text-center text-xs font-bold text-accent-fg"
          style={{ top: 'calc(100% + 12px)' }}
        >
          BELOW THE APP
        </div>,
        document.body,
      )}
    </Card>
  )
}

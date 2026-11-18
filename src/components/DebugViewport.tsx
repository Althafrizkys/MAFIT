import { useEffect, useState } from 'react'

// TEMPORARY diagnostic for the iOS viewport gap. Delete once the gap is solved.
export function DebugViewport() {
  const [text, setText] = useState('')

  useEffect(() => {
    function read() {
      const probe = document.createElement('div')
      probe.style.cssText =
        'position:fixed;left:0;bottom:0;height:0;padding-bottom:env(safe-area-inset-bottom);visibility:hidden'
      document.body.appendChild(probe)
      const safeBottom = parseFloat(getComputedStyle(probe).paddingBottom)
      document.body.removeChild(probe)
      const standalone =
        (navigator as Navigator & { standalone?: boolean }).standalone === true
      setText(
        [
          `build: viewport-fix-1`,
          `inner ${window.innerWidth}x${window.innerHeight}`,
          `screen ${window.screen.width}x${window.screen.height}`,
          `visualViewport ${Math.round(window.visualViewport?.height ?? -1)}`,
          `clientHeight ${document.documentElement.clientHeight}`,
          `--app-height ${document.documentElement.style.getPropertyValue('--app-height')}`,
          `safe-bottom ${safeBottom}`,
          `standalone ${standalone}`,
        ].join('\n'),
      )
    }
    read()
    const id = window.setInterval(read, 1000)
    return () => window.clearInterval(id)
  }, [])

  return <pre className="whitespace-pre-wrap text-xs text-secondary">{text}</pre>
}

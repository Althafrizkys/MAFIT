import { Suspense, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router'
import { WorkoutBackground } from '../../features/training/session/WorkoutBackground.tsx'
import { GlassBackdrop } from './GlassBackdrop.tsx'
import { pageMotion, screenPath } from './pageMotion.ts'
import type { PageMotion } from './pageMotion.ts'
import { ScreenErrorBoundary } from './ScreenErrorBoundary.tsx'
import { TabBar } from './TabBar.tsx'

export function AppLayout() {
  // A new screen starts at the top (the scrolling area is shared by all screens).
  const scrollRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const { pathname } = location
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
  }, [pathname])

  // Which way the next screen comes in. Set while rendering, so it is already there when
  // the screen shows up (Page.tsx starts the animation).
  const historyMove = useNavigationType() === 'POP'
  const screen = screenPath(location)
  const [shown, setShown] = useState<{ screen: string; motion: PageMotion }>({ screen, motion: 'fade' })
  if (shown.screen !== screen) setShown({ screen, motion: pageMotion(shown.screen, screen, historyMove) })

  // The tab bar floats over the scrolling area (docs/glass-ui-design.md, 4.4), so the
  // area scrolls under it and ends with room to see its last content above it. The room
  // is padding on an inner box, not on the scroller: browsers differ on whether scroller
  // padding moves sticky elements such as the rest timer.
  return (
    <div className="fixed inset-0 bg-bg">
      <GlassBackdrop />
      {/* No sideways scrolling: screens slide in from the side. */}
      <div
        ref={scrollRef}
        data-motion={shown.motion}
        className="h-full overflow-x-hidden overflow-y-auto overscroll-contain"
      >
        <div className="pb-[var(--tabbar-clearance)]">
          {/* Screens load on first visit (src/app/lazyPage.ts); the tab bar stays meanwhile. */}
          <ScreenErrorBoundary resetKey={pathname}>
            <Suspense fallback={null}>
              <Outlet />
            </Suspense>
          </ScreenErrorBoundary>
        </div>
      </div>
      <TabBar />
      <WorkoutBackground />
    </div>
  )
}

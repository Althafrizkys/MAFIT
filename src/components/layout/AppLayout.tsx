import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { WorkoutBackground } from '../../features/training/session/WorkoutBackground.tsx'
import { GlassBackdrop } from './GlassBackdrop.tsx'
import { ScreenErrorBoundary } from './ScreenErrorBoundary.tsx'
import { TabBar } from './TabBar.tsx'

export function AppLayout() {
  // A new screen starts at the top (the scrolling area is shared by all screens).
  const scrollRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
  }, [pathname])

  // The tab bar floats over the scrolling area (docs/glass-ui-design.md, 4.4), so the
  // area scrolls under it and ends with room to see its last content above it. The room
  // is padding on an inner box, not on the scroller: browsers differ on whether scroller
  // padding moves sticky elements such as the rest timer.
  return (
    <div className="fixed inset-0 bg-bg">
      <GlassBackdrop />
      <div ref={scrollRef} className="h-full overflow-y-auto overscroll-contain">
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

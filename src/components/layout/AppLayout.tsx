import { Suspense, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import { WorkoutBackground } from '../../features/training/session/WorkoutBackground.tsx'
import { ScreenErrorBoundary } from './ScreenErrorBoundary.tsx'
import { TabBar } from './TabBar.tsx'

export function AppLayout() {
  // iOS Home Screen bug: on launch the viewport can be one status-bar height shorter
  // than the screen, leaving a strip below the tab bar. Painting the page behind the
  // app in the tab bar colour makes that strip read as part of the tab bar.
  useEffect(() => {
    document.documentElement.classList.add('has-tabbar')
    return () => document.documentElement.classList.remove('has-tabbar')
  }, [])

  // A new screen starts at the top (the scrolling area is shared by all screens).
  const scrollRef = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="fixed inset-0 flex flex-col bg-bg">
      <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain pb-6">
        {/* Screens load on first visit (src/app/lazyPage.ts); the tab bar stays meanwhile. */}
        <ScreenErrorBoundary resetKey={pathname}>
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </ScreenErrorBoundary>
      </div>
      <TabBar />
      <WorkoutBackground />
    </div>
  )
}

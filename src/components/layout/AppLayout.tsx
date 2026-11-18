import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { TabBar } from './TabBar.tsx'

export function AppLayout() {
  // iOS Home Screen bug: on launch the viewport can be one status-bar height shorter
  // than the screen, leaving a strip below the tab bar. Painting the page behind the
  // app in the tab bar colour makes that strip read as part of the tab bar.
  useEffect(() => {
    document.documentElement.classList.add('has-tabbar')
    return () => document.documentElement.classList.remove('has-tabbar')
  }, [])

  return (
    <div className="fixed inset-0 flex flex-col bg-bg">
      <div className="flex-1 overflow-y-auto overscroll-contain pb-6">
        <Outlet />
      </div>
      <TabBar />
    </div>
  )
}

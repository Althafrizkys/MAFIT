import { Outlet } from 'react-router'
import { TabBar } from './TabBar.tsx'

export function AppLayout() {
  return (
    <div
      className="fixed inset-x-0 top-0 flex flex-col"
      style={{ height: 'var(--app-height, 100%)' }}
    >
      <div className="flex-1 overflow-y-auto overscroll-contain pb-6">
        <Outlet />
      </div>
      <TabBar />
    </div>
  )
}

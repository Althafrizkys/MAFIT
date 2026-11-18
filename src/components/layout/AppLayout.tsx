import { Outlet } from 'react-router'
import { TabBar } from './TabBar.tsx'

export function AppLayout() {
  return (
    <div className="fixed inset-0 flex flex-col">
      <div className="flex-1 overflow-y-auto overscroll-contain pb-6">
        <Outlet />
      </div>
      <TabBar />
    </div>
  )
}

import { Outlet } from 'react-router'
import { TabBar } from './TabBar.tsx'

export function AppLayout() {
  return (
    <>
      <div className="min-h-dvh pb-[calc(env(safe-area-inset-bottom)+5rem)]">
        <Outlet />
      </div>
      <TabBar />
    </>
  )
}

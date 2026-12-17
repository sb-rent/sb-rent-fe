import { Outlet } from 'react-router-dom'
import { TopMenu } from './TopMenu'

export function AppLayout() {
  return (
    <div className="app-layout">
      <TopMenu />
      <Outlet />
    </div>
  )
}

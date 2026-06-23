import { Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { useAgentEngine } from '@/hooks/useAgentEngine'

export default function Layout() {
  const { initialize } = useAgentEngine()

  useEffect(() => {
    initialize()
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <div className="noise-overlay" />
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

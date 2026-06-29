import { Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { useAgentEngine } from '@/hooks/useAgentEngine'
import { useRealtimePrices } from '@/hooks/useRealtimePrices'
import { useAppStore } from '@/stores/appStore'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

export default function Layout() {
  const { initialize } = useAgentEngine()
  const { theme } = useAppStore()

  // Real-time price polling (every 5s, independent of agent)
  useRealtimePrices()

  useEffect(() => {
    initialize()
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('light', theme === 'light')
    root.classList.toggle('dark', theme === 'dark')
  }, [theme])

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-background)' }}>
      <div className="noise-overlay" />
      <Sidebar />
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        <Topbar />
        <main style={{ flex: 1, overflowY: 'auto' }} className="no-scrollbar">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}

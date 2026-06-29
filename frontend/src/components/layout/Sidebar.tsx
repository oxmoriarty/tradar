import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Bot, BarChart3, Briefcase, Brain,
  Settings, ChevronLeft, ChevronRight, TrendingUp, TrendingDown,
  MessageSquare,
} from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { useTradingStore } from '@/stores/tradingStore'
import TradarLogo from '@/components/ui/TradarLogo'

const NAV_ITEMS = [
  { path: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/agent',        icon: Bot,              label: 'Agent' },
  { path: '/copilot',      icon: MessageSquare,    label: 'Copilot', ai: true },
  { path: '/markets',      icon: BarChart3,        label: 'Markets' },
  { path: '/positions',    icon: Briefcase,        label: 'Positions' },
  { path: '/intelligence', icon: Brain,            label: 'Intelligence' },
  { path: '/settings',     icon: Settings,         label: 'Settings' },
]

export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, agentStatus, paperTrading, autonomousMode, setAutonomousMode } = useAppStore()
  const { portfolio, cycleCount } = useTradingStore()
  const location = useLocation()
  const isRunning = agentStatus === 'running'

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarCollapsed ? 64 : 224 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      style={{ position: 'relative', display: 'flex', flexDirection: 'column', height: '100vh', flexShrink: 0, background: 'var(--color-surface)', borderRight: '1px solid var(--color-border)', overflow: 'hidden' }}
    >
      {/* Logo — large, visible, no text */}
      <div style={{
        height: 68, borderBottom: '1px solid var(--color-border)', flexShrink: 0,
        display: 'flex', alignItems: 'center',
        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
        padding: sidebarCollapsed ? 0 : '0 18px',
      }}>
        <TradarLogo size={sidebarCollapsed ? 36 : 48} />
      </div>

      {/* Agent status */}
      <div style={{ padding: '10px 10px', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7, borderRadius: 8, padding: '7px 10px',
          background: isRunning ? 'rgba(16,216,160,0.06)' : 'var(--color-surface-2)',
          border: `1px solid ${isRunning ? 'rgba(16,216,160,0.2)' : 'var(--color-border)'}`,
          justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
          transition: 'all 0.2s',
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
            background: isRunning ? '#10D8A0' : agentStatus === 'paused' ? '#F5A623' : autonomousMode === false ? '#7C6EFF' : 'var(--color-text-muted)',
            animation: isRunning ? 'pulse 2s ease-in-out infinite' : 'none',
          }} />
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }} transition={{ duration: 0.15 }} style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap', color: isRunning ? '#10D8A0' : autonomousMode === false ? '#7C6EFF' : 'var(--color-text-muted)' }}>
                  {isRunning ? 'Agent Running' : agentStatus === 'paused' ? 'Agent Paused' : autonomousMode === false ? 'Copilot Mode' : 'Agent Idle'}
                </div>
                {isRunning && <div style={{ fontSize: 10, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>Cycle #{cycleCount}</div>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }} className="no-scrollbar">
        {NAV_ITEMS.map(({ path, icon: Icon, label, ai }) => {
          const isActive = location.pathname === path
          return (
            <NavLink
              key={path}
              to={path}
              title={sidebarCollapsed ? label : undefined}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px',
                borderRadius: 8, fontSize: 13, fontWeight: 500, letterSpacing: '-0.01em',
                color: isActive ? '#7C6EFF' : 'var(--color-text-secondary)',
                background: isActive ? 'rgba(124,110,255,0.08)' : 'transparent',
                border: `1px solid ${isActive ? 'rgba(124,110,255,0.14)' : 'transparent'}`,
                textDecoration: 'none', transition: 'all 0.12s ease',
                justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
              }}
              onMouseEnter={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = 'var(--color-surface-2)'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text-primary)' } }}
              onMouseLeave={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text-secondary)' } }}
            >
              <Icon size={16} style={{ flexShrink: 0 }} />
              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }} transition={{ duration: 0.13 }} style={{ whiteSpace: 'nowrap', flex: 1 }}>
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
              {ai && !sidebarCollapsed && (
                <span style={{ fontSize: 8.5, fontWeight: 700, padding: '1px 5px', borderRadius: 4, background: 'rgba(124,110,255,0.15)', color: '#7C6EFF', border: '1px solid rgba(124,110,255,0.2)' }}>AI</span>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Autonomous mode toggle */}
      <AnimatePresence>
        {!sidebarCollapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ padding: '10px 10px', borderTop: '1px solid var(--color-border)' }}>
            <div style={{ borderRadius: 10, padding: '10px 12px', background: autonomousMode ? 'rgba(16,216,160,0.05)' : 'rgba(124,110,255,0.05)', border: `1px solid ${autonomousMode ? 'rgba(16,216,160,0.15)' : 'rgba(124,110,255,0.15)'}` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
                  {autonomousMode ? 'Autonomous' : 'Copilot'}
                </span>
                <button
                  onClick={() => setAutonomousMode(!autonomousMode)}
                  style={{ width: 32, height: 18, borderRadius: 9, border: 'none', cursor: 'pointer', background: autonomousMode ? '#10D8A0' : '#7C6EFF', position: 'relative', transition: 'background 0.2s' }}
                >
                  <span style={{ position: 'absolute', top: 2, width: 14, height: 14, borderRadius: '50%', background: '#fff', left: autonomousMode ? 16 : 2, transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
                </button>
              </div>
              <div style={{ fontSize: 10, color: 'var(--color-text-muted)', lineHeight: 1.4 }}>
                {autonomousMode ? 'Agent trades autonomously' : 'You control via Copilot'}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Portfolio summary */}
      <AnimatePresence>
        {!sidebarCollapsed && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ padding: '0 10px 14px' }}>
            <div style={{ borderRadius: 10, padding: '10px 12px', background: 'var(--color-surface-2)', border: '1px solid var(--color-border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>Portfolio</span>
                {paperTrading && <span className="badge badge-yellow" style={{ fontSize: 9 }}>Paper</span>}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '-0.02em' }}>
                  ${(portfolio.totalValue ?? 10000).toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span style={{ fontSize: 11, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', color: (portfolio.totalPnlPercent ?? 0) >= 0 ? '#10D8A0' : '#F0476A' }}>
                  {(portfolio.totalPnlPercent ?? 0) >= 0 ? '+' : ''}{(portfolio.totalPnlPercent ?? 0).toFixed(2)}%
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                {(portfolio.totalPnlPercent ?? 0) >= 0 ? <TrendingUp size={9} color="#10D8A0" /> : <TrendingDown size={9} color="#F0476A" />}
                <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>
                  {portfolio.openPositions ?? 0} open · {portfolio.totalTrades ?? 0} trades
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        style={{ position: 'absolute', top: 20, right: -10, zIndex: 10, width: 20, height: 20, borderRadius: '50%', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', cursor: 'pointer', transition: 'all 0.15s ease' }}
        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,110,255,0.4)'; (e.currentTarget as HTMLElement).style.color = '#7C6EFF' }}
        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text-muted)' }}
      >
        {sidebarCollapsed ? <ChevronRight size={10} /> : <ChevronLeft size={10} />}
      </button>
    </motion.aside>
  )
}

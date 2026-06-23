import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Bot, BarChart3, Briefcase, Brain, Settings,
  ChevronLeft, ChevronRight, Zap, TrendingUp
} from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { useTradingStore } from '@/stores/tradingStore'
import clsx from 'clsx'

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/agent', icon: Bot, label: 'Agent' },
  { path: '/markets', icon: BarChart3, label: 'Markets' },
  { path: '/positions', icon: Briefcase, label: 'Positions' },
  { path: '/intelligence', icon: Brain, label: 'Intelligence' },
  { path: '/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, agentStatus, paperTrading } = useAppStore()
  const { portfolio, cycleCount } = useTradingStore()
  const location = useLocation()

  const isRunning = agentStatus === 'running'

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarCollapsed ? 64 : 220 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex flex-col bg-surface border-r border-border h-screen shrink-0 overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-14 border-b border-border shrink-0">
        <div className="w-7 h-7 shrink-0">
          <img src="/tradar-logo.svg" alt="Tradar" className="w-full h-full object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
        </div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="font-semibold text-text-primary text-sm tracking-tight"
            >
              Tradar
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Agent Status Badge */}
      <div className="px-3 py-3 border-b border-border">
        <div className={clsx(
          'flex items-center gap-2 rounded-lg px-3 py-2 transition-all',
          isRunning ? 'bg-accent-green/5 border border-accent-green/20' : 'bg-border/50 border border-border'
        )}>
          <div className={clsx(
            'w-1.5 h-1.5 rounded-full shrink-0',
            isRunning ? 'bg-accent-green animate-pulse' : 'bg-text-muted'
          )} />
          <AnimatePresence>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col min-w-0"
              >
                <span className={clsx('text-2xs font-medium', isRunning ? 'text-accent-green' : 'text-text-muted')}>
                  {isRunning ? 'Agent Running' : agentStatus === 'paused' ? 'Agent Paused' : 'Agent Idle'}
                </span>
                {isRunning && (
                  <span className="text-2xs text-text-muted truncate">Cycle #{cycleCount}</span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto no-scrollbar">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path
          return (
            <NavLink
              key={path}
              to={path}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group relative overflow-hidden',
                isActive
                  ? 'bg-accent/10 text-accent'
                  : 'text-text-secondary hover:text-text-primary hover:bg-border/50'
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-accent rounded-r"
                />
              )}
              <Icon size={16} className="shrink-0" />
              <AnimatePresence>
                {!sidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.15 }}
                    className="truncate"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          )
        })}
      </nav>

      {/* Portfolio Summary */}
      <AnimatePresence>
        {!sidebarCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-3 py-3 border-t border-border"
          >
            <div className="rounded-lg bg-background p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-2xs text-text-muted">Portfolio</span>
                {paperTrading && <span className="badge badge-yellow text-2xs">Paper</span>}
              </div>
              <div className="flex items-end justify-between">
                <span className="text-sm font-semibold text-text-primary mono">
                  ${portfolio.totalValue.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className={clsx('text-xs font-medium mono', portfolio.totalPnlPercent >= 0 ? 'positive' : 'negative')}>
                  {portfolio.totalPnlPercent >= 0 ? '+' : ''}{portfolio.totalPnlPercent.toFixed(2)}%
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <TrendingUp size={10} className={portfolio.totalPnlPercent >= 0 ? 'text-accent-green' : 'text-accent-red'} />
                <span className="text-2xs text-text-muted">
                  {portfolio.openPositions} open · {portfolio.totalTrades} trades
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapse Toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute top-4 -right-3 w-6 h-6 rounded-full bg-surface border border-border flex items-center justify-center text-text-muted hover:text-text-primary hover:border-accent/30 transition-all z-10"
      >
        {sidebarCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </motion.aside>
  )
}

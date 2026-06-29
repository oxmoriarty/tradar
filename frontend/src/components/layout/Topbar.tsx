import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, BellOff, Sun, Moon, Clock, X, CheckCircle, AlertTriangle, Info, LogOut, User, ChevronDown } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { useAuthStore } from '@/stores/authStore'
import { useTradingStore } from '@/stores/tradingStore'
import { timeAgo, formatPrice } from '@/lib/utils'
import { format } from 'date-fns'
import { useNavigate } from 'react-router-dom'

interface NotifEntry {
  id: string; type: 'success'|'warning'|'info'; title: string; body: string; time: string; read: boolean
}
const NOTIF_ICONS = { success: CheckCircle, warning: AlertTriangle, info: Info }
const NOTIF_COLORS = { success: '#10D8A0', warning: '#F5A623', info: '#7C6EFF' }

export default function Topbar() {
  const { agentStatus, paperTrading, theme, toggleTheme, notificationsEnabled, setNotificationsEnabled } = useAppStore()
  const { user, clearAuth } = useAuthStore()
  const { marketData, lastCycleAt, agentLogs } = useTradingStore()
  const [showNotifPanel, setShowNotifPanel] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [notifications, setNotifications] = useState<NotifEntry[]>([])
  const notifRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const recent = agentLogs.slice(0, 12)
    const notifs: NotifEntry[] = recent
      .filter(l => l.severity === 'success' || l.severity === 'warning' || l.severity === 'error')
      .map(l => ({ id: l.id, type: l.severity === 'error' ? 'warning' : l.severity as any, title: l.phase.charAt(0).toUpperCase() + l.phase.slice(1), body: l.message, time: l.timestamp, read: false }))
    setNotifications(notifs)
  }, [agentLogs])

  const unread = notifications.filter(n => !n.read).length
  const markAllRead = () => setNotifications(n => n.map(x => ({ ...x, read: true })))
  const dismiss = (id: string) => setNotifications(n => n.filter(x => x.id !== id))

  const handleBellClick = () => {
    if (!notificationsEnabled) setNotificationsEnabled(true)
    setShowNotifPanel(p => !p)
    if (showNotifPanel) markAllRead()
  }

  const handleLogout = () => {
    clearAuth()
    navigate('/login')
  }

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setShowNotifPanel(false)
      if (userRef.current && !userRef.current.contains(e.target as Node)) setShowUserMenu(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const tickerItems = Object.values(marketData).filter(m => m.price > 0)
    .map(m => ({ symbol: m.symbol.replace('USDT', ''), price: m.price, change: m.change24hPercent }))

  const userInitials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'

  return (
    <div className="shrink-0 flex items-center justify-between px-5"
      style={{ height: 48, background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)', position: 'relative' }}>

      {/* Price ticker */}
      <div className="flex-1 overflow-hidden mr-6" style={{ maskImage: 'linear-gradient(90deg, transparent 0%, black 4%, black 96%, transparent 100%)' }}>
        {tickerItems.length > 0 && (
          <div className="flex items-center gap-7 animate-ticker" style={{ willChange: 'transform' }}>
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <div key={i} className="flex items-center gap-2 shrink-0">
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>{item.symbol}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-primary)', fontFamily: 'JetBrains Mono, monospace' }}>
                  ${item.price > 100 ? item.price.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : item.price.toFixed(4)}
                </span>
                <span style={{ fontSize: 11, fontWeight: 500, fontFamily: 'JetBrains Mono, monospace', color: item.change >= 0 ? '#10D8A0' : '#F0476A' }}>
                  {item.change >= 0 ? '+' : ''}{item.change?.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2 shrink-0">
        {lastCycleAt && agentStatus === 'running' && (
          <div className="hidden md:flex items-center gap-1.5" style={{ color: 'var(--color-text-muted)' }}>
            <Clock size={11} />
            <span style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}>{format(new Date(lastCycleAt), 'HH:mm:ss')}</span>
          </div>
        )}

        {paperTrading && <div className="badge-yellow badge hidden sm:inline-flex">Paper</div>}

        {/* Agent status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 600,
          background: agentStatus === 'running' ? 'rgba(16,216,160,0.08)' : agentStatus === 'paused' ? 'rgba(245,166,35,0.08)' : 'var(--color-surface-2)',
          color: agentStatus === 'running' ? '#10D8A0' : agentStatus === 'paused' ? '#F5A623' : 'var(--color-text-muted)',
          border: `1px solid ${agentStatus === 'running' ? 'rgba(16,216,160,0.2)' : agentStatus === 'paused' ? 'rgba(245,166,35,0.2)' : 'var(--color-border)'}`,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', animation: agentStatus === 'running' ? 'pulse 2s infinite' : 'none' }} />
          {agentStatus === 'running' ? 'Live' : agentStatus === 'paused' ? 'Paused' : 'Idle'}
        </div>

        {/* Theme toggle */}
        <button onClick={toggleTheme} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          style={{ width: 30, height: 30, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)', cursor: 'pointer', transition: 'all 0.15s' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = 'var(--color-text-primary)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,110,255,0.3)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = 'var(--color-text-muted)'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)' }}
        >
          <AnimatePresence mode="wait">
            <motion.div key={theme} initial={{ rotate: -30, opacity: 0, scale: 0.7 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 30, opacity: 0, scale: 0.7 }} transition={{ duration: 0.2 }}>
              {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
            </motion.div>
          </AnimatePresence>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button onClick={handleBellClick}
            style={{ width: 30, height: 30, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', background: showNotifPanel ? 'rgba(124,110,255,0.1)' : 'transparent', border: `1px solid ${showNotifPanel ? 'rgba(124,110,255,0.3)' : 'var(--color-border)'}`, color: showNotifPanel ? '#7C6EFF' : 'var(--color-text-muted)', cursor: 'pointer', transition: 'all 0.15s', position: 'relative' }}
          >
            {notificationsEnabled ? <Bell size={13} /> : <BellOff size={13} />}
            {notificationsEnabled && unread > 0 && !showNotifPanel && (
              <span style={{ position: 'absolute', top: 3, right: 3, width: 6, height: 6, borderRadius: '50%', background: '#F0476A', border: '1px solid var(--color-surface)' }} />
            )}
          </button>

          <AnimatePresence>
            {showNotifPanel && (
              <motion.div initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }} transition={{ duration: 0.18 }}
                style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 340, maxHeight: 420, zIndex: 100, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.4)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
              >
                <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <Bell size={13} color="var(--color-text-secondary)" />
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)' }}>Notifications</span>
                    {unread > 0 && <span className="badge-purple badge" style={{ fontSize: 9 }}>{unread} new</span>}
                  </div>
                  <button onClick={markAllRead} style={{ fontSize: 10, color: '#7C6EFF', cursor: 'pointer', background: 'none', border: 'none' }}>Mark all read</button>
                </div>
                <div style={{ overflowY: 'auto', flex: 1 }} className="no-scrollbar">
                  {notifications.length === 0 ? (
                    <div style={{ padding: 28, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>No notifications yet.</div>
                  ) : notifications.map(n => {
                    const Icon = NOTIF_ICONS[n.type]
                    const color = NOTIF_COLORS[n.type]
                    return (
                      <div key={n.id} style={{ padding: '10px 14px', borderBottom: '1px solid var(--color-border-subtle)', background: n.read ? 'transparent' : 'rgba(124,110,255,0.025)', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                        <Icon size={13} color={color} style={{ marginTop: 2, flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-primary)' }}>{n.title}</span>
                            <span style={{ fontSize: 10, color: 'var(--color-text-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>{timeAgo(n.time)}</span>
                          </div>
                          <p style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 2, lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as any }}>{n.body}</p>
                        </div>
                        <button onClick={() => dismiss(n.id)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', padding: 2, flexShrink: 0 }}><X size={10} /></button>
                      </div>
                    )
                  })}
                </div>
                <div style={{ padding: '10px 14px', borderTop: '1px solid var(--color-border)' }}>
                  <button onClick={() => setNotificationsEnabled(!notificationsEnabled)} style={{ fontSize: 11, color: notificationsEnabled ? '#F0476A' : '#7C6EFF', cursor: 'pointer', background: 'none', border: 'none', width: '100%', textAlign: 'left' }}>
                    {notificationsEnabled ? 'Disable notifications' : 'Enable notifications'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User menu */}
        <div ref={userRef} style={{ position: 'relative' }}>
          <button
            onClick={() => setShowUserMenu(v => !v)}
            style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '4px 8px 4px 4px', borderRadius: 8, border: '1px solid var(--color-border)', background: showUserMenu ? 'var(--color-surface-2)' : 'transparent', cursor: 'pointer', transition: 'all 0.15s' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--color-surface-2)'}
            onMouseLeave={e => { if (!showUserMenu) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
          >
            {/* Avatar circle with initials */}
            <div style={{ width: 22, height: 22, borderRadius: 7, background: 'linear-gradient(135deg, #7C6EFF, #10D8A0)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span style={{ fontSize: 9, fontWeight: 800, color: '#fff', letterSpacing: '0.02em' }}>{userInitials}</span>
            </div>
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name?.split(' ')[0] || 'Account'}
            </span>
            <ChevronDown size={11} color="var(--color-text-muted)" />
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, width: 220, zIndex: 100, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.4)', overflow: 'hidden' }}
              >
                {/* User info header */}
                <div style={{ padding: '14px 14px 10px', borderBottom: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg, #7C6EFF, #10D8A0)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontSize: 12, fontWeight: 800, color: '#fff' }}>{userInitials}</span>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--color-text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
                    </div>
                  </div>
                </div>

                {/* Menu items */}
                <div style={{ padding: '6px' }}>
                  <button
                    onClick={handleLogout}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 9, padding: '9px 10px', borderRadius: 7, background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: '#F0476A', transition: 'background 0.12s', textAlign: 'left' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(240,71,106,0.07)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'none'}
                  >
                    <LogOut size={14} />
                    Sign out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

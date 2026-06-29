import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Eye, Brain, Zap, Activity, RefreshCw, MessageSquare, ArrowRight } from 'lucide-react'
import { useTradingStore } from '@/stores/tradingStore'
import { useAppStore } from '@/stores/appStore'
import { useAgentEngine } from '@/hooks/useAgentEngine'
import { timeAgo } from '@/lib/utils'
import { format } from 'date-fns'
import { useNavigate } from 'react-router-dom'

const PHASES = ['all','perception','reasoning','decision','action','monitoring','reflection'] as const
type Phase = typeof PHASES[number]

const PHASE_META: Record<string, { icon: any; color: string; bg: string; border: string }> = {
  perception: { icon: Eye,           color: '#60A5FA', bg: 'rgba(59,130,246,0.08)',   border: 'rgba(59,130,246,0.2)' },
  reasoning:  { icon: Brain,         color: '#C084FC', bg: 'rgba(168,85,247,0.08)',   border: 'rgba(168,85,247,0.2)' },
  decision:   { icon: Zap,           color: '#7C6EFF', bg: 'rgba(124,110,255,0.08)',  border: 'rgba(124,110,255,0.2)' },
  action:     { icon: Activity,      color: '#10D8A0', bg: 'rgba(16,216,160,0.08)',   border: 'rgba(16,216,160,0.2)' },
  monitoring: { icon: RefreshCw,     color: '#F5A623', bg: 'rgba(245,166,35,0.08)',   border: 'rgba(245,166,35,0.2)' },
  reflection: { icon: MessageSquare, color: '#F472B6', bg: 'rgba(244,114,182,0.08)',  border: 'rgba(244,114,182,0.2)' },
}
const SEV: Record<string, string> = { info: 'var(--color-text-secondary)', warning: '#F5A623', success: '#10D8A0', error: '#F0476A' }

export default function Agent() {
  const { agentLogs, agentThinking, cycleCount, lastCycleAt, portfolio } = useTradingStore()
  const { agentStatus, autonomousMode, setAutonomousMode, guardrails } = useAppStore()
  const { startAgent, stopAgent, pauseAgent } = useAgentEngine()
  const [filter, setFilter] = useState<Phase>('all')
  const [autoScroll, setAutoScroll] = useState(true)
  const logsRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const isRunning = agentStatus === 'running'

  useEffect(() => {
    if (autoScroll && logsRef.current) logsRef.current.scrollTop = logsRef.current.scrollHeight
  }, [agentLogs, autoScroll])

  const filtered = filter === 'all' ? agentLogs : agentLogs.filter(l => l.phase === filter)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', flexShrink: 0, background: 'var(--color-surface)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isRunning ? 'rgba(16,216,160,0.1)' : 'var(--color-surface-2)', border: `1px solid ${isRunning ? 'rgba(16,216,160,0.25)' : 'var(--color-border)'}`, position: 'relative' }}>
              {isRunning && <motion.div animate={{ scale: [1,1.5,1], opacity: [0.5,0,0.5] }} transition={{ duration: 2, repeat: Infinity }} style={{ position: 'absolute', inset: -4, borderRadius: 16, background: 'rgba(16,216,160,0.1)', pointerEvents: 'none' }} />}
              <Bot size={18} color={isRunning ? '#10D8A0' : 'var(--color-text-muted)'} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 650, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>Autonomous Agent</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 8px', borderRadius: 5, fontSize: 10, fontWeight: 600, background: isRunning ? 'rgba(16,216,160,0.08)' : agentStatus === 'paused' ? 'rgba(245,166,35,0.08)' : 'var(--color-surface-2)', color: isRunning ? '#10D8A0' : agentStatus === 'paused' ? '#F5A623' : 'var(--color-text-muted)', border: `1px solid ${isRunning ? 'rgba(16,216,160,0.2)' : agentStatus === 'paused' ? 'rgba(245,166,35,0.2)' : 'var(--color-border)'}` }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', animation: isRunning ? 'pulse 2s infinite' : 'none' }} />
                  {isRunning ? 'Running' : agentStatus === 'paused' ? 'Paused' : 'Idle'}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 7px', borderRadius: 5, fontSize: 9.5, fontWeight: 600, background: 'rgba(124,110,255,0.08)', color: '#7C6EFF', border: '1px solid rgba(124,110,255,0.2)' }}>
                  Groq · Llama 3.1 8B + 3.3 70B
                </span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 1 }}>
                Cycle #{cycleCount}{lastCycleAt ? ` · last run ${timeAgo(lastCycleAt)}` : ''} · Live Bitget data
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {!autonomousMode && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 8, background: 'rgba(124,110,255,0.07)', border: '1px solid rgba(124,110,255,0.2)' }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: '#7C6EFF' }}>Copilot Mode</span>
                <button onClick={() => navigate('/copilot')} className="btn-ghost" style={{ fontSize: 11, padding: '3px 8px', height: 'auto', color: '#7C6EFF' }}>
                  Open
                </button>
              </div>
            )}
            {!isRunning && agentStatus !== 'paused' && autonomousMode && (
              <button onClick={startAgent} className="btn-primary" style={{ fontSize: 12, padding: '7px 16px' }}>Start Agent</button>
            )}
            {agentStatus === 'paused' && autonomousMode && (
              <button onClick={startAgent} className="btn-primary" style={{ fontSize: 12, padding: '7px 16px' }}>Resume</button>
            )}
            {isRunning && (
              <button onClick={pauseAgent} className="btn-secondary" style={{ fontSize: 12, padding: '7px 16px' }}>Pause</button>
            )}
            {(isRunning || agentStatus === 'paused') && (
              <button onClick={stopAgent} className="btn-danger" style={{ fontSize: 12, padding: '7px 16px' }}>Stop</button>
            )}
          </div>
        </div>

        <AnimatePresence>
          {agentThinking && (
            <motion.div initial={{ opacity: 0, height: 0, marginTop: 0 }} animate={{ opacity: 1, height: 'auto', marginTop: 10 }} exit={{ opacity: 0, height: 0, marginTop: 0 }} style={{ overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 8, background: 'rgba(124,110,255,0.06)', border: '1px solid rgba(124,110,255,0.15)' }}>
                <div style={{ display: 'flex', gap: 3 }}>
                  {[0,1,2].map(i => <motion.div key={i} animate={{ opacity: [0.3,1,0.3], scale: [0.8,1,0.8] }} transition={{ duration: 1, repeat: Infinity, delay: i*0.18 }} style={{ width: 4, height: 4, borderRadius: '50%', background: '#7C6EFF' }} />)}
                </div>
                <span style={{ fontSize: 12, fontWeight: 500 }} className="agent-thinking">{agentThinking}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!autonomousMode && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: 10, padding: '10px 14px', borderRadius: 8, background: 'rgba(124,110,255,0.05)', border: '1px solid rgba(124,110,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageSquare size={13} color="#7C6EFF" />
              <span style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Autonomous mode is OFF. Using Copilot mode — you control trades via chat.</span>
            </div>
            <button onClick={() => setAutonomousMode(true)} style={{ fontSize: 11, color: '#7C6EFF', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, whiteSpace: 'nowrap' }}>
              Enable Autonomous
            </button>
          </motion.div>
        )}
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', borderBottom: '1px solid var(--color-border)', flexShrink: 0 }}>
        {[
          { label: 'Cycles', value: cycleCount.toString() },
          { label: 'Max Positions', value: guardrails.maxPositions.toString() },
          { label: 'Open Now', value: (portfolio.openPositions ?? 0).toString() },
          { label: 'Win Rate', value: `${(portfolio.winRate ?? 0).toFixed(1)}%` },
          { label: 'Total Trades', value: (portfolio.totalTrades ?? 0).toString() },
        ].map((s, i) => (
          <div key={s.label} style={{ padding: '10px 16px', textAlign: 'center', borderRight: i < 4 ? '1px solid var(--color-border)' : 'none' }}>
            <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 3 }}>{s.label}</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)', fontFamily: 'JetBrains Mono, monospace' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Phase filter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '8px 16px', borderBottom: '1px solid var(--color-border)', overflowX: 'auto', flexShrink: 0 }} className="no-scrollbar">
        {PHASES.map(ph => {
          const meta = PHASE_META[ph]
          return (
            <button key={ph} onClick={() => setFilter(ph)} style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', textTransform: 'capitalize', border: 'none', transition: 'all 0.12s', background: filter === ph ? (ph === 'all' ? '#7C6EFF' : (meta?.bg || 'rgba(124,110,255,0.1)')) : 'transparent', color: filter === ph ? (ph === 'all' ? '#fff' : (meta?.color || '#7C6EFF')) : 'var(--color-text-muted)' }}>
              {ph}
            </button>
          )
        })}
        <div style={{ marginLeft: 'auto', flexShrink: 0 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--color-text-muted)', cursor: 'pointer' }}>
            <input type="checkbox" checked={autoScroll} onChange={e => setAutoScroll(e.target.checked)} style={{ accentColor: '#7C6EFF', width: 12, height: 12 }} />
            Auto-scroll
          </label>
        </div>
      </div>

      {/* Log feed */}
      <div ref={logsRef} style={{ flex: 1, overflowY: 'auto', padding: '8px 12px' }} className="no-scrollbar">
        {filtered.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 14, color: 'var(--color-text-muted)' }}>
            <Bot size={36} color="var(--color-border)" />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 5 }}>No activity yet</div>
              <div style={{ fontSize: 12 }}>{autonomousMode ? 'Start the agent to see Groq-powered reasoning' : 'Switch to Autonomous Mode to see agent activity'}</div>
            </div>
            {autonomousMode
              ? <button onClick={startAgent} className="btn-primary" style={{ fontSize: 12, padding: '8px 18px' }}>Start Agent</button>
              : <button onClick={() => setAutonomousMode(true)} className="btn-primary" style={{ fontSize: 12, padding: '8px 18px' }}>Enable Autonomous Mode</button>
            }
          </div>
        ) : filtered.map((log, i) => {
          const meta = PHASE_META[log.phase]
          const Icon = meta?.icon || Activity
          return (
            <motion.div key={log.id} initial={i === 0 ? { opacity: 0, y: -4 } : undefined} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '5px 8px', borderRadius: 7, marginBottom: 2, transition: 'background 0.1s' }} onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--color-surface-2)'} onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
              <span style={{ fontSize: 10, color: 'var(--color-text-muted)', fontFamily: 'JetBrains Mono, monospace', flexShrink: 0, paddingTop: 2, width: 54 }}>{format(new Date(log.timestamp), 'HH:mm:ss')}</span>
              <Icon size={11} color={meta?.color || '#7C6EFF'} style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '1px 6px', borderRadius: 4, fontSize: 9, fontWeight: 600, textTransform: 'capitalize', background: meta?.bg, color: meta?.color, border: `1px solid ${meta?.border}`, flexShrink: 0 }}>{log.phase}</span>
              <span style={{ fontSize: 11.5, color: SEV[log.severity] || 'var(--color-text-secondary)', lineHeight: 1.5, fontFamily: 'JetBrains Mono, monospace', wordBreak: 'break-word' }}>{log.message}</span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

import { motion, AnimatePresence } from 'framer-motion'
import { Bot } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { useTradingStore } from '@/stores/tradingStore'
import { useAgentEngine } from '@/hooks/useAgentEngine'
import { timeAgo } from '@/lib/utils'

const PHASE_COLORS: Record<string, string> = {
  perception: '#60A5FA', reasoning: '#C084FC', decision: '#7C6EFF',
  action: '#10D8A0', monitoring: '#F5A623', reflection: '#F472B6',
}

export default function AgentStatusCard() {
  const { agentStatus } = useAppStore()
  const { agentThinking, cycleCount, lastCycleAt, agentLogs, portfolio } = useTradingStore()
  const { startAgent, stopAgent, pauseAgent } = useAgentEngine()
  const isRunning = agentStatus === 'running'
  const recentLogs = agentLogs.slice(0, 5)

  return (
    <div className="card" style={{ padding: 20, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>Agent Control</div>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 8px', borderRadius: 5, fontSize: 10, fontWeight: 600, background: isRunning ? 'rgba(16,216,160,0.08)' : agentStatus === 'paused' ? 'rgba(245,166,35,0.08)' : 'var(--color-surface-2)', color: isRunning ? '#10D8A0' : agentStatus === 'paused' ? '#F5A623' : 'var(--color-text-muted)', border: `1px solid ${isRunning ? 'rgba(16,216,160,0.2)' : agentStatus === 'paused' ? 'rgba(245,166,35,0.2)' : 'var(--color-border)'}` }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', animation: isRunning ? 'pulse 2s infinite' : 'none' }} />
          {isRunning ? 'Running' : agentStatus === 'paused' ? 'Paused' : 'Idle'}
        </span>
      </div>

      {/* Bot visual */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '12px 0', marginBottom: 16 }}>
        <div style={{ position: 'relative', marginBottom: 12 }}>
          {isRunning && (
            <motion.div animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0, 0.4] }} transition={{ duration: 2.5, repeat: Infinity }}
              style={{ position: 'absolute', inset: -8, borderRadius: '50%', background: 'rgba(16,216,160,0.12)', pointerEvents: 'none' }} />
          )}
          <div style={{ width: 52, height: 52, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isRunning ? 'rgba(16,216,160,0.1)' : 'var(--color-surface-2)', border: `1px solid ${isRunning ? 'rgba(16,216,160,0.25)' : 'var(--color-border)'}`, transition: 'all 0.3s ease' }}>
            <Bot size={22} color={isRunning ? '#10D8A0' : 'var(--color-text-muted)'} />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {agentThinking ? (
            <motion.div key="thinking" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ fontSize: 12, textAlign: 'center', maxWidth: 200 }} className="agent-thinking">
              {agentThinking}
            </motion.div>
          ) : (
            <motion.div key="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 2 }}>
                {isRunning ? 'Autonomous Mode' : agentStatus === 'paused' ? 'Paused' : 'Standby'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                {cycleCount > 0 ? `${cycleCount} cycle${cycleCount !== 1 ? 's' : ''} completed` : 'Not started'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
        {[
          { label: 'Cycles', value: cycleCount.toString() },
          { label: 'Last Run', value: lastCycleAt ? timeAgo(lastCycleAt) : '—' },
          { label: 'Positions', value: (portfolio.openPositions ?? 0).toString() },
          { label: 'Win Rate', value: `${(portfolio.winRate ?? 0).toFixed(0)}%` },
        ].map(s => (
          <div key={s.label} style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border-subtle)', borderRadius: 8, padding: '8px 10px' }}>
            <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 2 }}>{s.label}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)', fontFamily: 'JetBrains Mono, monospace' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Controls — text only, centered */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
        {!isRunning && agentStatus !== 'paused' && (
          <button onClick={startAgent} className="btn-primary" style={{ flex: 1, fontSize: 12, padding: '8px' }}>Start Agent</button>
        )}
        {agentStatus === 'paused' && (
          <button onClick={startAgent} className="btn-primary" style={{ flex: 1, fontSize: 12, padding: '8px' }}>Resume</button>
        )}
        {isRunning && (
          <button onClick={pauseAgent} className="btn-secondary" style={{ flex: 1, fontSize: 12, padding: '8px' }}>Pause</button>
        )}
        {(isRunning || agentStatus === 'paused') && (
          <button onClick={stopAgent} className="btn-danger" style={{ fontSize: 12, padding: '8px 14px' }}>Stop</button>
        )}
      </div>

      {/* Recent activity */}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 8 }}>Recent Activity</div>
        {recentLogs.length === 0 ? (
          <div style={{ fontSize: 11, color: 'var(--color-text-muted)', textAlign: 'center', padding: '12px 0' }}>No activity yet</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {recentLogs.map(log => (
              <div key={log.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 7 }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', flexShrink: 0, marginTop: 4, background: PHASE_COLORS[log.phase] || 'var(--color-text-muted)' }} />
                <span style={{ fontSize: 10.5, color: 'var(--color-text-secondary)', lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as any }}>
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

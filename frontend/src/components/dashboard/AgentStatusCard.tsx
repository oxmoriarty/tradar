import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Play, Pause, Square, Zap, Clock } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { useTradingStore } from '@/stores/tradingStore'
import { useAgentEngine } from '@/hooks/useAgentEngine'
import { timeAgo } from '@/lib/utils'
import clsx from 'clsx'

export default function AgentStatusCard() {
  const { agentStatus } = useAppStore()
  const { agentThinking, cycleCount, lastCycleAt, agentLogs, portfolio } = useTradingStore()
  const { startAgent, stopAgent, pauseAgent } = useAgentEngine()

  const isRunning = agentStatus === 'running'
  const recentLogs = agentLogs.slice(0, 4)

  return (
    <div className="card p-4 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="section-header">
          <Bot size={12} />
          Agent Control
        </div>
        <span className={clsx(
          'badge text-2xs',
          isRunning ? 'badge-green' : agentStatus === 'paused' ? 'badge-yellow' : 'badge-muted'
        )}>
          <span className={clsx('w-1.5 h-1.5 rounded-full', isRunning ? 'bg-accent-green animate-pulse' : 'bg-current')} />
          {isRunning ? 'Running' : agentStatus === 'paused' ? 'Paused' : 'Idle'}
        </span>
      </div>

      {/* Agent Visual */}
      <div className="flex flex-col items-center py-4">
        <div className={clsx(
          'relative w-16 h-16 rounded-2xl flex items-center justify-center border-2 mb-3 transition-all duration-500',
          isRunning
            ? 'border-accent-green/40 bg-accent-green/10'
            : agentStatus === 'paused'
              ? 'border-accent-yellow/40 bg-accent-yellow/10'
              : 'border-border bg-border/50'
        )}>
          {isRunning && (
            <motion.div
              className="absolute inset-0 rounded-2xl border-2 border-accent-green/20"
              animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          )}
          <Bot size={28} className={clsx(
            'transition-colors',
            isRunning ? 'text-accent-green' : agentStatus === 'paused' ? 'text-accent-yellow' : 'text-text-muted'
          )} />
        </div>

        <AnimatePresence mode="wait">
          {agentThinking ? (
            <motion.div
              key="thinking"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs agent-thinking text-center max-w-[180px]"
            >
              {agentThinking}
            </motion.div>
          ) : (
            <motion.div
              key="status"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <div className="text-sm font-medium text-text-primary">
                {isRunning ? 'Agent Active' : agentStatus === 'paused' ? 'Agent Paused' : 'Agent Idle'}
              </div>
              <div className="text-xs text-text-muted mt-0.5">
                {cycleCount > 0 ? `${cycleCount} cycles completed` : 'Not started'}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {[
          { label: 'Cycles', value: cycleCount.toString() },
          { label: 'Last Run', value: lastCycleAt ? timeAgo(lastCycleAt) : '—' },
          { label: 'Positions', value: portfolio.openPositions.toString() },
          { label: 'Win Rate', value: `${portfolio.winRate.toFixed(0)}%` },
        ].map(s => (
          <div key={s.label} className="bg-background rounded-lg px-3 py-2">
            <div className="text-2xs text-text-muted">{s.label}</div>
            <div className="text-sm font-semibold mono text-text-primary mt-0.5">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex gap-2 mb-4">
        {!isRunning && agentStatus !== 'paused' && (
          <button onClick={startAgent} className="btn-primary flex-1 text-xs h-8">
            <Play size={12} />
            Start
          </button>
        )}
        {agentStatus === 'paused' && (
          <button onClick={startAgent} className="btn-primary flex-1 text-xs h-8">
            <Play size={12} />
            Resume
          </button>
        )}
        {isRunning && (
          <button onClick={pauseAgent} className="btn-secondary flex-1 text-xs h-8">
            <Pause size={12} />
            Pause
          </button>
        )}
        {(isRunning || agentStatus === 'paused') && (
          <button onClick={stopAgent} className="btn-danger text-xs h-8 px-3">
            <Square size={12} />
          </button>
        )}
      </div>

      {/* Recent Logs */}
      <div className="flex-1 space-y-1 overflow-hidden">
        <div className="label mb-2">Recent Activity</div>
        {recentLogs.length === 0 ? (
          <div className="text-xs text-text-muted text-center py-3">No activity yet</div>
        ) : (
          recentLogs.map(log => (
            <div key={log.id} className="flex items-start gap-2 py-1">
              <div className={clsx(
                'w-1 h-1 rounded-full mt-1.5 shrink-0',
                log.severity === 'success' ? 'bg-accent-green' :
                log.severity === 'warning' ? 'bg-accent-yellow' :
                log.severity === 'error' ? 'bg-accent-red' : 'bg-text-muted'
              )} />
              <span className="text-2xs text-text-muted leading-relaxed line-clamp-2">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

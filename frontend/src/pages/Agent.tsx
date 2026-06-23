import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Play, Pause, Square, RefreshCw, Brain, Eye, Zap, Activity, MessageSquare, ChevronDown } from 'lucide-react'
import { useTradingStore } from '@/stores/tradingStore'
import { useAppStore } from '@/stores/appStore'
import { useAgentEngine } from '@/hooks/useAgentEngine'
import { timeAgo } from '@/lib/utils'
import clsx from 'clsx'
import { format } from 'date-fns'
import { useRef, useEffect, useState } from 'react'

const PHASE_ICONS = {
  perception: Eye,
  reasoning: Brain,
  decision: Zap,
  action: Activity,
  monitoring: RefreshCw,
  reflection: MessageSquare,
}

const PHASE_COLORS = {
  perception: 'text-blue-400',
  reasoning: 'text-purple-400',
  decision: 'text-accent',
  action: 'text-accent-green',
  monitoring: 'text-accent-yellow',
  reflection: 'text-pink-400',
}

const PHASE_BG = {
  perception: 'bg-blue-400/10 border-blue-400/20',
  reasoning: 'bg-purple-400/10 border-purple-400/20',
  decision: 'bg-accent/10 border-accent/20',
  action: 'bg-accent-green/10 border-accent-green/20',
  monitoring: 'bg-accent-yellow/10 border-accent-yellow/20',
  reflection: 'bg-pink-400/10 border-pink-400/20',
}

const SEVERITY_COLORS = {
  info: 'text-text-secondary',
  warning: 'text-accent-yellow',
  success: 'text-accent-green',
  error: 'text-accent-red',
}

export default function Agent() {
  const { agentLogs, agentThinking, cycleCount, lastCycleAt, portfolio } = useTradingStore()
  const { agentStatus, paperTrading } = useAppStore()
  const { startAgent, stopAgent, pauseAgent } = useAgentEngine()
  const logsEndRef = useRef<HTMLDivElement>(null)
  const [autoScroll, setAutoScroll] = useState(true)
  const [filterPhase, setFilterPhase] = useState<string>('all')

  const isRunning = agentStatus === 'running'

  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [agentLogs, autoScroll])

  const filteredLogs = filterPhase === 'all'
    ? agentLogs
    : agentLogs.filter(l => l.phase === filterPhase)

  const phases = ['all', 'perception', 'reasoning', 'decision', 'action', 'monitoring', 'reflection']

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Agent Header */}
      <div className="border-b border-border px-6 py-4 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={clsx(
              'w-9 h-9 rounded-xl flex items-center justify-center border',
              isRunning ? 'bg-accent-green/10 border-accent-green/30' : 'bg-border border-border'
            )}>
              <Bot size={18} className={isRunning ? 'text-accent-green' : 'text-text-muted'} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-semibold text-text-primary">Tradar Agent</h1>
                <span className={clsx(
                  'badge text-2xs',
                  isRunning ? 'badge-green' : agentStatus === 'paused' ? 'badge-yellow' : 'badge-muted'
                )}>
                  <span className={clsx('w-1.5 h-1.5 rounded-full', isRunning ? 'bg-accent-green animate-pulse' : 'bg-current')} />
                  {isRunning ? 'Running' : agentStatus === 'paused' ? 'Paused' : 'Idle'}
                </span>
              </div>
              <p className="text-xs text-text-muted">
                Cycle #{cycleCount} {lastCycleAt ? `· ${timeAgo(lastCycleAt)}` : ''}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {!isRunning && agentStatus !== 'paused' && (
              <button onClick={startAgent} className="btn-primary text-xs h-8 px-3">
                <Play size={12} />
                Start Agent
              </button>
            )}
            {agentStatus === 'paused' && (
              <button onClick={startAgent} className="btn-primary text-xs h-8 px-3">
                <Play size={12} />
                Resume
              </button>
            )}
            {isRunning && (
              <>
                <button onClick={pauseAgent} className="btn-secondary text-xs h-8 px-3">
                  <Pause size={12} />
                  Pause
                </button>
                <button onClick={stopAgent} className="btn-danger text-xs h-8 px-3">
                  <Square size={12} />
                  Stop
                </button>
              </>
            )}
          </div>
        </div>

        {/* Agent Thinking */}
        <AnimatePresence>
          {agentThinking && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 flex items-center gap-2 py-2 px-3 bg-accent/5 border border-accent/20 rounded-lg"
            >
              <div className="flex gap-0.5">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="w-1 h-1 rounded-full bg-accent"
                    animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1, 0.8] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </div>
              <span className="text-xs text-accent">{agentThinking}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Cycle Stats */}
      <div className="grid grid-cols-4 gap-0 border-b border-border shrink-0">
        {[
          { label: 'Cycles', value: cycleCount.toString() },
          { label: 'Open Positions', value: portfolio.openPositions.toString() },
          { label: 'Total Trades', value: portfolio.totalTrades.toString() },
          { label: 'Win Rate', value: `${portfolio.winRate.toFixed(1)}%` },
        ].map((s, i) => (
          <div key={s.label} className={clsx('px-4 py-3 text-center', i < 3 && 'border-r border-border')}>
            <div className="text-xs text-text-muted">{s.label}</div>
            <div className="text-base font-semibold text-text-primary mono mt-0.5">{s.value}</div>
          </div>
        ))}
      </div>

      {/* Phase Filter */}
      <div className="flex items-center gap-1 px-4 py-2 border-b border-border overflow-x-auto no-scrollbar shrink-0">
        {phases.map(phase => (
          <button
            key={phase}
            onClick={() => setFilterPhase(phase)}
            className={clsx(
              'px-2.5 py-1 rounded-md text-2xs font-medium capitalize whitespace-nowrap transition-all',
              filterPhase === phase
                ? 'bg-accent/10 text-accent border border-accent/20'
                : 'text-text-muted hover:text-text-secondary'
            )}
          >
            {phase}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2 shrink-0">
          <label className="flex items-center gap-1.5 text-2xs text-text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={e => setAutoScroll(e.target.checked)}
              className="w-3 h-3 accent-accent"
            />
            Auto-scroll
          </label>
        </div>
      </div>

      {/* Log Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-0.5 font-mono text-xs">
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Bot size={32} className="text-text-muted mb-3" />
            <p className="text-text-muted text-sm">No activity yet</p>
            <p className="text-text-muted text-xs mt-1">Start the agent to see the reasoning log</p>
            <button onClick={startAgent} className="btn-primary text-xs mt-4 h-8 px-4">
              <Play size={12} />
              Start Agent
            </button>
          </div>
        ) : (
          <>
            {[...filteredLogs].reverse().map((log, i) => {
              const Icon = PHASE_ICONS[log.phase]
              return (
                <motion.div
                  key={log.id}
                  initial={i === 0 ? { opacity: 0, x: -8 } : false}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-start gap-2.5 py-1.5 px-2 rounded-lg hover:bg-border/30 group transition-colors"
                >
                  <span className="text-text-muted shrink-0 tabular-nums text-2xs pt-0.5">
                    {format(new Date(log.timestamp), 'HH:mm:ss')}
                  </span>
                  <span className={clsx('shrink-0 mt-0.5', PHASE_COLORS[log.phase])}>
                    <Icon size={10} />
                  </span>
                  <span className={clsx(
                    'shrink-0 text-2xs px-1.5 py-0.5 rounded border capitalize',
                    PHASE_BG[log.phase], PHASE_COLORS[log.phase]
                  )}>
                    {log.phase}
                  </span>
                  <span className={clsx('flex-1 leading-relaxed', SEVERITY_COLORS[log.severity])}>
                    {log.message}
                  </span>
                </motion.div>
              )
            })}
            <div ref={logsEndRef} />
          </>
        )}
      </div>
    </div>
  )
}

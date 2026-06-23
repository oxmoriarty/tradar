import { motion } from 'framer-motion'
import { Brain, TrendingUp, TrendingDown, Minus, Zap, Globe, MessageCircle, BarChart2 } from 'lucide-react'
import { useTradingStore } from '@/stores/tradingStore'
import clsx from 'clsx'
import { timeAgo } from '@/lib/utils'

const NARRATIVE_COLORS: Record<string, string> = {
  'AI & DePin': 'from-purple-500/20 to-blue-500/20 border-purple-500/30',
  'RWA Tokenization': 'from-green-500/20 to-emerald-500/20 border-green-500/30',
  'Memecoins': 'from-yellow-500/20 to-orange-500/20 border-yellow-500/30',
  'Layer 2 Scaling': 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
  'DeFi Revival': 'from-indigo-500/20 to-violet-500/20 border-indigo-500/30',
  'Robotics & Physical AI': 'from-red-500/20 to-pink-500/20 border-red-500/30',
}

const STRENGTH_LABEL = (s: number) => s >= 75 ? 'Very Strong' : s >= 55 ? 'Strong' : s >= 35 ? 'Moderate' : 'Weak'
const STRENGTH_COLOR = (s: number) => s >= 75 ? 'text-accent-green' : s >= 55 ? 'text-accent-yellow' : s >= 35 ? 'text-text-secondary' : 'text-text-muted'

export default function Intelligence() {
  const { narratives, marketData, agentLogs } = useTradingStore()

  const sentimentLogs = agentLogs.filter(l => l.phase === 'perception').slice(0, 10)
  const reflectionLogs = agentLogs.filter(l => l.phase === 'reflection').slice(0, 5)

  const avgSentiment = Object.values(marketData).reduce((sum, m) => sum + (m.sentiment || 50), 0) /
    Math.max(1, Object.values(marketData).length)

  const topNarratives = [...narratives].sort((a, b) => b.strength - a.strength)

  return (
    <div className="p-6 space-y-6 max-w-screen-xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Intelligence</h1>
          <p className="text-sm text-text-muted mt-0.5">Narrative tracking, sentiment, and agent self-analysis</p>
        </div>
      </motion.div>

      {/* Sentiment Overview */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <div className="grid grid-cols-3 gap-4">
          <div className="card p-4 col-span-1">
            <div className="section-header mb-3"><MessageCircle size={12} />Market Sentiment</div>
            <div className="flex items-center gap-3 mt-2">
              <div className="relative w-16 h-16 shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#1E1E2E" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="14" fill="none"
                    stroke={avgSentiment >= 60 ? '#00D4AA' : avgSentiment >= 40 ? '#FFB547' : '#FF4D6A'}
                    strokeWidth="3"
                    strokeDasharray={`${(avgSentiment / 100) * 87.96} 87.96`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-bold text-text-primary">{avgSentiment.toFixed(0)}</span>
                </div>
              </div>
              <div>
                <div className="text-sm font-semibold text-text-primary">
                  {avgSentiment >= 65 ? 'Greed' : avgSentiment >= 45 ? 'Neutral' : 'Fear'}
                </div>
                <div className="text-2xs text-text-muted">Fear & Greed Index</div>
                <div className={clsx('text-xs font-medium mt-1', avgSentiment >= 65 ? 'positive' : avgSentiment >= 45 ? 'text-accent-yellow' : 'negative')}>
                  {avgSentiment >= 65 ? 'Bullish' : avgSentiment >= 45 ? 'Mixed' : 'Bearish'}
                </div>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <div className="section-header mb-3"><Globe size={12} />Market Regime</div>
            <div className="space-y-2 mt-2">
              {Object.values(marketData).slice(0, 4).map(m => (
                <div key={m.symbol} className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">{m.symbol.replace('USDT', '')}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-border rounded-full overflow-hidden">
                      <div
                        className={clsx('h-full rounded-full', m.change24hPercent >= 0 ? 'bg-accent-green' : 'bg-accent-red')}
                        style={{ width: `${Math.min(100, Math.abs(m.change24hPercent) * 10)}%` }}
                      />
                    </div>
                    <span className={clsx('text-2xs mono w-12 text-right', m.change24hPercent >= 0 ? 'positive' : 'negative')}>
                      {m.change24hPercent >= 0 ? '+' : ''}{m.change24hPercent.toFixed(2)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-4">
            <div className="section-header mb-3"><BarChart2 size={12} />Funding Rates</div>
            <div className="space-y-2 mt-2">
              {Object.values(marketData).filter(m => m.fundingRate !== undefined).slice(0, 4).map(m => (
                <div key={m.symbol} className="flex items-center justify-between">
                  <span className="text-xs text-text-secondary">{m.symbol.replace('USDT', '')}</span>
                  <span className={clsx(
                    'text-xs mono font-medium',
                    (m.fundingRate || 0) > 0 ? 'positive' : (m.fundingRate || 0) < 0 ? 'negative' : 'neutral'
                  )}>
                    {((m.fundingRate || 0) * 100).toFixed(4)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Narrative Cards */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="section-header mb-4">
          <Brain size={12} />
          Narrative Intelligence
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {topNarratives.map((n, i) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className={clsx(
                'rounded-xl border p-4 bg-gradient-to-br',
                NARRATIVE_COLORS[n.name] || 'from-border/50 to-border/20 border-border'
              )}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-text-primary">{n.name}</h3>
                  <p className="text-2xs text-text-muted mt-0.5">{n.description}</p>
                </div>
                <div className={clsx(
                  'flex items-center gap-1 text-2xs font-medium',
                  n.trend === 'rising' ? 'positive' : n.trend === 'falling' ? 'negative' : 'neutral'
                )}>
                  {n.trend === 'rising' ? <TrendingUp size={10} /> : n.trend === 'falling' ? <TrendingDown size={10} /> : <Minus size={10} />}
                  {n.trend}
                </div>
              </div>

              {/* Strength Bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-2xs text-text-muted">Narrative Strength</span>
                  <span className={clsx('text-2xs font-semibold', STRENGTH_COLOR(n.strength))}>
                    {n.strength}/100 · {STRENGTH_LABEL(n.strength)}
                  </span>
                </div>
                <div className="h-1.5 bg-black/20 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${n.strength}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 + i * 0.05 }}
                    className={clsx('h-full rounded-full', n.strength >= 70 ? 'bg-accent-green' : n.strength >= 50 ? 'bg-accent-yellow' : 'bg-text-muted')}
                  />
                </div>
              </div>

              {/* Tokens */}
              <div className="flex flex-wrap gap-1">
                {n.tokens.map(t => (
                  <span key={t} className="px-1.5 py-0.5 bg-black/20 rounded text-2xs font-mono text-text-secondary border border-white/5">
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
                <span className="text-2xs text-text-muted">Source: {n.source}</span>
                <span className="text-2xs text-text-muted">{timeAgo(n.timestamp)}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Self-reflection Logs */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div className="card p-4">
          <div className="section-header mb-4">
            <Zap size={12} />
            Agent Self-Analysis
            <span className="text-2xs text-text-muted ml-1">(Closed-loop improvement)</span>
          </div>
          {reflectionLogs.length === 0 ? (
            <div className="text-center py-6 text-text-muted text-sm">
              Self-analysis logs will appear after 5+ closed trades
            </div>
          ) : (
            <div className="space-y-2">
              {reflectionLogs.map(log => (
                <div key={log.id} className="flex items-start gap-3 py-2 px-3 bg-background rounded-lg border border-border/50">
                  <Zap size={12} className="text-pink-400 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs text-text-secondary">{log.message}</p>
                    <span className="text-2xs text-text-muted mt-1 block">{timeAgo(log.timestamp)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

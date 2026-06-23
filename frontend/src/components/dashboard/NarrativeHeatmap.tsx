import { motion } from 'framer-motion'
import { Brain, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useTradingStore } from '@/stores/tradingStore'
import clsx from 'clsx'

const COLORS = [
  'from-purple-500/20 border-purple-500/30 text-purple-400',
  'from-green-500/20 border-green-500/30 text-green-400',
  'from-yellow-500/20 border-yellow-500/30 text-yellow-400',
  'from-blue-500/20 border-blue-500/30 text-blue-400',
  'from-indigo-500/20 border-indigo-500/30 text-indigo-400',
  'from-red-500/20 border-red-500/30 text-red-400',
]

export default function NarrativeHeatmap() {
  const { narratives } = useTradingStore()
  const sorted = [...narratives].sort((a, b) => b.strength - a.strength)

  return (
    <div className="card p-4 h-full flex flex-col">
      <div className="section-header mb-4">
        <Brain size={12} />
        Narrative Intelligence
      </div>

      <div className="flex-1 space-y-2">
        {sorted.length === 0 ? (
          <div className="flex items-center justify-center h-full text-text-muted text-xs">
            Loading narratives...
          </div>
        ) : (
          sorted.map((n, i) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className={clsx(
                'rounded-lg border px-3 py-2.5 bg-gradient-to-r to-transparent',
                COLORS[i % COLORS.length]
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-text-primary">{n.name}</span>
                  <div className={clsx('flex items-center gap-0.5 text-2xs', {
                    'positive': n.trend === 'rising',
                    'negative': n.trend === 'falling',
                    'neutral': n.trend === 'stable',
                  })}>
                    {n.trend === 'rising' ? <TrendingUp size={9} /> : n.trend === 'falling' ? <TrendingDown size={9} /> : <Minus size={9} />}
                    <span className="capitalize">{n.trend}</span>
                  </div>
                </div>
                <span className={clsx('text-xs font-semibold mono', {
                  'positive': n.strength >= 65,
                  'text-accent-yellow': n.strength >= 40 && n.strength < 65,
                  'text-text-muted': n.strength < 40,
                })}>
                  {n.strength}
                </span>
              </div>

              {/* Strength bar */}
              <div className="mt-2 h-1 bg-black/20 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${n.strength}%` }}
                  transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 + i * 0.04 }}
                  className={clsx(
                    'h-full rounded-full',
                    n.strength >= 65 ? 'bg-accent-green' : n.strength >= 40 ? 'bg-accent-yellow' : 'bg-text-muted'
                  )}
                />
              </div>

              <div className="flex gap-1.5 mt-2 flex-wrap">
                {n.tokens.slice(0, 4).map(t => (
                  <span key={t} className="text-2xs mono text-text-muted">{t}</span>
                ))}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  )
}

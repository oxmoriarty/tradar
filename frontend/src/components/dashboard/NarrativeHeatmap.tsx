import { motion } from 'framer-motion'
import { Brain, TrendingUp, TrendingDown, Minus, ArrowUpRight } from 'lucide-react'
import { useTradingStore } from '@/stores/tradingStore'
import { Link } from 'react-router-dom'

const PALETTE = [
  { bg: 'rgba(124,110,255,0.08)', border: 'rgba(124,110,255,0.2)', bar: '#7C6EFF' },
  { bg: 'rgba(16,216,160,0.08)',  border: 'rgba(16,216,160,0.2)',  bar: '#10D8A0' },
  { bg: 'rgba(245,166,35,0.08)',  border: 'rgba(245,166,35,0.2)',  bar: '#F5A623' },
  { bg: 'rgba(59,130,246,0.08)',  border: 'rgba(59,130,246,0.2)',  bar: '#3B82F6' },
  { bg: 'rgba(240,71,106,0.08)',  border: 'rgba(240,71,106,0.2)',  bar: '#F0476A' },
  { bg: 'rgba(244,114,182,0.08)', border: 'rgba(244,114,182,0.2)', bar: '#F472B6' },
  { bg: 'rgba(168,85,247,0.08)',  border: 'rgba(168,85,247,0.2)',  bar: '#A855F7' },
  { bg: 'rgba(249,115,22,0.08)',  border: 'rgba(249,115,22,0.2)',  bar: '#F97316' },
]

export default function NarrativeHeatmap() {
  const { narratives } = useTradingStore()
  const sorted = [...narratives].sort((a, b) => b.strength - a.strength).slice(0, 6)

  return (
    <div className="card" style={{ padding: 20, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div className="section-header"><Brain size={11} />Narrative Intelligence</div>
        <Link to="/intelligence" style={{ fontSize: 11, color: '#7C6EFF', display: 'flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}>
          Detail <ArrowUpRight size={10} />
        </Link>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 7, flex: 1 }}>
        {sorted.map((n, i) => {
          const p = PALETTE[i % PALETTE.length]
          const TrendIcon = n.trend === 'rising' ? TrendingUp : n.trend === 'falling' ? TrendingDown : Minus
          const trendColor = n.trend === 'rising' ? '#10D8A0' : n.trend === 'falling' ? '#F0476A' : 'var(--color-text-muted)'
          return (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              style={{
                background: p.bg, border: `1px solid ${p.border}`,
                borderRadius: 9, padding: '9px 12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)' }}>{n.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 2, color: trendColor }}>
                    <TrendIcon size={9} />
                    <span style={{ fontSize: 9, fontWeight: 600, textTransform: 'capitalize' }}>{n.trend}</span>
                  </div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: p.bar, fontFamily: 'JetBrains Mono, monospace' }}>
                  {n.strength}
                </span>
              </div>
              <div style={{ height: 3, background: 'rgba(0,0,0,0.15)', borderRadius: 99, overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${n.strength}%` }}
                  transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 + i * 0.04 }}
                  style={{ height: '100%', background: p.bar, borderRadius: 99 }}
                />
              </div>
              <div style={{ display: 'flex', gap: 5, marginTop: 6, flexWrap: 'wrap' }}>
                {n.tokens.slice(0, 4).map(t => (
                  <span key={t} style={{ fontSize: 9.5, fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-text-muted)', fontWeight: 500 }}>{t}</span>
                ))}
              </div>
            </motion.div>
          )
        })}
        {sorted.length === 0 && (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>
            Loading narratives…
          </div>
        )}
      </div>
    </div>
  )
}

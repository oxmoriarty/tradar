import { motion } from 'framer-motion'
import { Brain, TrendingUp, TrendingDown, Minus, Activity, Zap, Globe, BarChart2 } from 'lucide-react'
import { useTradingStore } from '@/stores/tradingStore'
import { timeAgo } from '@/lib/utils'

const PALETTE = [
  { bg: 'rgba(124,110,255,0.07)', border: 'rgba(124,110,255,0.18)', bar: '#7C6EFF', dot: 'rgba(124,110,255,0.3)' },
  { bg: 'rgba(16,216,160,0.07)',  border: 'rgba(16,216,160,0.18)',  bar: '#10D8A0', dot: 'rgba(16,216,160,0.3)' },
  { bg: 'rgba(245,166,35,0.07)',  border: 'rgba(245,166,35,0.18)',  bar: '#F5A623', dot: 'rgba(245,166,35,0.3)' },
  { bg: 'rgba(59,130,246,0.07)',  border: 'rgba(59,130,246,0.18)',  bar: '#3B82F6', dot: 'rgba(59,130,246,0.3)' },
  { bg: 'rgba(240,71,106,0.07)',  border: 'rgba(240,71,106,0.18)',  bar: '#F0476A', dot: 'rgba(240,71,106,0.3)' },
  { bg: 'rgba(244,114,182,0.07)', border: 'rgba(244,114,182,0.18)', bar: '#F472B6', dot: 'rgba(244,114,182,0.3)' },
  { bg: 'rgba(168,85,247,0.07)',  border: 'rgba(168,85,247,0.18)',  bar: '#A855F7', dot: 'rgba(168,85,247,0.3)' },
  { bg: 'rgba(249,115,22,0.07)',  border: 'rgba(249,115,22,0.18)',  bar: '#F97316', dot: 'rgba(249,115,22,0.3)' },
]

const stagger = (i: number) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, delay: i * 0.06 } })

export default function Intelligence() {
  const { narratives, marketData, agentLogs } = useTradingStore()
  const sorted = [...narratives].sort((a, b) => b.strength - a.strength)
  const reflectionLogs = agentLogs.filter(l => l.phase === 'reflection').slice(0, 6)
  const perceptionLogs = agentLogs.filter(l => l.phase === 'perception').slice(0, 5)

  const btc = marketData['BTCUSDT']
  const avgSentiment = Object.values(marketData).reduce((s, m) => s + (m.sentiment || 50), 0) / Math.max(1, Object.values(marketData).length)
  const sentLabel = avgSentiment >= 68 ? 'Extreme Greed' : avgSentiment >= 55 ? 'Greed' : avgSentiment >= 45 ? 'Neutral' : avgSentiment >= 32 ? 'Fear' : 'Extreme Fear'
  const sentColor = avgSentiment >= 68 ? '#F0476A' : avgSentiment >= 55 ? '#F5A623' : avgSentiment >= 45 ? 'var(--color-text-secondary)' : '#3B82F6'

  return (
    <div style={{ padding: 24, maxWidth: 1400, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <motion.div {...stagger(0)}>
        <h1 style={{ fontSize: 18, fontWeight: 650, color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>Intelligence</h1>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>Narrative tracking, market sentiment, and agent self-analysis</p>
      </motion.div>

      {/* Top row: sentiment + regime + funding */}
      <motion.div {...stagger(1)} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        {/* Sentiment gauge */}
        <div className="card" style={{ padding: 18 }}>
          <div className="section-header" style={{ marginBottom: 14 }}><Activity size={11} />Market Sentiment</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ position: 'relative', width: 64, height: 64, flexShrink: 0 }}>
              <svg viewBox="0 0 36 36" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                <circle cx="18" cy="18" r="14" fill="none" stroke="var(--color-border)" strokeWidth="3" />
                <circle cx="18" cy="18" r="14" fill="none"
                  stroke={avgSentiment >= 55 ? '#10D8A0' : avgSentiment >= 45 ? '#F5A623' : '#F0476A'}
                  strokeWidth="3"
                  strokeDasharray={`${(avgSentiment / 100) * 87.96} 87.96`}
                  strokeLinecap="round"
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)', fontFamily: 'JetBrains Mono, monospace' }}>
                  {avgSentiment.toFixed(0)}
                </span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: sentColor, marginBottom: 2 }}>{sentLabel}</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Fear & Greed Index</div>
            </div>
          </div>
        </div>

        {/* Market regime */}
        <div className="card" style={{ padding: 18 }}>
          <div className="section-header" style={{ marginBottom: 12 }}><Globe size={11} />Market Regime</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {Object.values(marketData).slice(0, 5).map(m => (
              <div key={m.symbol} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontFamily: 'JetBrains Mono, monospace', width: 40 }}>
                  {m.symbol.replace('USDT', '')}
                </span>
                <div style={{ flex: 1, height: 3, background: 'var(--color-border)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{
                    width: `${Math.min(100, Math.abs(m.change24hPercent) * 12)}%`,
                    height: '100%', borderRadius: 99,
                    background: m.change24hPercent >= 0 ? '#10D8A0' : '#F0476A',
                  }} />
                </div>
                <span style={{ fontSize: 10, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, width: 48, textAlign: 'right',
                  color: m.change24hPercent >= 0 ? '#10D8A0' : '#F0476A' }}>
                  {m.change24hPercent >= 0 ? '+' : ''}{m.change24hPercent.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Funding rates */}
        <div className="card" style={{ padding: 18 }}>
          <div className="section-header" style={{ marginBottom: 12 }}><BarChart2 size={11} />Funding Rates</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {Object.values(marketData).filter(m => m.fundingRate !== undefined).slice(0, 5).map(m => {
              const fr = (m.fundingRate || 0) * 100
              return (
                <div key={m.symbol} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontFamily: 'JetBrains Mono, monospace' }}>
                    {m.symbol.replace('USDT', '')}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace',
                    color: fr > 0.05 ? '#F0476A' : fr < -0.05 ? '#10D8A0' : 'var(--color-text-muted)' }}>
                    {fr >= 0 ? '+' : ''}{fr.toFixed(4)}%
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </motion.div>

      {/* Narrative cards grid */}
      <motion.div {...stagger(2)}>
        <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Brain size={11} /> Narrative Intelligence — {sorted.length} sectors tracked
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
          {sorted.map((n, i) => {
            const p = PALETTE[i % PALETTE.length]
            const TrendIcon = n.trend === 'rising' ? TrendingUp : n.trend === 'falling' ? TrendingDown : Minus
            const trendColor = n.trend === 'rising' ? '#10D8A0' : n.trend === 'falling' ? '#F0476A' : 'var(--color-text-muted)'
            const strengthLabel = n.strength >= 75 ? 'Very Strong' : n.strength >= 55 ? 'Strong' : n.strength >= 35 ? 'Moderate' : 'Weak'
            return (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.04 }}
                style={{ background: p.bg, border: `1px solid ${p.border}`, borderRadius: 12, padding: 16 }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 3 }}>{n.name}</div>
                    <div style={{ fontSize: 10.5, color: 'var(--color-text-muted)', lineHeight: 1.4 }}>{n.description}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: trendColor, flexShrink: 0, marginLeft: 8 }}>
                    <TrendIcon size={11} />
                    <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'capitalize' }}>{n.trend}</span>
                  </div>
                </div>

                <div style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                    <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>Narrative Strength</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: p.bar, fontFamily: 'JetBrains Mono, monospace' }}>
                      {n.strength}/100 · {strengthLabel}
                    </span>
                  </div>
                  <div style={{ height: 4, background: 'rgba(0,0,0,0.15)', borderRadius: 99, overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${n.strength}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 + i * 0.04 }}
                      style={{ height: '100%', background: p.bar, borderRadius: 99 }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
                  {n.tokens.map(t => (
                    <span key={t} style={{
                      padding: '2px 7px', borderRadius: 5,
                      background: 'rgba(0,0,0,0.15)',
                      fontSize: 10, fontFamily: 'JetBrains Mono, monospace',
                      fontWeight: 600, color: 'var(--color-text-secondary)',
                    }}>{t}</span>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>via {n.source}</span>
                  <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{timeAgo(n.timestamp)}</span>
                </div>
              </motion.div>
            )
          })}
        </div>
      </motion.div>

      {/* Self-reflection */}
      <motion.div {...stagger(3)} className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
          <div className="section-header"><Zap size={11} />Agent Self-Analysis</div>
          <span style={{ fontSize: 10, color: 'var(--color-text-muted)', marginLeft: 2 }}>(closed-loop improvement)</span>
        </div>
        {reflectionLogs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--color-text-muted)', fontSize: 12 }}>
            Self-analysis appears after every 5 closed trades
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {reflectionLogs.map(log => (
              <div key={log.id} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px',
                background: 'var(--color-surface-2)', borderRadius: 8, border: '1px solid var(--color-border-subtle)',
              }}>
                <Zap size={12} color="#F472B6" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{log.message}</p>
                  <span style={{ fontSize: 10, color: 'var(--color-text-muted)', display: 'block', marginTop: 4 }}>{timeAgo(log.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}

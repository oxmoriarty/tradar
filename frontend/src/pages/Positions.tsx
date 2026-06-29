import { useState } from 'react'
import { motion } from 'framer-motion'
import { Briefcase, TrendingUp, TrendingDown, ArrowUpRight } from 'lucide-react'
import { useTradingStore, Position, Trade } from '@/stores/tradingStore'
import { formatPrice, formatPercent, timeAgo } from '@/lib/utils'
import { format } from 'date-fns'
import clsx from 'clsx'

type Tab = 'open' | 'closed' | 'trades'

const stagger = (i: number) => ({ initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, delay: i * 0.05 } })

export default function Positions() {
  const { positions, trades, portfolio } = useTradingStore()
  const [tab, setTab] = useState<Tab>('open')
  const open   = positions.filter(p => p.status === 'open')
  const closed = positions.filter(p => p.status === 'closed')

  const tabStyle = (t: Tab) => ({
    padding: '8px 0', fontSize: 13, fontWeight: 600, cursor: 'pointer',
    background: 'none', border: 'none', borderBottom: `2px solid ${tab === t ? '#7C6EFF' : 'transparent'}`,
    color: tab === t ? '#7C6EFF' : 'var(--color-text-muted)',
    transition: 'all 0.15s ease',
  })

  return (
    <div style={{ padding: 24, maxWidth: 1400, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <motion.div {...stagger(0)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 650, color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>Positions</h1>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
            {open.length} open · {closed.length} closed · {trades.length} trades
          </p>
        </div>
        <div style={{ display: 'flex', gap: 20 }}>
          {[
            { label: 'Unrealized', value: portfolio.unrealizedPnl, pos: portfolio.unrealizedPnl >= 0 },
            { label: 'Realized',   value: portfolio.realizedPnl,   pos: portfolio.realizedPnl >= 0 },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 2 }}>{s.label}</div>
              <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: s.pos ? '#10D8A0' : '#F0476A' }}>
                {s.pos ? '+' : ''}${Math.abs(s.value).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div {...stagger(1)} style={{ display: 'flex', gap: 20, borderBottom: '1px solid var(--color-border)' }}>
        {(['open','closed','trades'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)} style={tabStyle(t)}>
            {t === 'open' ? `Open (${open.length})` : t === 'closed' ? `Closed (${closed.length})` : `Trade Log (${trades.length})`}
          </button>
        ))}
      </motion.div>

      {/* Open */}
      {tab === 'open' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {open.length === 0 ? (
            <EmptyState message="No open positions" sub="The agent will open positions when high-confidence opportunities arise" />
          ) : open.map((pos, i) => <PositionRow key={pos.id} position={pos} index={i} />)}
        </motion.div>
      )}

      {/* Closed */}
      {tab === 'closed' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {closed.length === 0 ? (
            <EmptyState message="No closed positions yet" sub="Closed positions will appear here" />
          ) : closed.map((pos, i) => <PositionRow key={pos.id} position={pos} index={i} closed />)}
        </motion.div>
      )}

      {/* Trade log */}
      {tab === 'trades' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="card" style={{ overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Time','Pair','Side','Type','Action','Price','P&L','Reasoning'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {trades.length === 0 ? (
                  <tr><td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>No trades yet</td></tr>
                ) : trades.map((t, i) => (
                  <tr key={t.id} style={{ borderBottom: '1px solid var(--color-border-subtle)', transition: 'background 0.1s' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--color-surface-2)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                    <td style={{ padding: '9px 14px', fontSize: 10.5, color: 'var(--color-text-muted)', fontFamily: 'JetBrains Mono, monospace', whiteSpace: 'nowrap' }}>
                      {format(new Date(t.timestamp), 'HH:mm:ss')}
                    </td>
                    <td style={{ padding: '9px 14px', fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)' }}>
                      {t.symbol.replace('USDT', '')}/USDT
                    </td>
                    <td style={{ padding: '9px 14px' }}>
                      <span className={t.side === 'long' ? 'badge-green badge' : 'badge-red badge'} style={{ textTransform: 'capitalize' }}>{t.side}</span>
                    </td>
                    <td style={{ padding: '9px 14px' }}>
                      <span className="badge-purple badge" style={{ textTransform: 'capitalize' }}>{t.marketType}</span>
                    </td>
                    <td style={{ padding: '9px 14px' }}>
                      <span className={clsx('badge', t.action === 'tp_hit' || t.action === 'open' ? 'badge-green' : t.action === 'sl_hit' ? 'badge-red' : 'badge-muted')} style={{ textTransform: 'capitalize' }}>
                        {t.action.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ padding: '9px 14px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-text-primary)' }}>
                      ${formatPrice(t.price)}
                    </td>
                    <td style={{ padding: '9px 14px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600 }}>
                      {t.pnl !== null
                        ? <span style={{ color: t.pnl >= 0 ? '#10D8A0' : '#F0476A' }}>{t.pnl >= 0 ? '+' : ''}${Math.abs(t.pnl).toFixed(2)}</span>
                        : <span style={{ color: 'var(--color-text-muted)' }}>Open</span>}
                    </td>
                    <td style={{ padding: '9px 14px', fontSize: 10.5, color: 'var(--color-text-muted)', maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {t.reasoning}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  )
}

function EmptyState({ message, sub }: { message: string; sub: string }) {
  return (
    <div className="card" style={{ padding: '48px 20px', textAlign: 'center' }}>
      <Briefcase size={28} color="var(--color-border)" style={{ margin: '0 auto 12px' }} />
      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: 4 }}>{message}</div>
      <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{sub}</div>
    </div>
  )
}

function PositionRow({ position: p, index, closed }: { position: Position; index: number; closed?: boolean }) {
  const isLong = p.side === 'long'
  const pnl = p.unrealizedPnl
  const pct = p.unrealizedPnlPercent
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className="card"
      style={{ padding: 16 }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 800,
            background: isLong ? 'rgba(16,216,160,0.1)' : 'rgba(240,71,106,0.1)',
            border: `1px solid ${isLong ? 'rgba(16,216,160,0.2)' : 'rgba(240,71,106,0.2)'}`,
            color: isLong ? '#10D8A0' : '#F0476A',
          }}>
            {isLong ? 'L' : 'S'}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 4 }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)' }}>{p.symbol.replace('USDT', '')}/USDT</span>
              <span className="badge-purple badge" style={{ textTransform: 'capitalize' }}>{p.marketType}</span>
              {p.leverage > 1 && <span className="badge-yellow badge">{p.leverage}x</span>}
              {closed && <span className="badge-muted badge">Closed</span>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              {[
                { l: 'Entry', v: `$${formatPrice(p.entryPrice)}` },
                { l: 'Current', v: `$${formatPrice(p.currentPrice)}` },
                { l: 'Size', v: `$${p.size.toFixed(0)}` },
              ].map(x => (
                <span key={x.l} style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                  {x.l}: <span style={{ fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-text-secondary)' }}>{x.v}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexShrink: 0 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 2 }}>P&L</div>
            <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: pnl >= 0 ? '#10D8A0' : '#F0476A' }}>
              {pnl >= 0 ? '+' : ''}${Math.abs(pnl).toFixed(2)}
            </div>
            <div style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: pct >= 0 ? '#10D8A0' : '#F0476A' }}>
              {formatPercent(pct)}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 2 }}>SL / TP</div>
            <div style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#F0476A' }}>${formatPrice(p.stopLoss)}</div>
            <div style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: '#10D8A0' }}>${formatPrice(p.takeProfit)}</div>
          </div>
        </div>
      </div>

      {/* Reasoning */}
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--color-border-subtle)', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <span style={{ fontSize: 10, color: 'var(--color-text-muted)', flexShrink: 0, marginTop: 1 }}>Agent reasoning:</span>
        <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{p.reasoning}</span>
        <div style={{ display: 'flex', gap: 5, marginLeft: 'auto', flexShrink: 0 }}>
          {p.narrativeTags.map(t => <span key={t} className="badge-purple badge" style={{ fontSize: 9 }}>{t}</span>)}
          <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{timeAgo(p.openedAt)}</span>
        </div>
      </div>
    </motion.div>
  )
}

import { Position } from '@/stores/tradingStore'
import { formatPrice, formatPercent } from '@/lib/utils'

interface Props { position: Position; compact?: boolean }

export default function PositionCard({ position: p, compact }: Props) {
  const isLong = p.side === 'long'
  const pnlPos = p.unrealizedPnl >= 0

  if (compact) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '9px 12px', borderRadius: 9,
        background: 'var(--color-surface-2)',
        border: '1px solid var(--color-border-subtle)',
        transition: 'border-color 0.15s ease',
      }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,110,255,0.25)'}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border-subtle)'}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 26, height: 26, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, fontWeight: 800, flexShrink: 0,
            background: isLong ? 'rgba(16,216,160,0.1)' : 'rgba(240,71,106,0.1)',
            color: isLong ? '#10D8A0' : '#F0476A',
          }}>
            {isLong ? 'L' : 'S'}
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 1 }}>
              {p.symbol.replace('USDT', '')}/USDT
            </div>
            <div style={{ fontSize: 10, color: 'var(--color-text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
              ${formatPrice(p.entryPrice)}
              {p.leverage > 1 && <span style={{ color: '#F5A623', marginLeft: 5 }}>{p.leverage}x</span>}
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: pnlPos ? '#10D8A0' : '#F0476A' }}>
            {pnlPos ? '+' : ''}${Math.abs(p.unrealizedPnl).toFixed(2)}
          </div>
          <div style={{ fontSize: 10, fontFamily: 'JetBrains Mono, monospace', color: pnlPos ? '#10D8A0' : '#F0476A' }}>
            {formatPercent(p.unrealizedPnlPercent)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card" style={{ padding: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 800,
            background: isLong ? 'rgba(16,216,160,0.1)' : 'rgba(240,71,106,0.1)',
            border: `1px solid ${isLong ? 'rgba(16,216,160,0.2)' : 'rgba(240,71,106,0.2)'}`,
            color: isLong ? '#10D8A0' : '#F0476A',
          }}>
            {isLong ? 'L' : 'S'}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)' }}>{p.symbol.replace('USDT', '')}/USDT</div>
            <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 1 }}>
              <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>${formatPrice(p.entryPrice)}</span>
              {p.leverage > 1 && <span style={{ color: '#F5A623', marginLeft: 6 }}>{p.leverage}x perp</span>}
            </div>
          </div>
        </div>
        <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: pnlPos ? '#10D8A0' : '#F0476A' }}>
          {pnlPos ? '+' : ''}${Math.abs(p.unrealizedPnl).toFixed(2)}
        </div>
      </div>
    </div>
  )
}

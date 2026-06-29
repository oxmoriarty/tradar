import { Trade } from '@/stores/tradingStore'
import { formatPrice, formatPercent, timeAgo } from '@/lib/utils'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'

interface Props { trades: Trade[] }

const ACTION_BADGE: Record<string, string> = {
  open: 'badge-green', tp_hit: 'badge-green', sl_hit: 'badge-red',
  close: 'badge-muted', modify: 'badge-muted',
}

export default function RecentTradesTable({ trades }: Props) {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid var(--color-border)' }}>
        <div className="section-header">Recent Trades</div>
        <Link to="/positions" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#7C6EFF', textDecoration: 'none' }}>
          View all <ArrowUpRight size={10} />
        </Link>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
              {['Pair','Side','Type','Action','Price','P&L','When'].map(h => (
                <th key={h} style={{ padding: '8px 14px', textAlign: 'left', fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {trades.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ padding: '36px', textAlign: 'center', fontSize: 13, color: 'var(--color-text-muted)' }}>
                  No trades yet — start the agent to begin
                </td>
              </tr>
            ) : trades.map(t => (
              <tr
                key={t.id}
                style={{ borderBottom: '1px solid var(--color-border-subtle)', transition: 'background 0.1s' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--color-surface-2)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
              >
                <td style={{ padding: '9px 14px', fontSize: 12, fontWeight: 700, color: 'var(--color-text-primary)', whiteSpace: 'nowrap' }}>
                  {t.symbol.replace('USDT', '')}/USDT
                </td>
                <td style={{ padding: '9px 14px' }}>
                  <span className={t.side === 'long' ? 'badge badge-green' : 'badge badge-red'} style={{ textTransform: 'capitalize' }}>{t.side}</span>
                </td>
                <td style={{ padding: '9px 14px' }}>
                  <span className="badge badge-purple" style={{ textTransform: 'capitalize' }}>{t.marketType}</span>
                </td>
                <td style={{ padding: '9px 14px' }}>
                  <span className={`badge ${ACTION_BADGE[t.action] || 'badge-muted'}`} style={{ textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                    {t.action.replace('_', ' ')}
                  </span>
                </td>
                <td style={{ padding: '9px 14px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-text-primary)', whiteSpace: 'nowrap' }}>
                  ${formatPrice(t.price)}
                </td>
                <td style={{ padding: '9px 14px', fontSize: 11, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {t.pnl !== null
                    ? <span style={{ color: t.pnl >= 0 ? '#10D8A0' : '#F0476A' }}>{t.pnl >= 0 ? '+' : ''}${Math.abs(t.pnl).toFixed(2)}</span>
                    : <span style={{ color: 'var(--color-text-muted)' }}>—</span>}
                </td>
                <td style={{ padding: '9px 14px', fontSize: 11, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                  {timeAgo(t.timestamp)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

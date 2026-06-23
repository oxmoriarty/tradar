import clsx from 'clsx'
import { Trade } from '@/stores/tradingStore'
import { formatPrice, formatPercent, timeAgo } from '@/lib/utils'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

interface Props {
  trades: Trade[]
}

export default function RecentTradesTable({ trades }: Props) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="section-header">Recent Trades</div>
        <Link to="/positions" className="flex items-center gap-1 text-2xs text-text-muted hover:text-text-secondary transition-colors">
          View all <ArrowUpRight size={10} />
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              {['Pair', 'Side', 'Type', 'Action', 'Price', 'PnL', 'Time'].map(h => (
                <th key={h} className="px-4 py-2.5 text-left label">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {trades.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-xs text-text-muted">
                  No trades yet — start the agent to begin
                </td>
              </tr>
            ) : (
              trades.map(t => (
                <tr key={t.id} className="border-b border-border/50 hover:bg-border/20 transition-colors">
                  <td className="px-4 py-2.5 text-xs font-medium text-text-primary">
                    {t.symbol.replace('USDT', '')}/USDT
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={clsx('badge text-2xs capitalize', t.side === 'long' ? 'badge-green' : 'badge-red')}>
                      {t.side}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="badge badge-purple text-2xs capitalize">{t.marketType}</span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={clsx('badge text-2xs capitalize', {
                      'badge-green': t.action === 'open' || t.action === 'tp_hit',
                      'badge-red': t.action === 'sl_hit',
                      'badge-muted': t.action === 'close' || t.action === 'modify',
                    })}>
                      {t.action.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs mono text-text-primary">${formatPrice(t.price)}</td>
                  <td className="px-4 py-2.5 text-xs mono font-medium">
                    {t.pnl !== null ? (
                      <span className={t.pnl >= 0 ? 'positive' : 'negative'}>
                        {t.pnl >= 0 ? '+' : ''}${Math.abs(t.pnl).toFixed(2)}
                      </span>
                    ) : <span className="text-text-muted">Pending</span>}
                  </td>
                  <td className="px-4 py-2.5 text-2xs text-text-muted">{timeAgo(t.timestamp)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

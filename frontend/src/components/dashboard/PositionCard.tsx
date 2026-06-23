import clsx from 'clsx'
import { Position } from '@/stores/tradingStore'
import { formatPrice, formatPercent } from '@/lib/utils'

interface Props {
  position: Position
  compact?: boolean
}

export default function PositionCard({ position: p, compact }: Props) {
  const isLong = p.side === 'long'

  if (compact) {
    return (
      <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-background border border-border hover:border-accent/20 transition-colors">
        <div className="flex items-center gap-2.5">
          <div className={clsx(
            'w-6 h-6 rounded flex items-center justify-center text-2xs font-bold shrink-0',
            isLong ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red'
          )}>
            {isLong ? 'L' : 'S'}
          </div>
          <div>
            <div className="text-xs font-medium text-text-primary">{p.symbol.replace('USDT', '')}/USDT</div>
            <div className="text-2xs text-text-muted">
              <span className="mono">${formatPrice(p.entryPrice)}</span>
              {p.leverage > 1 && <span className="ml-1 text-accent-yellow">{p.leverage}x</span>}
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className={clsx('text-xs font-semibold mono', p.unrealizedPnl >= 0 ? 'positive' : 'negative')}>
            {p.unrealizedPnl >= 0 ? '+' : ''}${Math.abs(p.unrealizedPnl).toFixed(2)}
          </div>
          <div className={clsx('text-2xs mono', p.unrealizedPnlPercent >= 0 ? 'positive' : 'negative')}>
            {formatPercent(p.unrealizedPnlPercent)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={clsx(
            'w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold border',
            isLong ? 'bg-accent-green/10 border-accent-green/20 text-accent-green' : 'bg-accent-red/10 border-accent-red/20 text-accent-red'
          )}>
            {isLong ? 'L' : 'S'}
          </div>
          <div>
            <div className="text-sm font-semibold text-text-primary">{p.symbol.replace('USDT', '')}/USDT</div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="badge badge-purple text-2xs capitalize">{p.marketType}</span>
              {p.leverage > 1 && <span className="badge badge-yellow text-2xs">{p.leverage}x</span>}
            </div>
          </div>
        </div>
        <div className={clsx('text-lg font-semibold mono', p.unrealizedPnl >= 0 ? 'positive' : 'negative')}>
          {p.unrealizedPnl >= 0 ? '+' : ''}${Math.abs(p.unrealizedPnl).toFixed(2)}
        </div>
      </div>
    </div>
  )
}

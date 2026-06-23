import { motion } from 'framer-motion'
import { Briefcase, Clock, TrendingUp, TrendingDown, Filter } from 'lucide-react'
import { useTradingStore, Position, Trade } from '@/stores/tradingStore'
import { formatPrice, formatPercent, formatPnl, timeAgo } from '@/lib/utils'
import clsx from 'clsx'
import { useState } from 'react'
import { format } from 'date-fns'

export default function Positions() {
  const { positions, trades, portfolio } = useTradingStore()
  const [tab, setTab] = useState<'open' | 'closed' | 'trades'>('open')

  const openPositions = positions.filter(p => p.status === 'open')
  const closedPositions = positions.filter(p => p.status === 'closed')

  return (
    <div className="p-6 space-y-6 max-w-screen-xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Positions</h1>
          <p className="text-sm text-text-muted mt-0.5">
            {openPositions.length} open · {closedPositions.length} closed · {trades.length} trades
          </p>
        </div>

        {/* PnL Summary */}
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-text-muted">Unrealized</div>
            <div className={clsx('text-sm font-semibold mono', portfolio.unrealizedPnl >= 0 ? 'positive' : 'negative')}>
              {portfolio.unrealizedPnl >= 0 ? '+' : ''}${Math.abs(portfolio.unrealizedPnl).toFixed(2)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-text-muted">Realized</div>
            <div className={clsx('text-sm font-semibold mono', portfolio.realizedPnl >= 0 ? 'positive' : 'negative')}>
              {portfolio.realizedPnl >= 0 ? '+' : ''}${Math.abs(portfolio.realizedPnl).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {(['open', 'closed', 'trades'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={clsx(
              'px-4 py-2 text-sm font-medium capitalize border-b-2 -mb-px transition-colors',
              tab === t
                ? 'border-accent text-accent'
                : 'border-transparent text-text-muted hover:text-text-primary'
            )}
          >
            {t === 'open' ? `Open (${openPositions.length})` :
             t === 'closed' ? `Closed (${closedPositions.length})` :
             `Trade Log (${trades.length})`}
          </button>
        ))}
      </div>

      {/* Open Positions */}
      {tab === 'open' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {openPositions.length === 0 ? (
            <div className="card p-12 text-center">
              <Briefcase size={32} className="text-text-muted mx-auto mb-3" />
              <div className="text-text-secondary text-sm">No open positions</div>
              <div className="text-text-muted text-xs mt-1">The agent will open positions when it finds opportunities</div>
            </div>
          ) : (
            openPositions.map(pos => <PositionRow key={pos.id} position={pos} />)
          )}
        </motion.div>
      )}

      {/* Closed Positions */}
      {tab === 'closed' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
          {closedPositions.length === 0 ? (
            <div className="card p-12 text-center">
              <div className="text-text-secondary text-sm">No closed positions yet</div>
            </div>
          ) : (
            closedPositions.map(pos => <PositionRow key={pos.id} position={pos} closed />)
          )}
        </motion.div>
      )}

      {/* Trade Log */}
      {tab === 'trades' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['Time', 'Pair', 'Action', 'Side', 'Type', 'Price', 'PnL', 'Reasoning'].map(h => (
                    <th key={h} className="px-4 py-3 text-left label">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {trades.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-text-muted text-sm">No trades yet</td></tr>
                ) : (
                  trades.map(trade => (
                    <tr key={trade.id} className="border-b border-border/50 hover:bg-border/20 transition-colors">
                      <td className="px-4 py-3 text-2xs text-text-muted mono whitespace-nowrap">
                        {format(new Date(trade.timestamp), 'HH:mm:ss')}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-text-primary">
                        {trade.symbol.replace('USDT', '')}/USDT
                      </td>
                      <td className="px-4 py-3">
                        <span className={clsx('badge text-2xs capitalize', {
                          'badge-green': trade.action === 'open' || trade.action === 'tp_hit',
                          'badge-red': trade.action === 'sl_hit',
                          'badge-muted': trade.action === 'close' || trade.action === 'modify',
                        })}>
                          {trade.action.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={clsx('badge text-2xs capitalize', trade.side === 'long' ? 'badge-green' : 'badge-red')}>
                          {trade.side}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="badge badge-purple text-2xs capitalize">{trade.marketType}</span>
                      </td>
                      <td className="px-4 py-3 text-xs mono text-text-primary">${formatPrice(trade.price)}</td>
                      <td className="px-4 py-3 text-xs mono font-medium">
                        {trade.pnl !== null ? (
                          <span className={trade.pnl >= 0 ? 'positive' : 'negative'}>
                            {trade.pnl >= 0 ? '+' : ''}${Math.abs(trade.pnl).toFixed(2)}
                            {trade.pnlPercent !== null && ` (${formatPercent(trade.pnlPercent)})`}
                          </span>
                        ) : <span className="text-text-muted">—</span>}
                      </td>
                      <td className="px-4 py-3 text-2xs text-text-muted max-w-xs truncate">{trade.reasoning}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  )
}

function PositionRow({ position: p, closed }: { position: Position; closed?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-4"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={clsx(
            'w-8 h-8 rounded-lg flex items-center justify-center border text-xs font-bold',
            p.side === 'long' ? 'bg-accent-green/10 border-accent-green/20 text-accent-green' : 'bg-accent-red/10 border-accent-red/20 text-accent-red'
          )}>
            {p.side === 'long' ? 'L' : 'S'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-text-primary">{p.symbol.replace('USDT', '')}/USDT</span>
              <span className="badge badge-purple text-2xs capitalize">{p.marketType}</span>
              {p.leverage > 1 && <span className="badge badge-yellow text-2xs">{p.leverage}x</span>}
              {closed && <span className="badge badge-muted text-2xs">Closed</span>}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-2xs text-text-muted">Entry: <span className="mono text-text-secondary">${formatPrice(p.entryPrice)}</span></span>
              <span className="text-2xs text-text-muted">Current: <span className="mono text-text-secondary">${formatPrice(p.currentPrice)}</span></span>
              <span className="text-2xs text-text-muted">Qty: <span className="mono text-text-secondary">{p.quantity.toFixed(6)}</span></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 text-right">
          {/* PnL */}
          <div>
            <div className="text-xs text-text-muted">PnL</div>
            <div className={clsx('text-sm font-semibold mono', p.unrealizedPnl >= 0 ? 'positive' : 'negative')}>
              {p.unrealizedPnl >= 0 ? '+' : ''}${Math.abs(p.unrealizedPnl).toFixed(2)}
            </div>
            <div className={clsx('text-2xs mono', p.unrealizedPnlPercent >= 0 ? 'positive' : 'negative')}>
              {formatPercent(p.unrealizedPnlPercent)}
            </div>
          </div>

          {/* SL/TP */}
          <div>
            <div className="text-xs text-text-muted">SL / TP</div>
            <div className="text-2xs mono text-accent-red">${formatPrice(p.stopLoss)}</div>
            <div className="text-2xs mono text-accent-green">${formatPrice(p.takeProfit)}</div>
          </div>

          {/* Risk */}
          <div>
            <div className="text-xs text-text-muted">Risk</div>
            <div className={clsx('text-sm font-semibold', p.riskScore < 40 ? 'positive' : p.riskScore < 65 ? 'text-accent-yellow' : 'negative')}>
              {p.riskScore}/100
            </div>
          </div>
        </div>
      </div>

      {/* Reasoning */}
      <div className="mt-3 pt-3 border-t border-border/50">
        <div className="flex items-start gap-2">
          <span className="text-2xs text-text-muted shrink-0">Reasoning:</span>
          <span className="text-2xs text-text-secondary">{p.reasoning}</span>
        </div>
        <div className="flex items-center gap-2 mt-2">
          {p.narrativeTags.map(tag => (
            <span key={tag} className="badge badge-purple text-2xs">{tag}</span>
          ))}
          <span className="ml-auto text-2xs text-text-muted">{timeAgo(p.openedAt)}</span>
        </div>
      </div>
    </motion.div>
  )
}

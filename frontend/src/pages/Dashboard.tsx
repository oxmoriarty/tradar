import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Activity, BarChart2, Zap, Clock, Target, Shield } from 'lucide-react'
import { useTradingStore } from '@/stores/tradingStore'
import { useAppStore } from '@/stores/appStore'
import { formatPercent, formatPrice, formatVolume, timeAgo } from '@/lib/utils'
import PortfolioChart from '@/components/charts/PortfolioChart'
import MiniSparkline from '@/components/charts/MiniSparkline'
import AgentStatusCard from '@/components/dashboard/AgentStatusCard'
import PositionCard from '@/components/dashboard/PositionCard'
import RecentTradesTable from '@/components/dashboard/RecentTradesTable'
import NarrativeHeatmap from '@/components/dashboard/NarrativeHeatmap'
import clsx from 'clsx'

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
}

export default function Dashboard() {
  const { portfolio, positions, trades, agentLogs, marketData, narratives, lastCycleAt } = useTradingStore()
  const { agentStatus, paperTrading } = useAppStore()
  const openPositions = positions.filter(p => p.status === 'open')
  const recentTrades = trades.slice(0, 5)
  const btc = marketData['BTCUSDT']
  const eth = marketData['ETHUSDT']
  const sol = marketData['SOLUSDT']

  const stats = [
    {
      label: 'Portfolio Value',
      value: `$${portfolio.totalValue.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sub: formatPercent(portfolio.totalPnlPercent),
      positive: portfolio.totalPnlPercent >= 0,
      icon: TrendingUp,
    },
    {
      label: 'Unrealized PnL',
      value: `${portfolio.unrealizedPnl >= 0 ? '+' : ''}$${Math.abs(portfolio.unrealizedPnl).toFixed(2)}`,
      sub: `${openPositions.length} open positions`,
      positive: portfolio.unrealizedPnl >= 0,
      icon: Activity,
    },
    {
      label: 'Realized PnL',
      value: `${portfolio.realizedPnl >= 0 ? '+' : ''}$${Math.abs(portfolio.realizedPnl).toFixed(2)}`,
      sub: `${portfolio.totalTrades} total trades`,
      positive: portfolio.realizedPnl >= 0,
      icon: BarChart2,
    },
    {
      label: 'Win Rate',
      value: `${portfolio.winRate.toFixed(1)}%`,
      sub: `Sharpe: ${portfolio.sharpeRatio.toFixed(2)}`,
      positive: portfolio.winRate >= 50,
      icon: Target,
    },
  ]

  return (
    <div className="p-6 space-y-6 max-w-screen-2xl mx-auto">
      {/* Header */}
      <motion.div {...fadeUp} className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text-primary">Dashboard</h1>
          <p className="text-sm text-text-muted mt-0.5">
            {lastCycleAt ? `Last updated ${timeAgo(lastCycleAt)}` : 'Waiting for agent to start'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {paperTrading && <span className="badge badge-yellow">Paper Trading</span>}
          <span className={clsx(
            'badge',
            agentStatus === 'running' ? 'badge-green' : agentStatus === 'paused' ? 'badge-yellow' : 'badge-muted'
          )}>
            <span className={clsx('w-1.5 h-1.5 rounded-full', agentStatus === 'running' ? 'bg-accent-green animate-pulse' : 'bg-current')} />
            {agentStatus === 'running' ? 'Agent Live' : agentStatus === 'paused' ? 'Paused' : 'Idle'}
          </span>
        </div>
      </motion.div>

      {/* Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {stats.map((stat, i) => (
          <div key={stat.label} className="card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="label">{stat.label}</span>
              <stat.icon size={14} className="text-text-muted" />
            </div>
            <div>
              <div className={clsx('text-xl font-semibold mono tabular-nums', stat.positive ? 'text-text-primary' : 'negative')}>
                {stat.value}
              </div>
              <div className={clsx('text-xs mt-0.5 mono', stat.positive ? 'positive' : stat.sub.includes('open') || stat.sub.includes('trades') ? 'text-text-muted' : 'negative')}>
                {stat.sub}
              </div>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Portfolio Chart - 2 cols */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="xl:col-span-2"
        >
          <PortfolioChart />
        </motion.div>

        {/* Agent Status */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <AgentStatusCard />
        </motion.div>
      </div>

      {/* Markets Snapshot */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="card p-4"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="section-header">
            <BarChart2 size={12} />
            Market Overview
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[btc && { ...btc, displaySymbol: 'BTC' }, eth && { ...eth, displaySymbol: 'ETH' }, sol && { ...sol, displaySymbol: 'SOL' }]
            .filter(Boolean).map((m: any) => (
            <div key={m.symbol} className="bg-background rounded-lg p-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-text-primary">{m.displaySymbol}/USDT</div>
                <div className="text-lg font-semibold mono text-text-primary mt-0.5">
                  ${formatPrice(m.price)}
                </div>
                <div className={clsx('text-xs mono font-medium', m.change24hPercent >= 0 ? 'positive' : 'negative')}>
                  {formatPercent(m.change24hPercent)}
                </div>
              </div>
              <div className="text-right">
                <MiniSparkline positive={m.change24hPercent >= 0} />
                <div className="text-2xs text-text-muted mt-1">{formatVolume(m.volume24h)}</div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Open Positions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="card p-4"
        >
          <div className="section-header mb-4">
            <Shield size={12} />
            Open Positions
            <span className="ml-auto badge badge-purple">{openPositions.length}</span>
          </div>
          {openPositions.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-text-muted text-sm">No open positions</div>
              <div className="text-text-muted text-xs mt-1">Agent will open positions when opportunities arise</div>
            </div>
          ) : (
            <div className="space-y-2">
              {openPositions.slice(0, 4).map(pos => (
                <PositionCard key={pos.id} position={pos} compact />
              ))}
            </div>
          )}
        </motion.div>

        {/* Narrative Heatmap */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          <NarrativeHeatmap />
        </motion.div>
      </div>

      {/* Recent Trades */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        <RecentTradesTable trades={recentTrades} />
      </motion.div>
    </div>
  )
}

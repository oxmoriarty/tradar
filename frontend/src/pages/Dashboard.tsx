import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Activity, BarChart2, Target, Shield, ArrowUpRight } from 'lucide-react'
import { useTradingStore } from '@/stores/tradingStore'
import { useAppStore } from '@/stores/appStore'
import { formatPercent, formatPrice, formatVolume, timeAgo } from '@/lib/utils'
import PortfolioChart from '@/components/charts/PortfolioChart'
import MiniSparkline from '@/components/charts/MiniSparkline'
import AgentStatusCard from '@/components/dashboard/AgentStatusCard'
import PositionCard from '@/components/dashboard/PositionCard'
import RecentTradesTable from '@/components/dashboard/RecentTradesTable'
import NarrativeHeatmap from '@/components/dashboard/NarrativeHeatmap'
import { Link } from 'react-router-dom'

const stagger = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] },
})

export default function Dashboard() {
  const { portfolio, positions, trades, marketData, lastCycleAt } = useTradingStore()
  const { agentStatus } = useAppStore()
  const openPositions = positions.filter(p => p.status === 'open')

  // Safe access — data may not be loaded yet
  const btc = marketData['BTCUSDT'] ?? null
  const eth = marketData['ETHUSDT'] ?? null
  const sol = marketData['SOLUSDT'] ?? null
  const bnb = marketData['BNBUSDT'] ?? null

  const stats = [
    {
      label: 'Portfolio Value',
      value: `$${(portfolio.totalValue ?? 10000).toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      sub: `${(portfolio.totalPnlPercent ?? 0) >= 0 ? '+' : ''}${(portfolio.totalPnlPercent ?? 0).toFixed(2)}% all time`,
      positive: (portfolio.totalPnlPercent ?? 0) >= 0,
      icon: TrendingUp,
    },
    {
      label: 'Unrealized P&L',
      value: `${(portfolio.unrealizedPnl ?? 0) >= 0 ? '+' : ''}$${Math.abs(portfolio.unrealizedPnl ?? 0).toFixed(2)}`,
      sub: `${openPositions.length} open position${openPositions.length !== 1 ? 's' : ''}`,
      positive: (portfolio.unrealizedPnl ?? 0) >= 0,
      neutral: (portfolio.unrealizedPnl ?? 0) === 0,
      icon: Activity,
    },
    {
      label: 'Realized P&L',
      value: `${(portfolio.realizedPnl ?? 0) >= 0 ? '+' : ''}$${Math.abs(portfolio.realizedPnl ?? 0).toFixed(2)}`,
      sub: `from ${portfolio.totalTrades ?? 0} trade${(portfolio.totalTrades ?? 0) !== 1 ? 's' : ''}`,
      positive: (portfolio.realizedPnl ?? 0) >= 0,
      neutral: (portfolio.realizedPnl ?? 0) === 0,
      icon: BarChart2,
    },
    {
      label: 'Win Rate',
      value: `${(portfolio.winRate ?? 0).toFixed(1)}%`,
      sub: `Sharpe ${(portfolio.sharpeRatio ?? 0).toFixed(2)}`,
      positive: (portfolio.winRate ?? 0) >= 50,
      neutral: (portfolio.totalTrades ?? 0) === 0,
      icon: Target,
    },
  ]

  const marketItems = [btc, eth, sol, bnb]
    .filter(Boolean)
    .map((m, i) => ({ ...m!, sym: ['BTC','ETH','SOL','BNB'][i] }))

  return (
    <div style={{ padding: 24, maxWidth: 1600, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <motion.div {...stagger(0)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 650, color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>Dashboard</h1>
          <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
            {lastCycleAt ? `Updated ${timeAgo(lastCycleAt)}` : 'Start the agent to begin monitoring'}
          </p>
        </div>
      </motion.div>

      {/* KPI cards */}
      <motion.div {...stagger(1)} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>{s.label}</span>
              <s.icon size={13} color="var(--color-text-muted)" />
            </div>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', letterSpacing: '-0.03em', color: s.neutral ? 'var(--color-text-primary)' : s.positive ? 'var(--color-text-primary)' : '#F0476A', marginBottom: 4 }}>
              {s.value}
            </div>
            <div style={{ fontSize: 11, fontFamily: 'JetBrains Mono, monospace', color: s.neutral ? 'var(--color-text-muted)' : s.positive ? '#10D8A0' : '#F0476A' }}>
              {s.sub}
            </div>
          </div>
        ))}
      </motion.div>

      {/* Chart + Agent */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16, minHeight: 280 }}>
        <motion.div {...stagger(2)} style={{ minHeight: 280 }}>
          <PortfolioChart />
        </motion.div>
        <motion.div {...stagger(3)}>
          <AgentStatusCard />
        </motion.div>
      </div>

      {/* Markets snapshot */}
      <motion.div {...stagger(4)} className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div className="section-header"><BarChart2 size={11} />Market Overview</div>
          <Link to="/markets" style={{ fontSize: 11, color: '#7C6EFF', display: 'flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}>
            All markets <ArrowUpRight size={10} />
          </Link>
        </div>
        {marketItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--color-text-muted)', fontSize: 12 }}>
            Loading market data…
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            {marketItems.map((m) => (
              <div key={m.symbol} style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border-subtle)', borderRadius: 10, padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-secondary)', letterSpacing: '0.02em', marginBottom: 4 }}>{m.sym}/USDT</div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '-0.02em', marginBottom: 2 }}>
                    ${formatPrice(m.price)}
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', color: m.change24hPercent >= 0 ? '#10D8A0' : '#F0476A' }}>
                    {formatPercent(m.change24hPercent)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <MiniSparkline positive={m.change24hPercent >= 0} />
                  <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 4, fontFamily: 'JetBrains Mono, monospace' }}>
                    {formatVolume(m.volume24h)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Positions + Narratives */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <motion.div {...stagger(5)} className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div className="section-header"><Shield size={11} />Open Positions</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="badge-purple badge">{openPositions.length}</span>
              <Link to="/positions" style={{ fontSize: 11, color: '#7C6EFF', display: 'flex', alignItems: 'center', gap: 3, textDecoration: 'none' }}>
                View all <ArrowUpRight size={10} />
              </Link>
            </div>
          </div>
          {openPositions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
              <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>No open positions</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>Agent opens positions when high-confidence opportunities arise</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {openPositions.slice(0, 4).map(pos => <PositionCard key={pos.id} position={pos} compact />)}
            </div>
          )}
        </motion.div>
        <motion.div {...stagger(6)}>
          <NarrativeHeatmap />
        </motion.div>
      </div>

      {/* Recent Trades */}
      <motion.div {...stagger(7)}>
        <RecentTradesTable trades={trades.slice(0, 8)} />
      </motion.div>
    </div>
  )
}

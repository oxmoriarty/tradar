import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, TrendingDown, Minus, Search, Filter } from 'lucide-react'
import { useTradingStore } from '@/stores/tradingStore'
import { formatPrice, formatPercent, formatVolume } from '@/lib/utils'
import clsx from 'clsx'
import { useState } from 'react'
import PriceChart from '@/components/charts/PriceChart'

const SYMBOL_NAMES: Record<string, string> = {
  BTCUSDT: 'Bitcoin', ETHUSDT: 'Ethereum', SOLUSDT: 'Solana',
  BNBUSDT: 'BNB', DOGEUSDT: 'Dogecoin', ADAUSDT: 'Cardano',
  AVAXUSDT: 'Avalanche', LINKUSDT: 'Chainlink',
}

const SIGNAL_LABELS: Record<string, string> = {
  strong_buy: 'Strong Buy', buy: 'Buy', neutral: 'Neutral',
  sell: 'Sell', strong_sell: 'Strong Sell',
}

const SIGNAL_STYLES: Record<string, string> = {
  strong_buy: 'badge-green', buy: 'text-accent-green bg-accent-green/10 border border-accent-green/20',
  neutral: 'badge-muted', sell: 'text-accent-red bg-accent-red/10 border border-accent-red/20',
  strong_sell: 'badge-red',
}

export default function Markets() {
  const { marketData } = useTradingStore()
  const [search, setSearch] = useState('')
  const [selectedSymbol, setSelectedSymbol] = useState('BTCUSDT')
  const [sortBy, setSortBy] = useState<'change' | 'volume' | 'price'>('change')

  const markets = Object.values(marketData)
    .filter(m => !search || m.symbol.toLowerCase().includes(search.toLowerCase()) || SYMBOL_NAMES[m.symbol]?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'change') return Math.abs(b.change24hPercent) - Math.abs(a.change24hPercent)
      if (sortBy === 'volume') return b.volume24h - a.volume24h
      return b.price - a.price
    })

  const selected = marketData[selectedSymbol]

  return (
    <div className="h-full flex overflow-hidden">
      {/* Market List */}
      <div className="w-80 border-r border-border flex flex-col shrink-0">
        <div className="p-4 border-b border-border">
          <h1 className="text-sm font-semibold text-text-primary mb-3">Markets</h1>
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search markets..."
              className="input pl-8 text-xs h-8"
            />
          </div>
          <div className="flex items-center gap-1 mt-2">
            {(['change', 'volume', 'price'] as const).map(s => (
              <button
                key={s}
                onClick={() => setSortBy(s)}
                className={clsx(
                  'px-2 py-1 rounded text-2xs font-medium capitalize transition-all flex-1',
                  sortBy === s ? 'bg-accent/10 text-accent border border-accent/20' : 'text-text-muted hover:text-text-secondary'
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {markets.map(m => (
            <button
              key={m.symbol}
              onClick={() => setSelectedSymbol(m.symbol)}
              className={clsx(
                'w-full flex items-center justify-between px-4 py-3 text-left border-b border-border/50 hover:bg-border/30 transition-colors',
                selectedSymbol === m.symbol && 'bg-accent/5 border-l-2 border-l-accent'
              )}
            >
              <div>
                <div className="text-xs font-semibold text-text-primary">{m.symbol.replace('USDT', '')}</div>
                <div className="text-2xs text-text-muted mt-0.5">{SYMBOL_NAMES[m.symbol] || m.symbol}</div>
              </div>
              <div className="text-right">
                <div className="text-xs font-semibold mono text-text-primary">${formatPrice(m.price)}</div>
                <div className={clsx('text-2xs mono font-medium', m.change24hPercent >= 0 ? 'positive' : 'negative')}>
                  {formatPercent(m.change24hPercent)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Market Detail */}
      <div className="flex-1 overflow-y-auto p-6">
        {selected ? (
          <motion.div
            key={selectedSymbol}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Symbol Header */}
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-semibold text-text-primary">
                    {selected.symbol.replace('USDT', '')}/USDT
                  </h2>
                  {selected.technicalSignal && (
                    <span className={clsx('badge text-xs', SIGNAL_STYLES[selected.technicalSignal])}>
                      {SIGNAL_LABELS[selected.technicalSignal]}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-3xl font-bold mono text-text-primary">
                    ${formatPrice(selected.price)}
                  </span>
                  <div className={clsx('flex items-center gap-1', selected.change24hPercent >= 0 ? 'positive' : 'negative')}>
                    {selected.change24hPercent >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    <span className="text-lg font-semibold mono">{formatPercent(selected.change24hPercent)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: '24H High', value: `$${formatPrice(selected.high24h)}`, positive: true },
                { label: '24H Low', value: `$${formatPrice(selected.low24h)}`, positive: false },
                { label: '24H Volume', value: formatVolume(selected.volume24h), neutral: true },
                { label: 'Open Interest', value: selected.openInterest ? formatVolume(selected.openInterest) : '—', neutral: true },
                { label: 'Funding Rate', value: selected.fundingRate !== undefined ? `${(selected.fundingRate * 100).toFixed(4)}%` : '—', positive: (selected.fundingRate || 0) < 0 },
                { label: 'Sentiment', value: `${(selected.sentiment || 0).toFixed(0)}/100`, neutral: true },
                { label: 'Change 24H', value: formatPercent(selected.change24hPercent), positive: selected.change24hPercent >= 0 },
                { label: 'Signal', value: SIGNAL_LABELS[selected.technicalSignal || 'neutral'] || 'Neutral', neutral: true },
              ].map(s => (
                <div key={s.label} className="card p-3">
                  <div className="label mb-1.5">{s.label}</div>
                  <div className={clsx('text-sm font-semibold mono', s.neutral ? 'text-text-primary' : s.positive ? 'positive' : 'negative')}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Chart */}
            <div className="card p-4">
              <div className="section-header mb-4">
                <BarChart3 size={12} />
                Price Action — {selected.symbol.replace('USDT', '')}/USDT
              </div>
              <PriceChart symbol={selectedSymbol} />
            </div>

            {/* Narratives */}
            {selected.narrative && selected.narrative.length > 0 && (
              <div className="card p-4">
                <div className="section-header mb-3">Narrative Tags</div>
                <div className="flex flex-wrap gap-2">
                  {selected.narrative.map(n => (
                    <span key={n} className="badge badge-purple">{n}</span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <div className="flex items-center justify-center h-full text-text-muted text-sm">
            Select a market to view details
          </div>
        )}
      </div>
    </div>
  )
}

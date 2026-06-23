import { motion } from 'framer-motion'
import { Bell, Activity, ChevronDown } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { useTradingStore } from '@/stores/tradingStore'
import { useState } from 'react'
import clsx from 'clsx'
import { format } from 'date-fns'

export default function Topbar() {
  const { agentStatus, paperTrading } = useAppStore()
  const { marketData, lastCycleAt } = useTradingStore()
  const [showNotifs, setShowNotifs] = useState(false)

  const btc = marketData['BTCUSDT']
  const eth = marketData['ETHUSDT']

  const tickerItems = [
    btc && { symbol: 'BTC', price: btc.price, change: btc.change24hPercent },
    eth && { symbol: 'ETH', price: eth.price, change: eth.change24hPercent },
    ...Object.values(marketData)
      .filter(m => !['BTCUSDT', 'ETHUSDT'].includes(m.symbol))
      .slice(0, 5)
      .map(m => ({ symbol: m.symbol.replace('USDT', ''), price: m.price, change: m.change24hPercent })),
  ].filter(Boolean) as { symbol: string; price: number; change: number }[]

  return (
    <div className="h-12 border-b border-border flex items-center justify-between px-4 bg-surface/50 backdrop-blur-sm shrink-0">
      {/* Ticker */}
      <div className="flex-1 overflow-hidden mr-4">
        {tickerItems.length > 0 && (
          <div className="flex items-center gap-6 animate-ticker" style={{ willChange: 'transform' }}>
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <div key={i} className="flex items-center gap-2 whitespace-nowrap shrink-0">
                <span className="text-2xs font-medium text-text-secondary mono">{item.symbol}</span>
                <span className="text-2xs font-semibold text-text-primary mono">
                  ${item.price?.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <span className={clsx('text-2xs font-medium mono', item.change >= 0 ? 'positive' : 'negative')}>
                  {item.change >= 0 ? '+' : ''}{item.change?.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3 shrink-0">
        {lastCycleAt && (
          <span className="text-2xs text-text-muted hidden md:block">
            Last cycle {format(new Date(lastCycleAt), 'HH:mm:ss')}
          </span>
        )}

        {paperTrading && (
          <div className="badge badge-yellow">
            <Activity size={9} />
            Paper Trading
          </div>
        )}

        <div className={clsx(
          'flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-2xs font-medium',
          agentStatus === 'running'
            ? 'bg-accent-green/10 border-accent-green/20 text-accent-green'
            : agentStatus === 'paused'
              ? 'bg-accent-yellow/10 border-accent-yellow/20 text-accent-yellow'
              : agentStatus === 'error'
                ? 'bg-accent-red/10 border-accent-red/20 text-accent-red'
                : 'bg-border border-border-subtle text-text-muted'
        )}>
          <span className={clsx(
            'w-1.5 h-1.5 rounded-full',
            agentStatus === 'running' ? 'bg-accent-green animate-pulse' : 'bg-current'
          )} />
          {agentStatus === 'running' ? 'Live' : agentStatus === 'paused' ? 'Paused' : agentStatus === 'error' ? 'Error' : 'Idle'}
        </div>

        <button className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-text-muted hover:text-text-primary hover:border-accent/30 transition-all relative">
          <Bell size={14} />
        </button>
      </div>
    </div>
  )
}

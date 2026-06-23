import { useMemo, useEffect, useState } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useTradingStore } from '@/stores/tradingStore'
import { TrendingUp } from 'lucide-react'
import clsx from 'clsx'

type TimeRange = '1H' | '4H' | '1D' | '1W' | 'All'

function generatePortfolioHistory(baseValue: number, currentValue: number, points: number) {
  const data = []
  const now = Date.now()
  for (let i = points; i >= 0; i--) {
    const t = now - i * (3600000 / points * 4)
    const progress = 1 - i / points
    const trend = baseValue + (currentValue - baseValue) * progress
    const noise = (Math.random() - 0.5) * 80
    data.push({
      time: new Date(t).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
      value: Math.max(9000, trend + noise),
    })
  }
  return data
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  const val = payload[0]?.value as number
  return (
    <div className="glass glass-border rounded-lg px-3 py-2 shadow-xl">
      <div className="text-xs text-text-muted">{payload[0]?.payload?.time}</div>
      <div className="text-sm font-semibold mono text-text-primary mt-0.5">
        ${val?.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
    </div>
  )
}

export default function PortfolioChart() {
  const { portfolio } = useTradingStore()
  const [range, setRange] = useState<TimeRange>('All')
  const [history, setHistory] = useState(() => generatePortfolioHistory(10000, portfolio.totalValue, 50))

  useEffect(() => {
    setHistory(prev => {
      const now = Date.now()
      const newPoint = {
        time: new Date(now).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
        value: portfolio.totalValue,
      }
      return [...prev.slice(-99), newPoint]
    })
  }, [portfolio.totalValue])

  const isPositive = portfolio.totalPnlPercent >= 0
  const strokeColor = isPositive ? '#00D4AA' : '#FF4D6A'
  const fillId = isPositive ? 'greenGradient' : 'redGradient'

  return (
    <div className="card p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="section-header">
          <TrendingUp size={12} />
          Portfolio Performance
        </div>
        <div className="flex items-center gap-1">
          {(['1H', '4H', '1D', '1W', 'All'] as TimeRange[]).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={clsx(
                'px-2 py-0.5 rounded text-2xs font-medium transition-all',
                range === r ? 'bg-accent/10 text-accent' : 'text-text-muted hover:text-text-secondary'
              )}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-end gap-3 mb-4">
        <span className="text-2xl font-semibold mono text-text-primary">
          ${portfolio.totalValue.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
        <span className={clsx('text-sm font-medium mono mb-0.5', isPositive ? 'positive' : 'negative')}>
          {isPositive ? '+' : ''}{portfolio.totalPnlPercent.toFixed(2)}%
        </span>
        <span className={clsx('text-sm text-text-muted mb-0.5 mono')}>
          {isPositive ? '+' : ''}${(portfolio.totalValue - 10000).toFixed(2)}
        </span>
      </div>

      <div className="flex-1 min-h-[140px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00D4AA" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#00D4AA" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF4D6A" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#FF4D6A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E1E2E" vertical={false} />
            <XAxis
              dataKey="time"
              tick={{ fill: '#4A4A6A', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: '#4A4A6A', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={v => `$${(v / 1000).toFixed(1)}k`}
              width={45}
              domain={['auto', 'auto']}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke={strokeColor}
              strokeWidth={1.5}
              fill={`url(#${fillId})`}
              dot={false}
              activeDot={{ r: 3, fill: strokeColor, strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

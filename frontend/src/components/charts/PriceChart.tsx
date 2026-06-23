import { useState, useEffect, useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useTradingStore } from '@/stores/tradingStore'

interface Props {
  symbol: string
}

function generatePriceHistory(basePrice: number, points = 60) {
  const data = []
  let price = basePrice * 0.96
  const now = Date.now()
  for (let i = points; i >= 0; i--) {
    price = price * (1 + (Math.random() - 0.485) * 0.008)
    data.push({
      time: new Date(now - i * 900000).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
      price: parseFloat(price.toFixed(price > 100 ? 2 : 6)),
      volume: Math.random() * 1e9 + 1e8,
    })
  }
  return data
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass glass-border rounded-lg px-3 py-2 shadow-xl">
      <div className="text-2xs text-text-muted">{payload[0]?.payload?.time}</div>
      <div className="text-sm font-semibold mono text-text-primary mt-0.5">
        ${payload[0]?.value?.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
      </div>
    </div>
  )
}

export default function PriceChart({ symbol }: Props) {
  const { marketData } = useTradingStore()
  const currentPrice = marketData[symbol]?.price || 0
  const isPositive = (marketData[symbol]?.change24hPercent || 0) >= 0

  const history = useMemo(() => generatePriceHistory(currentPrice || 100), [symbol])

  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={history} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={`priceGrad-${symbol}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={isPositive ? '#00D4AA' : '#FF4D6A'} stopOpacity={0.12} />
              <stop offset="95%" stopColor={isPositive ? '#00D4AA' : '#FF4D6A'} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1E1E2E" vertical={false} />
          <XAxis dataKey="time" tick={{ fill: '#4A4A6A', fontSize: 10 }} axisLine={false} tickLine={false} interval={9} />
          <YAxis tick={{ fill: '#4A4A6A', fontSize: 10 }} axisLine={false} tickLine={false} domain={['auto', 'auto']} width={60}
            tickFormatter={v => v > 100 ? `$${v.toFixed(0)}` : `$${v.toFixed(4)}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone" dataKey="price"
            stroke={isPositive ? '#00D4AA' : '#FF4D6A'}
            strokeWidth={1.5}
            fill={`url(#priceGrad-${symbol})`}
            dot={false}
            activeDot={{ r: 3, fill: isPositive ? '#00D4AA' : '#FF4D6A', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

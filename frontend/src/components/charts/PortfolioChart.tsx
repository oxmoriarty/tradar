import { useState, useEffect, useRef, useMemo } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { useTradingStore } from '@/stores/tradingStore'
import { TrendingUp, TrendingDown } from 'lucide-react'
import clsx from 'clsx'

type TimeRange = '1H' | '4H' | '1D' | '1W' | 'All'

const RANGE_POINTS: Record<TimeRange, number> = {
  '1H': 12, '4H': 24, '1D': 48, '1W': 84, 'All': 120,
}
const RANGE_INTERVAL_MS: Record<TimeRange, number> = {
  '1H': 5 * 60_000, '4H': 10 * 60_000, '1D': 30 * 60_000, '1W': 120 * 60_000, 'All': 240 * 60_000,
}

function buildHistory(base: number, current: number, points: number, intervalMs: number) {
  const now = Date.now()
  const result = []
  let price = base * (0.97 + Math.random() * 0.02)
  for (let i = points; i >= 0; i--) {
    const t = now - i * intervalMs
    const progress = 1 - i / points
    const mean = base + (current - base) * progress
    const volatility = Math.abs(current - base) * 0.15
    price = price + (mean - price) * 0.08 + (Math.random() - 0.5) * volatility
    result.push({
      time: new Date(t).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
      date: new Date(t).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      value: Math.max(price, base * 0.7),
      ts: t,
    })
  }
  return result
}

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  const v = payload[0]?.value as number
  const d = payload[0]?.payload
  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 8,
      padding: '8px 12px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
    }}>
      <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 3 }}>
        {d?.date ? `${d.date} · ${d.time}` : d?.time}
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '-0.02em' }}>
        ${v?.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </div>
    </div>
  )
}

export default function PortfolioChart() {
  const { portfolio } = useTradingStore()
  const [range, setRange] = useState<TimeRange>('All')
  const historiesRef = useRef<Record<TimeRange, ReturnType<typeof buildHistory>>>({} as any)
  const [tick, setTick] = useState(0)

  // Build a separate history for each range (once, then append live)
  useEffect(() => {
    const BASE = 10000
    ;(['1H','4H','1D','1W','All'] as TimeRange[]).forEach(r => {
      if (!historiesRef.current[r]) {
        historiesRef.current[r] = buildHistory(BASE, portfolio.totalValue, RANGE_POINTS[r], RANGE_INTERVAL_MS[r])
      }
    })
    setTick(t => t + 1)
  }, [])

  // Append live point every portfolio update
  useEffect(() => {
    const now = Date.now()
    const point = {
      time: new Date(now).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
      date: new Date(now).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      value: portfolio.totalValue,
      ts: now,
    }
    ;(['1H','4H','1D','1W','All'] as TimeRange[]).forEach(r => {
      if (!historiesRef.current[r]) return
      const maxPts = RANGE_POINTS[r] + 40
      historiesRef.current[r] = [...historiesRef.current[r].slice(-maxPts), point]
    })
    setTick(t => t + 1)
  }, [portfolio.totalValue])

  const data = historiesRef.current[range] || []
  const BASE = 10000
  const isPositive = portfolio.totalPnlPercent >= 0
  const stroke = isPositive ? '#10D8A0' : '#F0476A'
  const gradId = isPositive ? 'pg' : 'pr'

  const pnlAbs = portfolio.totalValue - BASE

  return (
    <div className="card" style={{ padding: 20, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 6 }}>
            Portfolio Value
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{ fontSize: 26, fontWeight: 700, color: 'var(--color-text-primary)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '-0.03em' }}>
              ${portfolio.totalValue.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {isPositive ? <TrendingUp size={13} color="#10D8A0" /> : <TrendingDown size={13} color="#F0476A" />}
              <span style={{ fontSize: 13, fontWeight: 600, color: stroke, fontFamily: 'JetBrains Mono, monospace' }}>
                {isPositive ? '+' : ''}{portfolio.totalPnlPercent.toFixed(2)}%
              </span>
              <span style={{ fontSize: 12, color: 'var(--color-text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>
                ({isPositive ? '+' : ''}${pnlAbs.toFixed(2)})
              </span>
            </div>
          </div>
        </div>

        {/* Range selector */}
        <div style={{ display: 'flex', gap: 2, background: 'var(--color-surface-2)', padding: 3, borderRadius: 8, border: '1px solid var(--color-border)' }}>
          {(['1H','4H','1D','1W','All'] as TimeRange[]).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              style={{
                padding: '3px 9px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                cursor: 'pointer', border: 'none', transition: 'all 0.15s ease',
                background: range === r ? '#7C6EFF' : 'transparent',
                color: range === r ? '#fff' : 'var(--color-text-muted)',
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div style={{ flex: 1, minHeight: 150 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"  stopColor="#10D8A0" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#10D8A0" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="pr" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"  stopColor="#F0476A" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#F0476A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              tick={{ fill: 'var(--color-text-muted)', fontSize: 9 }}
              axisLine={false} tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: 'var(--color-text-muted)', fontSize: 9 }}
              axisLine={false} tickLine={false}
              tickFormatter={v => `$${(v/1000).toFixed(1)}k`}
              width={42} domain={['auto','auto']}
            />
            <ReferenceLine y={BASE} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone" dataKey="value"
              stroke={stroke} strokeWidth={1.5}
              fill={`url(#${gradId})`}
              dot={false}
              activeDot={{ r: 3, fill: stroke, strokeWidth: 0 }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

import { useEffect, useState, useRef } from 'react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { formatPrice } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'

interface Props {
  symbol: string
  days?: number
}

interface Bar { ts: number; open: number; high: number; low: number; close: number; volume: number }
interface ChartPoint { time: string; price: number; ts: number }

const BACKEND = 'http://localhost:4000'

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null
  const p = payload[0]?.payload as ChartPoint
  return (
    <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 8, padding: '8px 12px', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
      <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 3 }}>{p?.time}</div>
      <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-text-primary)' }}>
        ${formatPrice(payload[0]?.value ?? 0)}
      </div>
    </div>
  )
}

export default function PriceChart({ symbol, days = 7 }: Props) {
  const [data, setData] = useState<ChartPoint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const { token } = useAuthStore()

  const fetchCandles = async () => {
    if (!token) return
    try {
      const res = await fetch(`${BACKEND}/api/market/candles/${symbol}?days=${days}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      if (!json.candles?.length) throw new Error('No data')

      const points: ChartPoint[] = (json.candles as Bar[]).map(b => ({
        ts: b.ts,
        price: b.close,
        time: new Date(b.ts).toLocaleDateString('en', { month: 'short', day: 'numeric' }) +
              ' ' + new Date(b.ts).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }),
      }))
      setData(points)
      setError(false)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setLoading(true)
    setData([])
    setError(false)
    fetchCandles()

    // Refresh chart every 5 minutes
    intervalRef.current = setInterval(fetchCandles, 5 * 60_000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [symbol, days, token])

  if (loading) {
    return (
      <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
          {[0,1,2].map(i => (
            <div key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: '#7C6EFF', opacity: 0.6, animation: `pulse ${1 + i * 0.2}s ease-in-out infinite` }} />
          ))}
        </div>
      </div>
    )
  }

  if (error || !data.length) {
    return (
      <div style={{ height: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Chart unavailable</div>
        <button
          onClick={() => { setLoading(true); setError(false); fetchCandles() }}
          style={{ fontSize: 11, color: '#7C6EFF', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
        >
          Retry
        </button>
      </div>
    )
  }

  const first = data[0]?.price ?? 0
  const last  = data[data.length - 1]?.price ?? 0
  const isPos = last >= first
  const stroke = isPos ? '#10D8A0' : '#F0476A'
  const gradId = `cg_${symbol.replace(/\W/g, '_')}`

  return (
    <div style={{ height: 200 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor={stroke} stopOpacity={0.18} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="time"
            tick={{ fill: 'var(--color-text-muted)', fontSize: 9 }}
            axisLine={false} tickLine={false}
            interval={Math.floor(data.length / 6)}
            tickFormatter={v => v.split(' ')[0]}
          />
          <YAxis
            tick={{ fill: 'var(--color-text-muted)', fontSize: 9 }}
            axisLine={false} tickLine={false}
            domain={['auto', 'auto']} width={60}
            tickFormatter={v => `$${formatPrice(v)}`}
          />
          {first > 0 && <ReferenceLine y={first} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />}
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone" dataKey="price"
            stroke={stroke} strokeWidth={1.5}
            fill={`url(#${gradId})`} dot={false}
            activeDot={{ r: 3, fill: stroke, strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

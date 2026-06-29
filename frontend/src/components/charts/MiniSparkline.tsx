import { useMemo } from 'react'

interface Props { positive: boolean; points?: number; width?: number; height?: number }

export default function MiniSparkline({ positive, points = 20, width = 68, height = 28 }: Props) {
  const data = useMemo(() => {
    const base = 50
    const arr = [base]
    for (let i = 1; i < points; i++) {
      const trend = positive ? 0.35 : -0.35
      arr.push(arr[i - 1] + (Math.random() - 0.5 + trend) * 3.5)
    }
    return arr
  }, [positive, points])

  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1

  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 4) - 2
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')

  const lastX = width
  const lastY = height - ((data[data.length - 1] - min) / range) * (height - 4) - 2
  const firstY = height - ((data[0] - min) / range) * (height - 4) - 2
  const fillPts = `0,${firstY} ${pts} ${lastX},${lastY} ${lastX},${height} 0,${height}`

  const stroke = positive ? '#10D8A0' : '#F0476A'
  const fillId = `sf_${positive ? 'g' : 'r'}_${Math.random().toString(36).slice(2, 6)}`

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.15" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={fillPts} fill={`url(#${fillId})`} />
      <polyline points={pts} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
    </svg>
  )
}

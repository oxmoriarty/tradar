import { useMemo } from 'react'

interface Props {
  positive: boolean
  points?: number
  width?: number
  height?: number
}

export default function MiniSparkline({ positive, points = 20, width = 64, height = 24 }: Props) {
  const data = useMemo(() => {
    const base = 50
    const arr = [base]
    for (let i = 1; i < points; i++) {
      const trend = positive ? 0.3 : -0.3
      arr.push(arr[i - 1] + (Math.random() - 0.5 + trend) * 4)
    }
    return arr
  }, [positive, points])

  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1

  const pathPoints = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * height
    return `${x},${y}`
  }).join(' ')

  const color = positive ? '#00D4AA' : '#FF4D6A'

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline
        points={pathPoints}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />
    </svg>
  )
}

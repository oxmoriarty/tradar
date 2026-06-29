/**
 * useRealtimePrices — polls Bitget tickers every 5 seconds via backend
 * and merges the latest prices into the trading store.
 */
import { useEffect, useRef } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useTradingStore } from '@/stores/tradingStore'

const BACKEND = 'http://localhost:4000'
const POLL_INTERVAL = 5000

export function useRealtimePrices() {
  const { token } = useAuthStore()
  const { setMarketData, marketData } = useTradingStore()
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!token) return

    const fetchPrices = async () => {
      try {
        const res = await fetch(`${BACKEND}/api/market/snapshot`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) return
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) {
          const map: Record<string, any> = {}
          for (const m of json.data) map[m.symbol] = m
          setMarketData(map)
        }
      } catch {
        // silent — keep showing last known data
      }
    }

    // Immediate fetch
    fetchPrices()
    timerRef.current = setInterval(fetchPrices, POLL_INTERVAL)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [token])
}

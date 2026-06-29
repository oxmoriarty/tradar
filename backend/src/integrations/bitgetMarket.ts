import axios from 'axios'
import { logger } from '../utils/logger'

const BASE = 'https://api.bitget.com'

// Axios instance with sensible defaults
const client = axios.create({
  baseURL: BASE,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
})

export interface BitgetTicker {
  symbol: string
  price: number
  change24h: number
  change24hPercent: number
  volume24h: number
  high24h: number
  low24h: number
  openInterest?: number
  fundingRate?: number
}

export interface Candle {
  ts: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

// ── Granularity mapping: our format → Bitget v2 API format ──────────────────
// Bitget v2 spot candles uses: "1min","5min","15min","30min","1h","4h","12h","1day","1week"
const GRANULARITY_MAP: Record<string, string> = {
  '1m':  '1min',
  '5m':  '5min',
  '15m': '15min',
  '30m': '30min',
  '1H':  '1h',
  '4H':  '4h',
  '12H': '12h',
  '1D':  '1day',
  '1W':  '1week',
}

// ── Cache ────────────────────────────────────────────────────────────────────
let tickerCache: BitgetTicker[] = []
let tickerCacheAt = 0
const TICKER_TTL = 8000

const candleCache: Record<string, { data: Candle[]; at: number }> = {}
const CANDLE_TTL = 60_000

// ── Spot tickers ─────────────────────────────────────────────────────────────
export async function fetchSpotTickers(): Promise<BitgetTicker[]> {
  if (Date.now() - tickerCacheAt < TICKER_TTL && tickerCache.length > 0) {
    return tickerCache
  }
  try {
    const res = await client.get('/api/v2/spot/market/tickers')
    const raw = res.data?.data ?? []
    const tickers: BitgetTicker[] = raw
      .filter((t: any) => t.symbol?.endsWith('USDT'))
      .map((t: any) => {
        const price = parseFloat(t.lastPr) || 0
        const open = parseFloat(t.open24h) || price
        const change24h = price - open
        const change24hPercent = open > 0 ? ((price - open) / open) * 100 : 0
        return {
          symbol: t.symbol,
          price,
          change24h,
          change24hPercent,
          volume24h: parseFloat(t.usdtVolume) || parseFloat(t.baseVolume) || 0,
          high24h: parseFloat(t.high24h) || price,
          low24h: parseFloat(t.low24h) || price,
        }
      })
      .filter((t: BitgetTicker) => t.price > 0)

    if (tickers.length > 0) {
      tickerCache = tickers
      tickerCacheAt = Date.now()
      logger.info(`Bitget tickers loaded: ${tickers.length} pairs`)
    }
    return tickers
  } catch (err: any) {
    logger.warn(`Bitget spot tickers failed: ${err.message}`)
    return tickerCache
  }
}

// ── Perp funding + OI ────────────────────────────────────────────────────────
export async function fetchPerpData(
  symbols: string[]
): Promise<Record<string, { fundingRate: number; openInterest: number }>> {
  try {
    const res = await client.get('/api/v2/mix/market/tickers', {
      params: { productType: 'USDT-FUTURES' },
    })
    const raw = res.data?.data ?? []
    const result: Record<string, { fundingRate: number; openInterest: number }> = {}
    for (const t of raw) {
      // Bitget perp symbols: "BTCUSDT" or "BTCUSDT_UMCBL"
      const sym = (t.symbol || '').replace('_UMCBL', '').replace('_UMCBL_UMCBL', '')
      if (symbols.includes(sym)) {
        result[sym] = {
          fundingRate: parseFloat(t.fundingRate) || 0,
          openInterest: parseFloat(t.holdingAmount) * parseFloat(t.lastPr) || 0,
        }
      }
    }
    return result
  } catch (err: any) {
    logger.warn(`Bitget perp data failed: ${err.message}`)
    return {}
  }
}

// ── OHLCV candles ─────────────────────────────────────────────────────────────
export async function fetchCandles(
  symbol: string,
  granularity: '1m' | '5m' | '15m' | '30m' | '1H' | '4H' | '1D' | '1W' = '1H',
  limit = 100,
): Promise<Candle[]> {
  const cacheKey = `${symbol}_${granularity}`
  const cached = candleCache[cacheKey]
  if (cached && Date.now() - cached.at < CANDLE_TTL) return cached.data

  // Map to Bitget v2 granularity string
  const apiGranularity = GRANULARITY_MAP[granularity] || '1h'

  try {
    const res = await client.get('/api/v2/spot/market/candles', {
      params: {
        symbol,
        granularity: apiGranularity,
        limit: Math.min(limit, 200),
      },
    })

    // Bitget returns: [[ts, open, high, low, close, volume, quoteVolume], ...]
    const raw: string[][] = res.data?.data ?? []
    if (!raw.length) {
      logger.warn(`Bitget candles: empty response for ${symbol}`)
      return candleCache[cacheKey]?.data ?? []
    }

    const candles: Candle[] = raw
      .map(r => ({
        ts: parseInt(r[0]),
        open: parseFloat(r[1]),
        high: parseFloat(r[2]),
        low: parseFloat(r[3]),
        close: parseFloat(r[4]),
        volume: parseFloat(r[5]),
      }))
      .filter(c => c.ts > 0 && c.close > 0)
      .sort((a, b) => a.ts - b.ts)

    if (candles.length > 0) {
      candleCache[cacheKey] = { data: candles, at: Date.now() }
      logger.info(`Bitget candles: ${symbol} ${granularity} → ${candles.length} bars`)
    }
    return candles
  } catch (err: any) {
    // Log the actual API error body for debugging
    const status = err.response?.status
    const body = JSON.stringify(err.response?.data)?.slice(0, 200)
    logger.warn(`Bitget candles failed for ${symbol} (${apiGranularity}): HTTP ${status} — ${body || err.message}`)
    return candleCache[cacheKey]?.data ?? []
  }
}

// ── Available USDT spot symbols ───────────────────────────────────────────────
export async function fetchAvailableSymbols(): Promise<string[]> {
  try {
    const res = await client.get('/api/v2/spot/public/symbols')
    const data = res.data?.data ?? []
    return data
      .filter((s: any) => s.quoteCoin === 'USDT' && s.status === 'online')
      .map((s: any) => s.symbol as string)
  } catch (err: any) {
    logger.warn(`Bitget symbols failed: ${err.message}`)
    return []
  }
}

// ── Technical indicators from OHLCV candles ───────────────────────────────────
export function computeIndicators(candles: Candle[]) {
  if (candles.length < 14) {
    return { rsi: 50, macd: 0, ema20: 0, ema50: 0, atr: 0, support: 0, resistance: 0 }
  }

  const closes = candles.map(c => c.close)
  const highs  = candles.map(c => c.high)
  const lows   = candles.map(c => c.low)
  const n = closes.length

  // RSI-14
  let gains = 0, losses = 0
  for (let i = n - 14; i < n - 1; i++) {
    const d = closes[i + 1] - closes[i]
    if (d > 0) gains += d; else losses -= d
  }
  const avgG = gains / 14
  const avgL = losses / 14
  const rsi  = avgL === 0 ? 100 : 100 - 100 / (1 + avgG / avgL)

  // EMA helper (k-smoothing)
  const ema = (period: number): number => {
    if (n < period) return closes[n - 1]
    const k = 2 / (period + 1)
    let val = closes.slice(0, period).reduce((a, b) => a + b, 0) / period
    for (let i = period; i < n; i++) val = closes[i] * k + val * (1 - k)
    return val
  }
  const ema12 = ema(12)
  const ema26 = ema(26)
  const ema20 = ema(20)
  const ema50 = n >= 50 ? ema(50) : ema20
  const macd  = ema12 - ema26

  // ATR-14
  let atrSum = 0
  for (let i = Math.max(1, n - 14); i < n; i++) {
    const tr = Math.max(
      highs[i] - lows[i],
      Math.abs(highs[i] - closes[i - 1]),
      Math.abs(lows[i]  - closes[i - 1]),
    )
    atrSum += tr
  }
  const atr = atrSum / 14

  // Support / resistance from 20-bar range
  const support    = Math.min(...lows.slice(-20))
  const resistance = Math.max(...highs.slice(-20))

  return { rsi, macd, ema20, ema50, atr, support, resistance }
}

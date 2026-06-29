import {
  fetchAllTickers, fetchPerpMetrics, fetchOHLCV,
  getAllBitgetSymbols, TickerData, TOKEN_NARRATIVES,
} from '../integrations/marketData'
import { computeIndicators } from '../integrations/bitgetMarket'
import { logger } from '../utils/logger'

// Core symbols always included in agent analysis (most liquid)
const CORE_SYMBOLS = [
  'BTCUSDT','ETHUSDT','SOLUSDT','BNBUSDT','XRPUSDT','DOGEUSDT',
  'ADAUSDT','AVAXUSDT','LINKUSDT','DOTUSDT','MATICUSDT','UNIUSDT',
  'AAVEUSDT','ATOMUSDT','NEARUSDT','APTUSDT','ARBUSDT','OPUSDT',
  'FTMUSDT','INJUSDT','SUIUSDT','SEIUSDT','TIAUSDT','RENDERUSDT',
  'WLDUSDT','FETUSDT','PEPEUSDT','WIFUSDT','BONKUSDT',
  'JUPUSDT','PYTHUSDT','RUNEUSDT','LDOUSDT','GRTUSDT',
]

export interface MarketDataPoint {
  symbol: string
  price: number
  change24h: number
  change24hPercent: number
  volume24h: number
  high24h: number
  low24h: number
  openInterest?: number
  fundingRate?: number
  sentiment: number
  technicalSignal: 'strong_buy' | 'buy' | 'neutral' | 'sell' | 'strong_sell'
  rsi?: number
  macd?: number
  ema20?: number
  atr?: number
  support?: number
  resistance?: number
  narrative?: string
}

// Candle store — loaded lazily, refreshed every 5 min
const candleStore: Record<string, { bars: any[]; at: number }> = {}
const CANDLE_TTL = 5 * 60_000

// Queue for staggered candle loading (avoid overwhelming APIs)
let candleQueue: string[] = []
let candleLoading = false

async function loadCandlesStaggered(symbols: string[]) {
  if (candleLoading) return
  candleLoading = true
  for (const sym of symbols) {
    try {
      const bars = await fetchOHLCV(sym, 7)
      if (bars.length) candleStore[sym] = { bars, at: Date.now() }
      await new Promise(r => setTimeout(r, 2600))  // respect CoinGecko rate limit
    } catch { /* silent */ }
  }
  candleLoading = false
}

export class MarketIntelligence {
  private allTickers: TickerData[] = []
  private perpData: Record<string, { fundingRate: number; openInterest: number }> = {}

  async fetchAll(): Promise<MarketDataPoint[]> {
    // 1. Real-time prices from Bitget (sub-5s cache)
    const tickers = await fetchAllTickers()
    this.allTickers = tickers

    // 2. Perp metrics
    this.perpData = await fetchPerpMetrics()

    // 3. Kick off staggered candle loading for core symbols needing refresh
    const stale = CORE_SYMBOLS.filter(sym => {
      const c = candleStore[sym]
      return !c || Date.now() - c.at > CANDLE_TTL
    })
    if (stale.length && !candleLoading) {
      loadCandlesStaggered(stale).catch(() => {})
    }

    // 4. Build enriched data points for core symbols
    const results: MarketDataPoint[] = []
    for (const sym of CORE_SYMBOLS) {
      const t = tickers.find(tk => tk.symbol === sym)
      if (!t || t.price === 0) continue

      const candles = candleStore[sym]?.bars ?? []
      const ind = candles.length >= 14 ? computeIndicators(candles) : null
      const perp = this.perpData[sym]
      const signal = ind ? this.signalFromIndicators(ind.rsi, ind.macd, ind.ema20, t.price) : 'neutral'
      const sentiment = ind ? Math.min(100, Math.max(0, 50 + (50 - ind.rsi) * -0.6 + t.change24hPercent * 3)) : 50

      const baseToken = sym.replace('USDT', '')
      results.push({
        symbol: sym,
        price: t.price,
        change24h: t.change24h,
        change24hPercent: t.change24hPercent,
        volume24h: t.volume24h,
        high24h: t.high24h,
        low24h: t.low24h,
        openInterest: perp?.openInterest,
        fundingRate: perp?.fundingRate,
        sentiment,
        technicalSignal: signal,
        rsi: ind?.rsi,
        macd: ind?.macd,
        ema20: ind?.ema20,
        atr: ind?.atr,
        support: ind?.support,
        resistance: ind?.resistance,
        narrative: TOKEN_NARRATIVES[baseToken] ?? 'Other',
      })
    }

    return results
  }

  private signalFromIndicators(
    rsi: number, macd: number, ema20: number, price: number
  ): MarketDataPoint['technicalSignal'] {
    let bull = 0, bear = 0
    if (rsi < 30) bull += 3; else if (rsi < 40) bull += 1
    if (rsi > 70) bear += 3; else if (rsi > 60) bear += 1
    if (macd > 0) bull += 1; else bear += 1
    if (price > ema20 * 1.01) bull += 1; else if (price < ema20 * 0.99) bear += 1
    const net = bull - bear
    if (net >= 4) return 'strong_buy'
    if (net >= 2) return 'buy'
    if (net <= -4) return 'strong_sell'
    if (net <= -2) return 'sell'
    return 'neutral'
  }

  findBestOpportunity(data: MarketDataPoint[], exclude: string[]) {
    return data
      .filter(m => !exclude.includes(m.symbol) && m.technicalSignal !== 'neutral')
      .map(m => ({
        symbol: m.symbol, signal: m.technicalSignal,
        score: (m.sentiment ?? 50) + Math.abs(m.change24hPercent) * 3,
        price: m.price,
      }))
      .filter(c => c.score > 55)
      .sort((a, b) => b.score - a.score)[0] ?? null
  }

  getAllTickers() { return this.allTickers }
  getCandlesForSymbol(symbol: string) { return candleStore[symbol]?.bars ?? [] }
  getPerpData() { return this.perpData }
}

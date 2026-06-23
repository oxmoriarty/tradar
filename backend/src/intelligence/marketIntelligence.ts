const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'DOGEUSDT', 'ADAUSDT', 'AVAXUSDT', 'LINKUSDT']
const SEED_PRICES: Record<string, number> = {
  BTCUSDT: 67500, ETHUSDT: 3450, SOLUSDT: 158, BNBUSDT: 412,
  DOGEUSDT: 0.162, ADAUSDT: 0.489, AVAXUSDT: 38.2, LINKUSDT: 15.8,
}

let liveState: Record<string, number> = { ...SEED_PRICES }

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
}

export class MarketIntelligence {
  async fetchAll(): Promise<MarketDataPoint[]> {
    // Simulate live prices with random walk
    return SYMBOLS.map(sym => {
      const prev = liveState[sym] || SEED_PRICES[sym]
      const price = prev * (1 + (Math.random() - 0.5) * 0.004)
      liveState[sym] = price
      const change24h = (Math.random() - 0.45) * price * 0.06
      const signals = ['strong_buy', 'buy', 'neutral', 'sell', 'strong_sell'] as const
      return {
        symbol: sym,
        price,
        change24h,
        change24hPercent: (change24h / price) * 100,
        volume24h: Math.random() * 2e9 + 5e8,
        high24h: price * (1 + Math.random() * 0.025),
        low24h: price * (1 - Math.random() * 0.025),
        openInterest: sym.includes('BTC') ? 18e9 : sym.includes('ETH') ? 12e9 : 2e9,
        fundingRate: (Math.random() - 0.5) * 0.002,
        sentiment: Math.random() * 100,
        technicalSignal: signals[Math.floor(Math.random() * 5)],
      }
    })
  }

  findBestOpportunity(data: MarketDataPoint[], exclude: string[]): { symbol: string; signal: string; score: number; price: number } | null {
    const candidates = data
      .filter(m => !exclude.includes(m.symbol) && m.technicalSignal !== 'neutral')
      .map(m => ({
        symbol: m.symbol,
        signal: m.technicalSignal,
        score: m.sentiment + Math.abs(m.change24hPercent) * 5,
        price: m.price,
      }))
      .filter(c => c.score > 55)
      .sort((a, b) => b.score - a.score)
    return candidates[0] || null
  }
}

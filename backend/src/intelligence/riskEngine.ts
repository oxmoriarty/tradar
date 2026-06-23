import { MarketDataPoint } from './marketIntelligence'

interface Position {
  symbol: string
  size: number
  side: string
}

interface RiskAssessment {
  level: 'low' | 'medium' | 'high'
  btcVolatility: number
  avgFunding: number
  totalExposure: number
  drawdown: number
}

export class RiskEngine {
  assess(market: MarketDataPoint[], positions: Position[]): RiskAssessment {
    const btc = market.find(m => m.symbol === 'BTCUSDT')
    const btcVolatility = btc ? Math.abs(btc.change24hPercent) : 0
    const avgFunding = market.filter(m => m.fundingRate !== undefined)
      .reduce((sum, m) => sum + (m.fundingRate || 0), 0) / Math.max(1, market.length)
    const totalExposure = positions.reduce((sum, p) => sum + p.size, 0)

    let level: 'low' | 'medium' | 'high' = 'low'
    if (btcVolatility > 3 || positions.length >= 3 || totalExposure > 5000) level = 'medium'
    if (btcVolatility > 6 || avgFunding > 0.001 || positions.length >= 5 || totalExposure > 8000) level = 'high'

    return { level, btcVolatility, avgFunding, totalExposure, drawdown: 0 }
  }
}

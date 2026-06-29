import { Router } from 'express'
import { MarketIntelligence } from '../intelligence/marketIntelligence'
import { fetchOHLCV, getAllBitgetSymbols, fetchAllTickers } from '../integrations/marketData'
import { computeIndicators } from '../integrations/bitgetMarket'

const router = Router()
const market = new MarketIntelligence()

// Full snapshot — called on app init for immediate display
router.get('/snapshot', async (_, res) => {
  try {
    const data = await market.fetchAll()
    res.json({ success: true, data })
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// OHLCV candles for a symbol (used by PriceChart)
router.get('/candles/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params
    const days = parseInt(req.query.days as string) || 7
    const bars = await fetchOHLCV(symbol, days)
    const indicators = bars.length >= 14 ? computeIndicators(bars) : {}
    res.json({ success: true, candles: bars, indicators })
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// All available USDT pairs on Bitget
router.get('/symbols', async (_, res) => {
  try {
    const symbols = await getAllBitgetSymbols()
    res.json({ success: true, count: symbols.length, symbols })
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message })
  }
})

// Live ticker for a specific symbol (for real-time price updates)
router.get('/ticker/:symbol', async (req, res) => {
  try {
    const tickers = await fetchAllTickers()
    const ticker = tickers.find(t => t.symbol === req.params.symbol)
    if (!ticker) return res.status(404).json({ success: false, error: 'Symbol not found' })
    res.json({ success: true, data: ticker })
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message })
  }
})

export default router

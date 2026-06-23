import { Router } from 'express'
import { MarketIntelligence } from '../intelligence/marketIntelligence'

const router = Router()
const market = new MarketIntelligence()

router.get('/snapshot', async (_, res) => {
  try {
    const data = await market.fetchAll()
    res.json({ success: true, data })
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message })
  }
})

router.get('/symbols', (_, res) => {
  res.json({ symbols: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'DOGEUSDT', 'ADAUSDT', 'AVAXUSDT', 'LINKUSDT'] })
})

export default router

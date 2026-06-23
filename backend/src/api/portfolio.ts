import { Router } from 'express'

const router = Router()

router.get('/snapshot', (_, res) => {
  res.json({
    totalValue: 10000,
    availableBalance: 10000,
    unrealizedPnl: 0,
    realizedPnl: 0,
    totalPnlPercent: 0,
    openPositions: 0,
    winRate: 0,
    sharpeRatio: 0,
    maxDrawdown: 0,
    totalTrades: 0,
  })
})

export default router

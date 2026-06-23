import { Router } from 'express'

const router = Router()

router.get('/status', (_, res) => {
  res.json({ status: 'idle', cycleCount: 0, uptime: process.uptime() })
})

export default router

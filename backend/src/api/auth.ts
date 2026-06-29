import { Router, Request, Response } from 'express'
import {
  createUser, findUserByEmail, verifyPassword,
  getUserSettings, updateUserSettings, getPortfolio,
  getOpenPositions, getTrades, getAgentLogs,
} from '../db/userRepository'
import { generateToken, requireAuth, AuthRequest } from '../middleware/auth'
import { logger } from '../utils/logger'

const router = Router()

// ── POST /api/auth/register ───────────────────────────────────────────────────
router.post('/register', (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required' })
    }

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' })
    }

    // Check if email already exists
    const existing = findUserByEmail(email)
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' })
    }

    const user = createUser(email, password, name)
    const token = generateToken(user.id, user.email)

    logger.info(`New user registered: ${user.email}`)

    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt },
    })
  } catch (err: any) {
    logger.error(`Register error: ${err.message}`)
    res.status(500).json({ error: 'Registration failed. Please try again.' })
  }
})

// ── POST /api/auth/login ──────────────────────────────────────────────────────
router.post('/login', (req: Request, res: Response) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const user = findUserByEmail(email)
    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const token = generateToken(user.id, user.email)

    logger.info(`User logged in: ${user.email}`)

    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt },
    })
  } catch (err: any) {
    logger.error(`Login error: ${err.message}`)
    res.status(500).json({ error: 'Login failed. Please try again.' })
  }
})

// ── GET /api/auth/me — get current user + their full account state ───────────
router.get('/me', requireAuth, (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!
    const { findUserByEmail: _, ...repo } = require('../db/userRepository')
    const { getUserById } = require('../db/userRepository')

    const user = getUserById(userId)
    if (!user) return res.status(404).json({ error: 'User not found' })

    const settings = getUserSettings(userId)
    const portfolio = getPortfolio(userId)
    const positions = getOpenPositions(userId)
    const trades = getTrades(userId, 100)
    const logs = getAgentLogs(userId, 100)

    res.json({
      user: { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt },
      settings,
      portfolio,
      positions,
      trades,
      logs,
    })
  } catch (err: any) {
    logger.error(`/me error: ${err.message}`)
    res.status(500).json({ error: 'Failed to load account' })
  }
})

// ── PUT /api/auth/settings — save user settings ───────────────────────────────
router.put('/settings', requireAuth, (req: AuthRequest, res: Response) => {
  try {
    updateUserSettings(req.userId!, req.body)
    res.json({ success: true })
  } catch (err: any) {
    res.status(500).json({ error: err.message })
  }
})

export default router

// IMPORTANT: dotenv MUST be loaded before any other imports that read process.env
import dotenv from 'dotenv'
import path from 'path'
dotenv.config({ path: path.resolve(process.cwd(), '.env') })

import express from 'express'
import cors from 'cors'
import { createServer } from 'http'
import { Server } from 'socket.io'
import { logger } from './utils/logger'
import marketRoutes from './api/market'
import agentRoutes from './api/agent'
import portfolioRoutes from './api/portfolio'
import chatRoutes from './api/chat'
import authRoutes from './api/auth'
import { AgentOrchestrator } from './agents/orchestrator'
import { isGroqAvailable } from './integrations/groqClient'
import { authenticateSocket, requireAuth } from './middleware/auth'
import { getDb } from './db/database'

// ── Startup env check ──────────────────────────────────────────────────────
const missing: string[] = []
if (!process.env.JWT_SECRET)   missing.push('JWT_SECRET')
if (!process.env.GROQ_API_KEY) missing.push('GROQ_API_KEY')
if (missing.length) {
  logger.warn(`⚠  Missing .env variables: ${missing.join(', ')}`)
  logger.warn('   Copy backend/.env.example → backend/.env and fill them in')
}

// ── DB init ────────────────────────────────────────────────────────────────
getDb()

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: { origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true },
  pingTimeout: 60000,
  pingInterval: 25000,
})

app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }))
app.use(express.json({ limit: '2mb' }))

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/auth',      authRoutes)
app.use('/api/market',    requireAuth as any, marketRoutes)
app.use('/api/agent',     requireAuth as any, agentRoutes)
app.use('/api/portfolio', requireAuth as any, portfolioRoutes)
app.use('/api/chat',      requireAuth as any, chatRoutes)

app.get('/api/health', (_, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    groq: isGroqAvailable() ? '✓' : '✗ missing GROQ_API_KEY in .env',
    jwt: process.env.JWT_SECRET ? '✓' : '✗ missing JWT_SECRET in .env',
    database: 'SQLite ✓',
  })
})

// ── Socket.IO auth ─────────────────────────────────────────────────────────
const orchestrator = new AgentOrchestrator(io)

io.use((socket, next) => {
  const token =
    socket.handshake.auth?.token ||
    socket.handshake.headers?.authorization?.replace('Bearer ', '')
  if (!token) return next(new Error('No token'))
  const userId = authenticateSocket(token)
  if (!userId) return next(new Error('Invalid token'))
  socket.data.userId = userId
  next()
})

io.on('connection', socket => {
  const userId = socket.data.userId as string
  socket.join(`user:${userId}`)
  logger.info(`Socket connected: user=${userId.slice(0, 8)}`)
  socket.on('agent:start',  g  => orchestrator.start(userId, g))
  socket.on('agent:stop',   () => orchestrator.stop(userId))
  socket.on('agent:pause',  () => orchestrator.pause(userId))
  socket.on('disconnect', reason => logger.info(`Socket disconnected: user=${userId.slice(0,8)} (${reason})`))
})

const PORT = process.env.PORT || 4000
httpServer.listen(PORT, () => {
  logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  logger.info(`  Tradar Backend  —  port ${PORT}`)
  logger.info(`  DB   : SQLite ✓`)
  logger.info(`  Auth : ${process.env.JWT_SECRET ? 'JWT ✓' : '✗ set JWT_SECRET'}`)
  logger.info(`  LLM  : ${isGroqAvailable() ? 'Groq (8B fast + 70B smart) ✓' : '✗ set GROQ_API_KEY'}`)
  logger.info(`  Data : Bitget public API + CoinGecko ✓`)
  logger.info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
})

export { io }

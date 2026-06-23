import express from 'express'
import cors from 'cors'
import { createServer } from 'http'
import { Server } from 'socket.io'
import dotenv from 'dotenv'
import { logger } from './utils/logger'
import marketRoutes from './api/market'
import agentRoutes from './api/agent'
import portfolioRoutes from './api/portfolio'
import { AgentOrchestrator } from './agents/orchestrator'

dotenv.config()

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: { origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }
})

app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }))
app.use(express.json())

// Routes
app.use('/api/market', marketRoutes)
app.use('/api/agent', agentRoutes)
app.use('/api/portfolio', portfolioRoutes)

app.get('/api/health', (_, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0' })
})

// WebSocket
const orchestrator = new AgentOrchestrator(io)

io.on('connection', socket => {
  logger.info(`Client connected: ${socket.id}`)

  socket.on('agent:start', (config) => orchestrator.start(config))
  socket.on('agent:stop', () => orchestrator.stop())
  socket.on('agent:pause', () => orchestrator.pause())

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`)
  })
})

const PORT = process.env.PORT || 4000
httpServer.listen(PORT, () => {
  logger.info(`Tradar backend running on port ${PORT}`)
})

export { io }

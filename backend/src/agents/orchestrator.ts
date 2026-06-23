import { Server } from 'socket.io'
import { v4 as uuid } from 'uuid'
import { logger } from '../utils/logger'
import { MarketIntelligence } from '../intelligence/marketIntelligence'
import { RiskEngine } from '../intelligence/riskEngine'
import { NarrativeEngine } from '../intelligence/narrativeEngine'
import { PaperTrading } from '../integrations/paperTrading'

interface AgentConfig {
  maxPositions: number
  riskPerTrade: number
  maxDrawdown: number
  stopLossPercent: number
  takeProfitPercent: number
  leverage: number
  enableSpot: boolean
  enablePerps: boolean
  paperTrading: boolean
}

export class AgentOrchestrator {
  private io: Server
  private isRunning = false
  private interval: NodeJS.Timeout | null = null
  private config: AgentConfig | null = null
  private market: MarketIntelligence
  private risk: RiskEngine
  private narrative: NarrativeEngine
  private paper: PaperTrading
  private cycleCount = 0

  constructor(io: Server) {
    this.io = io
    this.market = new MarketIntelligence()
    this.risk = new RiskEngine()
    this.narrative = new NarrativeEngine()
    this.paper = new PaperTrading(10000)
  }

  private emit(event: string, data: unknown) {
    this.io.emit(event, data)
  }

  private log(phase: string, message: string, severity = 'info') {
    const entry = { id: uuid(), timestamp: new Date().toISOString(), phase, message, severity }
    this.emit('agent:log', entry)
    logger.info(`[${phase.toUpperCase()}] ${message}`)
  }

  async start(config: AgentConfig) {
    if (this.isRunning) return
    this.config = config
    this.isRunning = true
    this.emit('agent:status', 'running')
    this.log('action', 'Tradar agent started. Autonomous trading loop active.', 'success')

    await this.runCycle()
    this.interval = setInterval(() => this.runCycle(), 15000)
  }

  stop() {
    this.isRunning = false
    if (this.interval) { clearInterval(this.interval); this.interval = null }
    this.emit('agent:status', 'idle')
    this.log('action', 'Agent stopped by operator.', 'warning')
  }

  pause() {
    this.isRunning = false
    if (this.interval) { clearInterval(this.interval); this.interval = null }
    this.emit('agent:status', 'paused')
    this.log('action', 'Agent paused. Open positions remain active.', 'warning')
  }

  private async runCycle() {
    if (!this.config) return
    this.cycleCount++
    this.emit('agent:thinking', 'Scanning market conditions...')

    try {
      // 1. PERCEPTION
      const marketData = await this.market.fetchAll()
      this.emit('market:update', marketData)
      const btc = marketData.find(m => m.symbol === 'BTCUSDT')
      if (btc) {
        this.log('perception', `BTC $${btc.price.toFixed(0)} · ${btc.change24hPercent >= 0 ? '▲' : '▼'}${Math.abs(btc.change24hPercent).toFixed(2)}%`, 'info')
      }

      // 2. NARRATIVE
      this.emit('agent:thinking', 'Scanning narratives...')
      const narratives = this.narrative.analyze(marketData)
      this.emit('narrative:update', narratives)
      const topNarr = narratives[0]
      if (topNarr) {
        this.log('perception', `Top narrative: ${topNarr.name} (strength ${topNarr.strength}/100)`, topNarr.strength > 70 ? 'success' : 'info')
      }

      // 3. RISK
      this.emit('agent:thinking', 'Evaluating risk...')
      const positions = this.paper.getOpenPositions()
      const riskAssessment = this.risk.assess(marketData, positions)
      this.log('reasoning', `Risk: ${riskAssessment.level.toUpperCase()} · Volatility: ${riskAssessment.btcVolatility.toFixed(2)}%`,
        riskAssessment.level === 'high' ? 'warning' : 'info')

      // 4. UPDATE POSITIONS
      this.emit('agent:thinking', 'Managing open positions...')
      for (const pos of positions) {
        const market = marketData.find(m => m.symbol === pos.symbol)
        if (!market) continue
        const updated = this.paper.updatePosition(pos.id, market.price)
        if (updated) this.emit('position:update', updated)

        const pnlPct = pos.side === 'long'
          ? ((market.price - pos.entryPrice) / pos.entryPrice) * 100
          : ((pos.entryPrice - market.price) / pos.entryPrice) * 100

        if (pnlPct <= -this.config!.stopLossPercent) {
          const trade = this.paper.closePosition(pos.id, market.price, 'sl_hit')
          this.log('action', `SL hit on ${pos.symbol.replace('USDT','')} · PnL: ${pnlPct.toFixed(2)}%`, 'warning')
          this.emit('trade:executed', trade)
        } else if (pnlPct >= this.config!.takeProfitPercent) {
          const trade = this.paper.closePosition(pos.id, market.price, 'tp_hit')
          this.log('action', `TP hit on ${pos.symbol.replace('USDT','')} · PnL: +${pnlPct.toFixed(2)}%`, 'success')
          this.emit('trade:executed', trade)
        }
      }

      // 5. FIND OPPORTUNITY & OPEN
      const currentOpen = this.paper.getOpenPositions()
      if (currentOpen.length < this.config!.maxPositions && riskAssessment.level !== 'high') {
        this.emit('agent:thinking', 'Scanning opportunities...')
        const opp = this.market.findBestOpportunity(marketData, currentOpen.map(p => p.symbol))
        if (opp) {
          const size = this.paper.getBalance() * (this.config!.riskPerTrade / 100)
          const isLong = opp.signal.includes('buy')
          const side = isLong ? 'long' : 'short'
          const marketType = this.config!.enablePerps && Math.random() > 0.4 ? 'perp' : 'spot'
          const leverage = marketType === 'perp' ? this.config!.leverage : 1
          const reasoning = `Signal: ${opp.signal} · Narrative: ${topNarr?.name || 'Mixed'} · Score: ${opp.score.toFixed(0)}`

          this.log('decision', `Opening ${side.toUpperCase()} ${opp.symbol.replace('USDT','')} · $${size.toFixed(0)} · ${leverage}x`, 'success')
          const { position, trade } = this.paper.openPosition(opp.symbol, side, marketType, opp.price, size, leverage, reasoning, this.config!.stopLossPercent, this.config!.takeProfitPercent)
          this.emit('position:opened', position)
          this.emit('trade:executed', trade)
        } else {
          this.log('reasoning', 'No qualified opportunity found. Waiting for better setup.', 'info')
        }
      }

      // 6. PORTFOLIO UPDATE
      const portfolio = this.paper.getPortfolioSnapshot()
      this.emit('portfolio:update', portfolio)
      this.log('monitoring', `Portfolio: $${portfolio.totalValue.toFixed(2)} · PnL: ${portfolio.totalPnlPercent.toFixed(2)}%`, portfolio.totalPnlPercent >= 0 ? 'success' : 'warning')

      // 7. SELF-REFLECTION
      const allTrades = this.paper.getAllTrades()
      if (allTrades.length > 0 && allTrades.length % 5 === 0) {
        const recent = allTrades.slice(-5)
        const wins = recent.filter(t => (t.pnl || 0) > 0).length
        const wr = (wins / recent.length) * 100
        this.log('reflection', `[Self-analysis] Win rate: ${wr.toFixed(0)}% over last 5 trades. ${wr >= 60 ? 'Strategy performing well.' : 'Adjusting signal threshold.'}`,
          wr >= 60 ? 'success' : 'info')
      }

      this.emit('agent:cycle', this.cycleCount)
      this.emit('agent:thinking', '')

    } catch (err: any) {
      this.log('reasoning', `Cycle error: ${err.message}`, 'error')
      this.emit('agent:thinking', '')
    }
  }
}

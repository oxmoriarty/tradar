import { Server, Socket } from 'socket.io'
import { v4 as uuid } from 'uuid'
import { logger } from '../utils/logger'
import { MarketIntelligence } from '../intelligence/marketIntelligence'
import { RiskEngine } from '../intelligence/riskEngine'
import { NarrativeEngine } from '../intelligence/narrativeEngine'
import { PaperTrading } from '../integrations/paperTrading'
import { getAutonomousDecision, MarketSnapshot } from './llmReasoner'
import { isGroqAvailable } from '../integrations/groqClient'
import {
  savePosition, updatePositionInDb, saveTrade, saveAgentLog,
  updatePortfolio, getPortfolio, getOpenPositions, getClosedTrades,
  getUserSettings,
} from '../db/userRepository'

interface Guardrails {
  maxPositions: number
  maxLossPerTrade: number
  maxPortfolioDrawdown: number
  maxLeverage: number
  enableSpot: boolean
  enablePerps: boolean
}

// Per-user agent state
interface UserAgent {
  paper: PaperTrading
  interval: NodeJS.Timeout | null
  running: boolean
  guardrails: Guardrails
}

// Shared market intelligence (one instance, all users benefit)
const market = new MarketIntelligence()
const narrative = new NarrativeEngine()
const risk = new RiskEngine()

// Map of userId → agent state
const userAgents = new Map<string, UserAgent>()

export class AgentOrchestrator {
  private io: Server

  constructor(io: Server) {
    this.io = io
  }

  private emitToUser(userId: string, event: string, data: unknown) {
    this.io.to(`user:${userId}`).emit(event, data)
  }

  private log(userId: string, phase: string, message: string, severity = 'info') {
    const entry = { id: uuid(), timestamp: new Date().toISOString(), phase, message, severity }
    this.emitToUser(userId, 'agent:log', entry)
    saveAgentLog(userId, entry)
    logger.info(`[${userId.slice(0,8)}][${phase.toUpperCase()}] ${message}`)
  }

  private getOrCreateAgent(userId: string, guardrails: Guardrails): UserAgent {
    if (!userAgents.has(userId)) {
      const portfolio = getPortfolio(userId)
      const paper = new PaperTrading(portfolio.availableBalance)
      // Restore open positions from DB
      const dbPositions = getOpenPositions(userId)
      for (const p of dbPositions) {
        paper.restorePosition({
          ...p,
          marketType: p.market_type,
          entryPrice: p.entry_price,
          currentPrice: p.current_price,
          unrealizedPnl: p.unrealized_pnl,
          unrealizedPnlPercent: p.unrealized_pnl_pct,
          stopLoss: p.stop_loss,
          takeProfit: p.take_profit,
          openedAt: p.opened_at,
          narrativeTags: JSON.parse(p.narrative_tags || '[]'),
          riskScore: p.risk_score,
        })
      }
      userAgents.set(userId, { paper, interval: null, running: false, guardrails })
    }
    return userAgents.get(userId)!
  }

  async start(userId: string, guardrails: Guardrails) {
    const agent = this.getOrCreateAgent(userId, guardrails)
    if (agent.running) return
    agent.guardrails = guardrails
    agent.running = true
    this.emitToUser(userId, 'agent:status', 'running')
    this.log(userId, 'action', `Tradar agent started. LLM: ${isGroqAvailable() ? 'Groq ✓' : 'No GROQ_API_KEY'}`, 'success')
    await this.runCycle(userId)
    agent.interval = setInterval(() => this.runCycle(userId), 20000)
  }

  stop(userId: string) {
    const agent = userAgents.get(userId)
    if (!agent) return
    agent.running = false
    if (agent.interval) { clearInterval(agent.interval); agent.interval = null }
    this.emitToUser(userId, 'agent:status', 'idle')
    this.log(userId, 'action', 'Agent stopped.', 'warning')
  }

  pause(userId: string) {
    const agent = userAgents.get(userId)
    if (!agent) return
    agent.running = false
    if (agent.interval) { clearInterval(agent.interval); agent.interval = null }
    this.emitToUser(userId, 'agent:status', 'paused')
    this.log(userId, 'action', 'Agent paused. Positions remain active.', 'warning')
  }

  private async runCycle(userId: string) {
    const agent = userAgents.get(userId)
    if (!agent?.running) return
    const { paper, guardrails } = agent

    this.emitToUser(userId, 'agent:thinking', 'Fetching live market data from Bitget…')

    try {
      // PERCEPTION
      const marketData = await market.fetchAll()
      this.emitToUser(userId, 'market:update', marketData)

      const btc = marketData.find(m => m.symbol === 'BTCUSDT')
      if (btc) {
        this.log(userId, 'perception',
          `BTC $${btc.price.toFixed(0)} ${btc.change24hPercent >= 0 ? '▲' : '▼'}${Math.abs(btc.change24hPercent).toFixed(2)}% | RSI ${btc.rsi?.toFixed(1) ?? '?'} | Funding ${((btc.fundingRate ?? 0) * 100).toFixed(4)}%`,
          btc.change24hPercent > 3 ? 'success' : btc.change24hPercent < -3 ? 'warning' : 'info'
        )
      }

      const narratives = narrative.analyze(marketData)
      this.emitToUser(userId, 'narrative:update', narratives)
      this.log(userId, 'perception', `Top narrative: "${narratives[0].name}" strength=${narratives[0].strength}/100`)

      // LLM REASONING
      this.emitToUser(userId, 'agent:thinking', 'Reasoning with Groq Llama 3.3 70B…')
      const openPositions = paper.getOpenPositions()
      const allTrades = paper.getAllTrades()

      const snapshot: MarketSnapshot = {
        tickers: market.getAllTickers(),
        candles: Object.fromEntries(marketData.map(m => [m.symbol, market.getCandlesForSymbol(m.symbol)])),
        perpData: market.getPerpData(),
        portfolioValue: paper.getPortfolioSnapshot().totalValue,
        availableBalance: paper.getBalance(),
        openPositions: openPositions.map(p => ({
          symbol: p.symbol, side: p.side, entryPrice: p.entryPrice,
          currentPrice: p.currentPrice, size: p.size, pnlPercent: p.unrealizedPnlPercent,
        })),
        recentTrades: allTrades.slice(-10).map(t => ({
          symbol: t.symbol, side: t.side, action: t.action,
          pnl: t.pnl, pnlPercent: t.pnlPercent, timestamp: t.timestamp,
        })),
      }

      const decision = await getAutonomousDecision(snapshot, guardrails)
      this.log(userId, 'reasoning',
        `LLM: ${decision.action.toUpperCase()} ${decision.symbol ?? ''} | confidence=${decision.confidence}/100 | risk=${decision.riskLevel}`,
        decision.confidence >= 70 ? 'success' : 'info'
      )
      this.log(userId, 'reasoning', decision.reasoning)

      // MANAGE POSITIONS
      this.emitToUser(userId, 'agent:thinking', 'Managing open positions…')
      for (const pos of openPositions) {
        const mkt = marketData.find(m => m.symbol === pos.symbol)
        if (!mkt) continue
        const updated = paper.updatePosition(pos.id, mkt.price)
        if (updated) {
          updatePositionInDb(userId, pos.id, updated)
          this.emitToUser(userId, 'position:update', updated)
        }

        const slPct = Math.abs((pos.stopLoss - pos.entryPrice) / pos.entryPrice) * 100
        const tpPct = Math.abs((pos.takeProfit - pos.entryPrice) / pos.entryPrice) * 100

        if (updated && updated.unrealizedPnlPercent <= -slPct) {
          const trade = paper.closePosition(pos.id, mkt.price, 'sl_hit')
          if (trade) {
            saveTrade(userId, trade)
            updatePositionInDb(userId, pos.id, { ...updated, status: 'closed', currentPrice: mkt.price })
            this.log(userId, 'action', `SL hit: ${pos.symbol} | PnL: ${updated.unrealizedPnlPercent.toFixed(2)}%`, 'warning')
            this.emitToUser(userId, 'trade:executed', trade)
          }
        } else if (updated && updated.unrealizedPnlPercent >= tpPct) {
          const trade = paper.closePosition(pos.id, mkt.price, 'tp_hit')
          if (trade) {
            saveTrade(userId, trade)
            updatePositionInDb(userId, pos.id, { ...updated, status: 'closed', currentPrice: mkt.price })
            this.log(userId, 'action', `TP hit: ${pos.symbol} | PnL: +${updated.unrealizedPnlPercent.toFixed(2)}%`, 'success')
            this.emitToUser(userId, 'trade:executed', trade)
          }
        }
      }

      // EXECUTE LLM DECISION
      this.emitToUser(userId, 'agent:thinking', 'Executing decision…')
      const freshOpen = paper.getOpenPositions()

      if (
        (decision.action === 'open_long' || decision.action === 'open_short') &&
        decision.symbol && decision.confidence >= 65 &&
        freshOpen.length < guardrails.maxPositions
      ) {
        const mkt = marketData.find(m => m.symbol === decision.symbol)
        if (mkt && mkt.price > 0) {
          const side = decision.action === 'open_long' ? 'long' : 'short'
          const marketType = decision.marketType === 'perp' && guardrails.enablePerps ? 'perp' : 'spot'
          const lev = Math.min(decision.leverage, guardrails.maxLeverage)
          const size = paper.getBalance() * (Math.min(decision.positionSizePct, 15) / 100)

          if (size > 50) {
            this.log(userId, 'decision',
              `OPEN ${side.toUpperCase()} ${decision.symbol} @ $${mkt.price.toFixed(4)} | $${size.toFixed(0)} | ${lev}x | confidence=${decision.confidence}`,
              'success'
            )
            const { position, trade } = paper.openPosition(
              decision.symbol, side, marketType, mkt.price, size, lev,
              decision.reasoning, decision.stopLossPct, decision.takeProfitPct
            )
            position.narrativeTags = decision.narrativeTags
            position.riskScore = decision.riskLevel === 'low' ? 22 : decision.riskLevel === 'medium' ? 55 : 82
            savePosition(userId, position)
            saveTrade(userId, trade)
            this.emitToUser(userId, 'position:opened', position)
            this.emitToUser(userId, 'trade:executed', trade)
            this.log(userId, 'action', `✓ Opened | SL: ${decision.stopLossPct}% | TP: ${decision.takeProfitPct}%`, 'success')
          }
        }
      } else if (decision.action === 'hold' || decision.action === 'none') {
        this.log(userId, 'decision', `${decision.action.toUpperCase()} — ${decision.reasoning.slice(0, 120)}`, 'info')
      }

      // PORTFOLIO UPDATE
      const snap = paper.getPortfolioSnapshot()
      const closedTrades = paper.getAllTrades().filter(t => t.pnl !== null)
      const wins = closedTrades.filter(t => (t.pnl ?? 0) > 0)
      updatePortfolio(userId, {
        totalValue: snap.totalValue,
        availableBalance: snap.availableBalance,
        realizedPnl: snap.realizedPnl,
        totalTrades: paper.getAllTrades().length,
        winningTrades: wins.length,
      })
      this.emitToUser(userId, 'portfolio:update', {
        ...snap,
        winRate: closedTrades.length > 0 ? (wins.length / closedTrades.length) * 100 : 0,
        totalTrades: paper.getAllTrades().length,
      })
      this.log(userId, 'monitoring',
        `Portfolio: $${snap.totalValue.toFixed(2)} | Realized: ${snap.realizedPnl >= 0 ? '+' : ''}$${snap.realizedPnl.toFixed(2)} | ${freshOpen.length} open`,
        snap.totalValue >= 10000 ? 'success' : 'warning'
      )

      this.emitToUser(userId, 'agent:cycle', null)
      this.emitToUser(userId, 'agent:thinking', '')

    } catch (err: any) {
      this.log(userId, 'reasoning', `Cycle error: ${err.message}`, 'error')
      this.emitToUser(userId, 'agent:thinking', '')
    }
  }
}

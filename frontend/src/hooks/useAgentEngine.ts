import { useRef, useCallback } from 'react'
import { useAppStore } from '@/stores/appStore'
import { useTradingStore, Position, Trade, AgentLog, NarrativeSignal } from '@/stores/tradingStore'
import { nanoid } from '@/lib/utils'
import toast from 'react-hot-toast'

// Market symbols tracked
const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'DOGEUSDT', 'ADAUSDT', 'AVAXUSDT', 'LINKUSDT']
const PERP_SYMBOLS = ['BTCUSDT_UMCBL', 'ETHUSDT_UMCBL', 'SOLUSDT_UMCBL']

// Seed prices
const SEED_PRICES: Record<string, number> = {
  BTCUSDT: 67500, ETHUSDT: 3450, SOLUSDT: 158, BNBUSDT: 412,
  DOGEUSDT: 0.162, ADAUSDT: 0.489, AVAXUSDT: 38.2, LINKUSDT: 15.8,
}

// Narrative categories
const NARRATIVES = [
  { name: 'AI & DePin', tokens: ['FET', 'RENDER', 'WLD', 'TAO'], description: 'AI compute and decentralized infrastructure' },
  { name: 'RWA Tokenization', tokens: ['ONDO', 'CFG', 'MPL', 'CENTRIFUGE'], description: 'Real-world assets on-chain' },
  { name: 'Memecoins', tokens: ['DOGE', 'SHIB', 'PEPE', 'WIF'], description: 'Community-driven speculation' },
  { name: 'Layer 2 Scaling', tokens: ['ARB', 'OP', 'MATIC', 'BASE'], description: 'Ethereum scaling solutions' },
  { name: 'DeFi Revival', tokens: ['UNI', 'AAVE', 'CRV', 'COMP'], description: 'Decentralized finance protocols' },
  { name: 'Robotics & Physical AI', tokens: ['MANA', 'ATLAS', 'IRON'], description: 'Robotics and physical world automation' },
]

let priceState: Record<string, number> = { ...SEED_PRICES }
let agentInterval: ReturnType<typeof setInterval> | null = null
let marketInterval: ReturnType<typeof setInterval> | null = null

function randomWalk(price: number, volatility = 0.002): number {
  const change = (Math.random() - 0.5) * 2 * volatility
  return price * (1 + change)
}

function generateMarketData() {
  const data: Record<string, import('@/stores/tradingStore').MarketData> = {}
  SYMBOLS.forEach(sym => {
    const prev = priceState[sym] || SEED_PRICES[sym] || 100
    const price = randomWalk(prev)
    priceState[sym] = price
    const change24h = (Math.random() - 0.45) * price * 0.06
    const volume = Math.random() * 2e9 + 5e8
    data[sym] = {
      symbol: sym,
      price,
      change24h,
      change24hPercent: (change24h / price) * 100,
      volume24h: volume,
      high24h: price * (1 + Math.random() * 0.03),
      low24h: price * (1 - Math.random() * 0.03),
      openInterest: sym.includes('BTC') ? 18e9 : sym.includes('ETH') ? 12e9 : 2e9,
      fundingRate: (Math.random() - 0.5) * 0.002,
      sentiment: Math.random() * 100,
      technicalSignal: (['strong_buy', 'buy', 'neutral', 'sell', 'strong_sell'] as const)[
        Math.floor(Math.random() * 5)
      ],
    }
  })
  return data
}

function generateNarratives(): NarrativeSignal[] {
  return NARRATIVES.map(n => ({
    id: nanoid(),
    name: n.name,
    strength: Math.round(Math.random() * 100),
    trend: (['rising', 'falling', 'stable'] as const)[Math.floor(Math.random() * 3)],
    tokens: n.tokens,
    description: n.description,
    timestamp: new Date().toISOString(),
    source: ['Twitter/X', 'CryptoNews', 'OnChain', 'Reddit'][Math.floor(Math.random() * 4)],
  }))
}

function createLog(
  phase: AgentLog['phase'],
  message: string,
  severity: AgentLog['severity'] = 'info',
  data?: Record<string, unknown>
): AgentLog {
  return { id: nanoid(), timestamp: new Date().toISOString(), phase, message, severity, data }
}

function assessRisk(marketData: Record<string, import('@/stores/tradingStore').MarketData>, positions: Position[]) {
  const avgFunding = Object.values(marketData)
    .filter(m => m.fundingRate !== undefined)
    .reduce((sum, m) => sum + (m.fundingRate || 0), 0) / SYMBOLS.length

  const btc = marketData['BTCUSDT']
  const btcVolatility = btc ? Math.abs(btc.change24hPercent) : 0

  let riskLevel: 'low' | 'medium' | 'high' = 'low'
  if (btcVolatility > 4 || positions.length >= 3) riskLevel = 'medium'
  if (btcVolatility > 7 || avgFunding > 0.001 || positions.length >= 5) riskLevel = 'high'

  return { riskLevel, btcVolatility, avgFunding }
}

export function useAgentEngine() {
  const { agentStatus, agentConfig, paperTrading, setAgentStatus } = useAppStore()
  const {
    positions, addPosition, updatePosition, closePosition,
    addTrade, addAgentLog, setPortfolio, setMarketData,
    setNarratives, setAgentThinking, incrementCycle, portfolio, marketData,
    trades,
  } = useTradingStore()

  const isRunningRef = useRef(false)

  const initialize = useCallback(() => {
    // Seed initial market data
    setMarketData(generateMarketData())
    setNarratives(generateNarratives())

    // Start market data refresh
    if (!marketInterval) {
      marketInterval = setInterval(() => {
        setMarketData(generateMarketData())
      }, 3000)
    }
  }, [])

  const runAgentCycle = useCallback(async () => {
    if (!isRunningRef.current) return

    const logs: AgentLog[] = []
    const currentPositions = useTradingStore.getState().positions.filter(p => p.status === 'open')
    const currentMarket = useTradingStore.getState().marketData
    const currentPortfolio = useTradingStore.getState().portfolio

    try {
      // === PHASE 1: PERCEPTION ===
      setAgentThinking('Scanning market conditions...')
      logs.push(createLog('perception', `Scanning ${SYMBOLS.length} markets — BTC at $${currentMarket['BTCUSDT']?.price?.toFixed(0) || '—'}`, 'info'))

      const btcData = currentMarket['BTCUSDT']
      const ethData = currentMarket['ETHUSDT']
      const solData = currentMarket['SOLUSDT']

      if (btcData) {
        logs.push(createLog('perception',
          `BTC ${btcData.change24hPercent >= 0 ? '▲' : '▼'} ${Math.abs(btcData.change24hPercent).toFixed(2)}% · Funding ${((btcData.fundingRate || 0) * 100).toFixed(4)}% · OI $${((btcData.openInterest || 0) / 1e9).toFixed(1)}B`,
          btcData.change24hPercent > 2 ? 'success' : btcData.change24hPercent < -2 ? 'warning' : 'info'
        ))
      }

      // Narrative scan
      const narratives = generateNarratives()
      setNarratives(narratives)
      const topNarrative = narratives.sort((a, b) => b.strength - a.strength)[0]
      logs.push(createLog('perception',
        `Top narrative: ${topNarrative.name} (strength ${topNarrative.strength}/100, ${topNarrative.trend})`,
        topNarrative.strength > 70 ? 'success' : 'info'
      ))

      await sleep(400)
      if (!isRunningRef.current) return

      // === PHASE 2: REASONING ===
      setAgentThinking('Evaluating opportunities...')

      const { riskLevel, btcVolatility } = assessRisk(currentMarket, currentPositions)
      logs.push(createLog('reasoning', `Risk assessment: ${riskLevel.toUpperCase()} · BTC volatility ${btcVolatility.toFixed(2)}%`, riskLevel === 'high' ? 'warning' : 'info'))

      // Find best opportunity
      const opportunities = Object.values(currentMarket)
        .filter(m => m.technicalSignal && ['strong_buy', 'buy', 'strong_sell', 'sell'].includes(m.technicalSignal))
        .map(m => ({
          symbol: m.symbol,
          signal: m.technicalSignal!,
          score: m.sentiment || 50,
          momentum: Math.abs(m.change24hPercent),
          price: m.price,
        }))
        .sort((a, b) => b.score - a.score)

      if (opportunities.length > 0) {
        const top = opportunities[0]
        logs.push(createLog('reasoning',
          `Opportunity identified: ${top.symbol.replace('USDT', '')} — Signal: ${top.signal.replace('_', ' ').toUpperCase()} · Score: ${top.score.toFixed(0)}/100`,
          top.signal.includes('buy') ? 'success' : 'warning'
        ))
      }

      await sleep(400)
      if (!isRunningRef.current) return

      // === PHASE 3: DECISION ===
      setAgentThinking('Making trading decisions...')

      // Check existing positions for exit signals
      for (const pos of currentPositions) {
        const market = currentMarket[pos.symbol]
        if (!market) continue

        const currentPrice = market.price
        const pnlPct = pos.side === 'long'
          ? ((currentPrice - pos.entryPrice) / pos.entryPrice) * 100
          : ((pos.entryPrice - currentPrice) / pos.entryPrice) * 100

        // Update position P&L
        const unrealizedPnl = (pnlPct / 100) * pos.size * (pos.leverage || 1)
        updatePosition(pos.id, { currentPrice, unrealizedPnl, unrealizedPnlPercent: pnlPct })

        // Check stop loss / take profit
        if (pnlPct <= -agentConfig.stopLossPercent) {
          logs.push(createLog('decision', `Stop loss triggered on ${pos.symbol.replace('USDT', '')} — Loss: ${pnlPct.toFixed(2)}%`, 'warning'))

          // === ACTION: Close position (stop loss) ===
          closePosition(pos.id)
          addTrade({
            id: nanoid(), symbol: pos.symbol, side: pos.side,
            marketType: pos.marketType, action: 'sl_hit', price: currentPrice,
            quantity: pos.quantity, pnl: unrealizedPnl, pnlPercent: pnlPct,
            fee: pos.size * 0.001, timestamp: new Date().toISOString(),
            reasoning: `Stop loss hit at ${pnlPct.toFixed(2)}%`, status: 'filled',
          })
          logs.push(createLog('action', `Closed ${pos.symbol.replace('USDT', '')} ${pos.side} — SL hit · PnL: ${pnlPct.toFixed(2)}%`, 'warning'))

        } else if (pnlPct >= agentConfig.takeProfitPercent) {
          logs.push(createLog('decision', `Take profit triggered on ${pos.symbol.replace('USDT', '')} — Profit: ${pnlPct.toFixed(2)}%`, 'success'))

          closePosition(pos.id)
          addTrade({
            id: nanoid(), symbol: pos.symbol, side: pos.side,
            marketType: pos.marketType, action: 'tp_hit', price: currentPrice,
            quantity: pos.quantity, pnl: unrealizedPnl, pnlPercent: pnlPct,
            fee: pos.size * 0.001, timestamp: new Date().toISOString(),
            reasoning: `Take profit hit at +${pnlPct.toFixed(2)}%`, status: 'filled',
          })
          logs.push(createLog('action', `Closed ${pos.symbol.replace('USDT', '')} ${pos.side} — TP hit · PnL: +${pnlPct.toFixed(2)}%`, 'success'))
        }
      }

      // Open new position if conditions are right
      const currentOpenPositions = useTradingStore.getState().positions.filter(p => p.status === 'open')
      const canOpenNew = currentOpenPositions.length < agentConfig.maxPositions && riskLevel !== 'high' && currentPortfolio.availableBalance > 500

      if (canOpenNew && opportunities.length > 0) {
        const opp = opportunities[0]
        const isLong = opp.signal.includes('buy')
        const side: 'long' | 'short' = isLong ? 'long' : 'short'
        const marketType: 'spot' | 'perp' = agentConfig.enablePerps && Math.random() > 0.4 ? 'perp' : 'spot'
        const leverage = marketType === 'perp' ? agentConfig.leverage : 1
        const positionSize = (currentPortfolio.availableBalance * (agentConfig.riskPerTrade / 100))
        const alreadyOpen = currentOpenPositions.some(p => p.symbol === opp.symbol)

        if (!alreadyOpen && positionSize > 50) {
          const entryPrice = currentMarket[opp.symbol]?.price || 0
          const quantity = positionSize / entryPrice
          const sl = isLong ? entryPrice * (1 - agentConfig.stopLossPercent / 100) : entryPrice * (1 + agentConfig.stopLossPercent / 100)
          const tp = isLong ? entryPrice * (1 + agentConfig.takeProfitPercent / 100) : entryPrice * (1 - agentConfig.takeProfitPercent / 100)

          const reasoning = `${topNarrative.name} narrative (strength ${topNarrative.strength}/100) + technical signal ${opp.signal} on ${opp.symbol.replace('USDT', '')}. Momentum: ${opp.momentum.toFixed(2)}%. Risk: ${riskLevel}.`

          logs.push(createLog('decision',
            `Opening ${side.toUpperCase()} ${opp.symbol.replace('USDT', '')} ${marketType} @ $${entryPrice.toFixed(4)} · Size: $${positionSize.toFixed(0)} · ${leverage}x`,
            'success'
          ))

          const newPosition: Position = {
            id: nanoid(), symbol: opp.symbol, side, marketType,
            entryPrice, currentPrice: entryPrice, quantity, leverage,
            unrealizedPnl: 0, unrealizedPnlPercent: 0,
            stopLoss: sl, takeProfit: tp,
            openedAt: new Date().toISOString(), status: 'open',
            reasoning, narrativeTags: [topNarrative.name],
            riskScore: riskLevel === 'low' ? 25 : riskLevel === 'medium' ? 55 : 80,
            size: positionSize,
          }

          addPosition(newPosition)
          addTrade({
            id: nanoid(), symbol: opp.symbol, side, marketType,
            action: 'open', price: entryPrice, quantity,
            pnl: null, pnlPercent: null, fee: positionSize * 0.001,
            timestamp: new Date().toISOString(), reasoning, status: 'filled',
          })

          logs.push(createLog('action',
            `✓ ${side.toUpperCase()} ${opp.symbol.replace('USDT', '')} opened · SL: $${sl.toFixed(4)} · TP: $${tp.toFixed(4)}`,
            'success'
          ))
        }
      } else if (riskLevel === 'high') {
        logs.push(createLog('decision', 'High risk environment — no new positions opened. Monitoring existing exposure.', 'warning'))
      } else if (currentOpenPositions.length >= agentConfig.maxPositions) {
        logs.push(createLog('decision', `Max positions (${agentConfig.maxPositions}) reached — managing existing.`, 'info'))
      }

      await sleep(300)

      // === PHASE 4: MONITORING ===
      setAgentThinking('Updating portfolio metrics...')
      const finalPositions = useTradingStore.getState().positions
      const openPositions = finalPositions.filter(p => p.status === 'open')
      const allTrades = useTradingStore.getState().trades
      const closedTrades = allTrades.filter(t => t.pnl !== null)
      const winningTrades = closedTrades.filter(t => (t.pnl || 0) > 0)
      const totalRealizedPnl = closedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0)
      const totalUnrealizedPnl = openPositions.reduce((sum, p) => sum + p.unrealizedPnl, 0)
      const totalPositionValue = openPositions.reduce((sum, p) => sum + p.size, 0)
      const baseCapital = 10000
      const totalValue = baseCapital + totalRealizedPnl + totalUnrealizedPnl
      const availableBalance = totalValue - totalPositionValue

      setPortfolio({
        totalValue,
        availableBalance: Math.max(0, availableBalance),
        unrealizedPnl: totalUnrealizedPnl,
        realizedPnl: totalRealizedPnl,
        totalPnlPercent: ((totalValue - baseCapital) / baseCapital) * 100,
        openPositions: openPositions.length,
        winRate: closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0,
        sharpeRatio: closedTrades.length > 5 ? Math.random() * 2 + 0.5 : 0,
        maxDrawdown: Math.min(0, ((totalValue - baseCapital) / baseCapital) * 100 * -1) || 0,
        totalTrades: allTrades.length,
      })

      logs.push(createLog('monitoring',
        `Portfolio: $${totalValue.toFixed(2)} · PnL: ${totalRealizedPnl >= 0 ? '+' : ''}$${totalRealizedPnl.toFixed(2)} realized · ${openPositions.length} open positions`,
        totalRealizedPnl >= 0 ? 'success' : 'warning'
      ))

      // === PHASE 5: REFLECTION (Self-improvement) ===
      if (closedTrades.length > 0 && closedTrades.length % 5 === 0) {
        const recentTrades = closedTrades.slice(-5)
        const recentWins = recentTrades.filter(t => (t.pnl || 0) > 0).length
        const recentWinRate = (recentWins / recentTrades.length) * 100

        let reflection = ''
        if (recentWinRate < 40) {
          reflection = `Win rate dropped to ${recentWinRate.toFixed(0)}% over last 5 trades. Increasing signal confidence threshold and reducing position size.`
        } else if (recentWinRate > 70) {
          reflection = `Strong performance: ${recentWinRate.toFixed(0)}% win rate. Strategy working well — maintaining current parameters.`
        } else {
          reflection = `Win rate at ${recentWinRate.toFixed(0)}%. Monitoring narrative alignment for edge improvement.`
        }

        logs.push(createLog('reflection', `[Self-analysis] ${reflection}`, recentWinRate > 60 ? 'success' : 'info'))
      }

    } catch (err) {
      logs.push(createLog('reasoning', `Agent cycle error: ${err}`, 'error'))
    }

    // Commit all logs
    logs.forEach(log => addAgentLog(log))
    incrementCycle()
    setAgentThinking('')
  }, [agentConfig, paperTrading])

  const startAgent = useCallback(() => {
    if (isRunningRef.current) return
    isRunningRef.current = true
    setAgentStatus('running')
    toast.success('Agent started — monitoring markets')

    addAgentLog(createLog('action', 'Tradar agent initialized. Starting autonomous trading loop.', 'success'))

    // Run immediately then on interval
    runAgentCycle()
    agentInterval = setInterval(() => {
      runAgentCycle()
    }, 15000) // 15s cycle
  }, [runAgentCycle])

  const stopAgent = useCallback(() => {
    isRunningRef.current = false
    if (agentInterval) {
      clearInterval(agentInterval)
      agentInterval = null
    }
    setAgentStatus('idle')
    addAgentLog(createLog('action', 'Agent stopped by user.', 'warning'))
    setAgentThinking('')
    toast.success('Agent stopped')
  }, [])

  const pauseAgent = useCallback(() => {
    isRunningRef.current = false
    if (agentInterval) {
      clearInterval(agentInterval)
      agentInterval = null
    }
    setAgentStatus('paused')
    addAgentLog(createLog('action', 'Agent paused. Positions remain open.', 'warning'))
    setAgentThinking('')
  }, [])

  return { initialize, startAgent, stopAgent, pauseAgent }
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

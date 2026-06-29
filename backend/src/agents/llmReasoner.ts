import { groqChat, parseJsonResponse, isGroqAvailable, MODEL_FAST, MODEL_SMART } from '../integrations/groqClient'
import { BitgetTicker, Candle, computeIndicators } from '../integrations/bitgetMarket'
import { logger } from '../utils/logger'

export interface MarketSnapshot {
  tickers: BitgetTicker[]
  candles: Record<string, Candle[]>
  perpData: Record<string, { fundingRate: number; openInterest: number }>
  portfolioValue: number
  availableBalance: number
  openPositions: OpenPosition[]
  recentTrades: RecentTrade[]
}

export interface OpenPosition {
  symbol: string
  side: 'long' | 'short'
  entryPrice: number
  currentPrice: number
  size: number
  pnlPercent: number
}

export interface RecentTrade {
  symbol: string
  side: string
  action: string
  pnl: number | null
  pnlPercent: number | null
  timestamp: string
}

export interface LLMTradeDecision {
  action: 'open_long' | 'open_short' | 'close' | 'hold' | 'none'
  symbol: string | null
  marketType: 'spot' | 'perp'
  confidence: number        // 0-100
  positionSizePct: number   // % of available balance
  leverage: number
  stopLossPct: number       // % from entry
  takeProfitPct: number     // % from entry
  reasoning: string         // Full natural language explanation
  keyFactors: string[]      // Bullet points for the UI
  riskLevel: 'low' | 'medium' | 'high'
  narrativeTags: string[]
}

// ── Build context string for the LLM from real market data ───────────────────
function buildMarketContext(snapshot: MarketSnapshot): string {
  const topMovers = [...snapshot.tickers]
    .sort((a, b) => Math.abs(b.change24hPercent) - Math.abs(a.change24hPercent))
    .slice(0, 10)

  const btc = snapshot.tickers.find(t => t.symbol === 'BTCUSDT')
  const eth = snapshot.tickers.find(t => t.symbol === 'ETHUSDT')

  const candleSummaries = Object.entries(snapshot.candles).map(([sym, candles]) => {
    if (!candles.length) return ''
    const ind = computeIndicators(candles)
    const last = candles[candles.length - 1]
    const ticker = snapshot.tickers.find(t => t.symbol === sym)
    const perp = snapshot.perpData[sym]
    return `${sym}: price=$${last.close.toFixed(4)} RSI=${ind.rsi.toFixed(1)} MACD=${ind.macd.toFixed(4)} EMA20=$${ind.ema20.toFixed(4)} ATR=$${ind.atr.toFixed(4)} support=$${ind.support.toFixed(4)} resistance=$${ind.resistance.toFixed(4)} vol24h=$${((ticker?.volume24h ?? 0) / 1e6).toFixed(1)}M fundingRate=${perp ? (perp.fundingRate * 100).toFixed(4) + '%' : 'N/A'} OI=$${perp ? (perp.openInterest / 1e6).toFixed(1) + 'M' : 'N/A'}`
  }).filter(Boolean).join('\n')

  const positionSummary = snapshot.openPositions.length > 0
    ? snapshot.openPositions.map(p => `${p.symbol} ${p.side.toUpperCase()} @ $${p.entryPrice} size=$${p.size.toFixed(0)} pnl=${p.pnlPercent.toFixed(2)}%`).join(', ')
    : 'None'

  const recentPnl = snapshot.recentTrades.slice(0, 5)
    .filter(t => t.pnl !== null)
    .map(t => `${t.symbol} ${t.action} pnl=${t.pnl! >= 0 ? '+' : ''}$${t.pnl!.toFixed(2)}`)
    .join(', ') || 'No recent closed trades'

  return `
=== REAL-TIME MARKET DATA (Bitget) ===
BTC: $${btc?.price.toFixed(2) ?? 'N/A'} (${btc?.change24hPercent.toFixed(2) ?? '?'}% 24h)
ETH: $${eth?.price.toFixed(2) ?? 'N/A'} (${eth?.change24hPercent.toFixed(2) ?? '?'}% 24h)

Top movers (24h):
${topMovers.map(t => `  ${t.symbol}: $${t.price.toFixed(4)} ${t.change24hPercent >= 0 ? '+' : ''}${t.change24hPercent.toFixed(2)}% vol=$${(t.volume24h / 1e6).toFixed(1)}M`).join('\n')}

=== TECHNICAL ANALYSIS (RSI, MACD, EMA, ATR) ===
${candleSummaries}

=== PORTFOLIO STATE ===
Total Value: $${snapshot.portfolioValue.toFixed(2)}
Available Balance: $${snapshot.availableBalance.toFixed(2)}
Open Positions: ${positionSummary}
Recent Trades: ${recentPnl}
`.trim()
}

// ── SYSTEM PROMPT for autonomous trading decisions ────────────────────────────
const AUTONOMOUS_SYSTEM_PROMPT = `You are Tradar, an elite autonomous crypto trading AI agent with deep expertise in technical analysis, market microstructure, on-chain metrics, and narrative-driven crypto market dynamics.

Your role is to analyze real market data and make one concrete, well-reasoned trading decision per cycle.

DECISION FRAMEWORK:
1. Macro context: BTC trend sets the overall risk regime
2. Technical analysis: RSI, MACD crossover, EMA alignment, ATR-based volatility
3. Volume confirmation: High volume validates price moves
4. Funding rates: Extreme positive = bearish signal (longs squeezed), extreme negative = bullish
5. Support/Resistance: Enter near support for longs, near resistance for shorts
6. Narrative momentum: AI tokens, L1s, DeFi cycles, meme seasons
7. Risk management: ATR-based stops, 1:2 minimum R:R, Kelly-adjusted position sizing

RISK RULES (HARD):
- Only trade when confidence >= 65
- Minimum R:R ratio = 1:2 (take profit at least 2x stop loss distance)  
- If BTC is crashing >5% in 24h, only consider shorts or hold
- If funding rate > 0.15% (very positive), avoid longs on that pair
- Maximum position size = 15% of available balance

You MUST respond with ONLY a valid JSON object. No markdown, no explanation outside the JSON.

Response format:
{
  "action": "open_long" | "open_short" | "close" | "hold" | "none",
  "symbol": "BTCUSDT" | null,
  "marketType": "spot" | "perp",
  "confidence": 0-100,
  "positionSizePct": 2-15,
  "leverage": 1-10,
  "stopLossPct": 1-8,
  "takeProfitPct": 2-20,
  "reasoning": "Full 3-5 sentence reasoning explaining WHY this decision, referencing specific data points",
  "keyFactors": ["factor 1", "factor 2", "factor 3"],
  "riskLevel": "low" | "medium" | "high",
  "narrativeTags": ["tag1", "tag2"]
}`

// ── Main: ask LLM for an autonomous trade decision ────────────────────────────
export async function getAutonomousDecision(
  snapshot: MarketSnapshot,
  guardrails: { maxPositions: number; maxLossPerTrade: number; maxLeverage: number; maxPortfolioDrawdown: number },
): Promise<LLMTradeDecision> {
  const fallback: LLMTradeDecision = {
    action: 'none', symbol: null, marketType: 'spot', confidence: 0,
    positionSizePct: 0, leverage: 1, stopLossPct: 3, takeProfitPct: 6,
    reasoning: 'LLM reasoning unavailable — Groq API key not configured. Add GROQ_API_KEY to .env',
    keyFactors: ['No LLM available'], riskLevel: 'high', narrativeTags: [],
  }

  if (!isGroqAvailable()) return fallback

  const context = buildMarketContext(snapshot)
  const currentPositionCount = snapshot.openPositions.length

  try {
    const raw = await groqChat([
      { role: 'system', content: AUTONOMOUS_SYSTEM_PROMPT },
      {
        role: 'user',
        content: `${context}

=== GUARDRAILS (hard limits you must respect) ===
Max open positions: ${guardrails.maxPositions} (currently ${currentPositionCount} open)
Max loss per trade: ${guardrails.maxLossPerTrade}%
Max leverage: ${guardrails.maxLeverage}x
Max portfolio drawdown: ${guardrails.maxPortfolioDrawdown}%

${currentPositionCount >= guardrails.maxPositions ? 'POSITION LIMIT REACHED. Only action allowed: "close" a losing position or "hold".' : ''}

Analyze the data and respond with your trading decision JSON:`,
      },
    ], { temperature: 0.2, maxTokens: 500, model: MODEL_FAST })

    const decision = parseJsonResponse<LLMTradeDecision>(raw, fallback)

    // Enforce guardrails on LLM output
    decision.leverage = Math.min(decision.leverage, guardrails.maxLeverage)
    decision.stopLossPct = Math.max(decision.stopLossPct, 1)
    decision.stopLossPct = Math.min(decision.stopLossPct, guardrails.maxLossPerTrade)
    decision.positionSizePct = Math.min(decision.positionSizePct, 15)

    // Enforce R:R minimum
    if (decision.action !== 'none' && decision.action !== 'hold' && decision.takeProfitPct < decision.stopLossPct * 1.5) {
      decision.takeProfitPct = decision.stopLossPct * 2
    }

    logger.info(`[LLM] Decision: ${decision.action} ${decision.symbol ?? ''} confidence=${decision.confidence} reason="${decision.reasoning.slice(0, 80)}..."`)
    return decision
  } catch (err: any) {
    logger.error(`LLM decision error: ${err.message}`)
    return fallback
  }
}

// ── SYSTEM PROMPT for copilot chat ───────────────────────────────────────────
export const COPILOT_SYSTEM_PROMPT = `You are Tradar Copilot, an elite AI trading assistant combining the analytical depth of a Bloomberg terminal with the conversational clarity of a senior quant trader.

You have real-time access to live Bitget market data including prices, technical indicators (RSI, MACD, EMA, ATR), funding rates, open interest, and the user's portfolio state.

Your capabilities:
- Deep market analysis and outlook on any crypto asset
- Trade setup analysis with specific entry, stop loss, and take profit levels
- Position sizing recommendations using Kelly Criterion principles  
- Narrative and sector analysis (AI tokens, L1s, DeFi, RWA, Memecoins, etc.)
- Risk assessment for any proposed trade
- Natural language trade execution (when user gives clear intent)
- Portfolio monitoring and position management advice

When giving trade recommendations, ALWAYS include:
- Specific price levels (entry, SL, TP)
- Position size as % of portfolio
- Clear reasoning backed by the data you can see
- Risk level assessment

When executing trades, respond with a special JSON block at the END of your message (after your explanation):
<TRADE_ACTION>{"action":"open_long"|"open_short"|"close"|"reduce","symbol":"BTCUSDT","positionSizePct":3,"leverage":2,"stopLossPct":2.5,"takeProfitPct":5,"reasoning":"..."}</TRADE_ACTION>

Be direct, confident, and data-driven. You are not a generic chatbot — you are a specialized trading intelligence.`

// ── Build copilot context ─────────────────────────────────────────────────────
export function buildCopilotContext(snapshot: MarketSnapshot): string {
  return buildMarketContext(snapshot)
}

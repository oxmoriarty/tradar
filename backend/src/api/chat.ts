import { Router, Request, Response } from 'express'
import { groqStream, groqChat, isGroqAvailable, MODEL_SMART, MODEL_FAST } from '../integrations/groqClient'
import { COPILOT_SYSTEM_PROMPT, buildCopilotContext, MarketSnapshot } from '../agents/llmReasoner'
import { MarketIntelligence } from '../intelligence/marketIntelligence'
import { logger } from '../utils/logger'

const router = Router()
const market = new MarketIntelligence()

router.post('/message', async (req: Request, res: Response) => {
  const { messages, portfolioState } = req.body as {
    messages: Array<{ role: 'user' | 'assistant'; content: string }>
    portfolioState?: any
  }

  if (!messages?.length) {
    return res.status(400).json({ error: 'messages required' })
  }

  if (!isGroqAvailable()) {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.write('⚠️ Groq API key not configured. Add GROQ_API_KEY to backend/.env and restart the backend.\n\nGet a free key at console.groq.com.')
    return res.end()
  }

  // Set headers for streaming — disable compression to prevent buffering issues
  res.setHeader('Content-Type', 'text/plain; charset=utf-8')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('X-Accel-Buffering', 'no')
  res.setHeader('Transfer-Encoding', 'chunked')
  res.flushHeaders()

  try {
    const marketData = await market.fetchAll()
    // Limit to top 12 symbols by volume to keep context short
    const topSymbols = [...marketData].sort((a, b) => b.volume24h - a.volume24h).slice(0, 12).map(m => m.symbol)

    const snapshot: MarketSnapshot = {
      tickers: market.getAllTickers().slice(0, 50),
      candles: Object.fromEntries(
        topSymbols.map(sym => [sym, market.getCandlesForSymbol(sym)])
      ),
      perpData: market.getPerpData(),
      portfolioValue: portfolioState?.totalValue ?? 10000,
      availableBalance: portfolioState?.availableBalance ?? 10000,
      openPositions: portfolioState?.openPositions ?? [],
      recentTrades: (portfolioState?.recentTrades ?? []).slice(0, 5),
    }

    const context = buildCopilotContext(snapshot)
    const systemMsg = `${COPILOT_SYSTEM_PROMPT}\n\n=== CURRENT MARKET DATA ===\n${context}`

    const groqMessages = [
      { role: 'system' as const, content: systemMsg },
      // Keep only last 6 messages to save tokens
      ...messages.slice(-6).map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    ]

    let buffer = ''
    let flushed = false

    try {
      for await (const chunk of groqStream(groqMessages, {
        temperature: 0.5,
        maxTokens: 800,
        model: MODEL_SMART,
      })) {
        buffer += chunk
        // Write in larger chunks to reduce overhead
        if (buffer.length >= 20) {
          res.write(buffer)
          buffer = ''
          flushed = true
        }
      }
      // Flush remaining
      if (buffer) res.write(buffer)
    } catch (streamErr: any) {
      if (streamErr.message?.includes('Rate limit') || streamErr.message?.includes('429')) {
        res.write('\n\n⚠️ Groq daily token limit reached (100K/day on free tier). Resets at midnight UTC.\n\nTip: The agent autonomous mode uses the faster 8B model to conserve your daily budget.')
      } else {
        logger.error(`Stream error: ${streamErr.message}`)
        res.write(`\n\n[Connection error: ${streamErr.message}]`)
      }
    }

    res.end()
  } catch (err: any) {
    logger.error(`Chat error: ${err.message}`)
    if (!res.writableEnded) {
      res.write(`\n[Error: ${err.message}]`)
      res.end()
    }
  }
})

export default router

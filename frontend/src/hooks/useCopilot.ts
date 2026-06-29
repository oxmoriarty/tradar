import { useState, useCallback, useRef } from 'react'
import { useTradingStore } from '@/stores/tradingStore'
import { useAuthStore } from '@/stores/authStore'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
  timestamp: Date
  tradeAction?: TradeAction | null
}

export interface TradeAction {
  action: 'open_long' | 'open_short' | 'close' | 'reduce'
  symbol: string
  positionSizePct: number
  leverage: number
  stopLossPct: number
  takeProfitPct: number
  reasoning: string
}

// Parse <TRADE_ACTION>{...}</TRADE_ACTION> from assistant message
function extractTradeAction(text: string): { clean: string; trade: TradeAction | null } {
  const match = text.match(/<TRADE_ACTION>([\s\S]*?)<\/TRADE_ACTION>/)
  if (!match) return { clean: text, trade: null }
  try {
    const trade = JSON.parse(match[1]) as TradeAction
    const clean = text.replace(/<TRADE_ACTION>[\s\S]*?<\/TRADE_ACTION>/, '').trim()
    return { clean, trade }
  } catch {
    return { clean: text, trade: null }
  }
}

export function useCopilot() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isStreaming, setIsStreaming] = useState(false)
  const abortRef = useRef<AbortController | null>(null)
  const { portfolio, positions, trades } = useTradingStore()

  const sendMessage = useCallback(async (userText: string) => {
    if (!userText.trim() || isStreaming) return

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: userText.trim(),
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMsg])
    setIsStreaming(true)

    // Placeholder assistant message
    const assistantId = crypto.randomUUID()
    setMessages(prev => [...prev, {
      id: assistantId, role: 'assistant', content: '', streaming: true, timestamp: new Date(),
    }])

    // Build history for API (last 10 turns)
    const history = [...messages, userMsg].slice(-10).map(m => ({
      role: m.role,
      content: m.content,
    }))

    const portfolioState = {
      totalValue: portfolio.totalValue,
      availableBalance: portfolio.availableBalance,
      openPositions: positions.filter(p => p.status === 'open').map(p => ({
        symbol: p.symbol, side: p.side, entryPrice: p.entryPrice,
        currentPrice: p.currentPrice, size: p.size, pnlPercent: p.unrealizedPnlPercent,
      })),
      recentTrades: trades.slice(0, 10).map(t => ({
        symbol: t.symbol, side: t.side, action: t.action,
        pnl: t.pnl, pnlPercent: t.pnlPercent, timestamp: t.timestamp,
      })),
    }

    abortRef.current = new AbortController()

    try {
      const res = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(useAuthStore.getState().token ? { Authorization: `Bearer ${useAuthStore.getState().token}` } : {}) },
        body: JSON.stringify({ messages: history, portfolioState }),
        signal: abortRef.current.signal,
      })

      if (!res.ok || !res.body) {
        throw new Error(`HTTP ${res.status}`)
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        fullText += chunk
        setMessages(prev => prev.map(m =>
          m.id === assistantId ? { ...m, content: fullText, streaming: true } : m
        ))
      }

      // Parse any trade action from the final message
      const { clean, trade } = extractTradeAction(fullText)

      setMessages(prev => prev.map(m =>
        m.id === assistantId
          ? { ...m, content: clean, streaming: false, tradeAction: trade }
          : m
      ))
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setMessages(prev => prev.map(m =>
          m.id === assistantId ? { ...m, content: m.content || '[Stopped]', streaming: false } : m
        ))
      } else {
        setMessages(prev => prev.map(m =>
          m.id === assistantId
            ? { ...m, content: `Connection error: ${err.message}. Ensure the backend is running on port 4000.`, streaming: false }
            : m
        ))
      }
    } finally {
      setIsStreaming(false)
      abortRef.current = null
    }
  }, [messages, isStreaming, portfolio, positions, trades])

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
  }, [])

  return { messages, isStreaming, sendMessage, stopStreaming, clearMessages }
}

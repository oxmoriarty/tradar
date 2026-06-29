/**
 * useAgentEngine — connects to the backend via Socket.IO.
 * Uses a true singleton socket stored on window to survive React StrictMode
 * double-mount and hot reloads without creating duplicate connections.
 */
import { useRef, useCallback, useEffect } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAppStore } from '@/stores/appStore'
import { useAuthStore } from '@/stores/authStore'
import { useTradingStore } from '@/stores/tradingStore'
import { nanoid } from '@/lib/utils'
import toast from 'react-hot-toast'

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000'

// True singleton — survives module re-evaluation in dev mode
declare global {
  interface Window { __tradarSocket?: Socket }
}

function getSocket(): Socket {
  if (!window.__tradarSocket || window.__tradarSocket.disconnected) {
    const token = useAuthStore.getState().token
    window.__tradarSocket = io(BACKEND_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: false,
      auth: { token },
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 5,
    })
  }
  return window.__tradarSocket
}

export function useAgentEngine() {
  const { guardrails, setAgentStatus } = useAppStore()
  const {
    setMarketData, updatePosition, addPosition, closePosition,
    addTrade, addAgentLog, setPortfolio, setNarratives,
    setAgentThinking, incrementCycle,
  } = useTradingStore()

  const listenersRegistered = useRef(false)

  const registerListeners = useCallback(() => {
    if (listenersRegistered.current) return
    listenersRegistered.current = true

    const s = getSocket()

    s.on('connect', () => {
      console.log('[Tradar] Socket connected')
    })

    s.on('connect_error', (err) => {
      console.warn('[Tradar] Socket connection error:', err.message)
    })

    s.on('disconnect', (reason) => {
      console.log('[Tradar] Socket disconnected:', reason)
    })

    // Real Bitget market data
    s.on('market:update', (data: any[]) => {
      const map: Record<string, any> = {}
      for (const m of data) map[m.symbol] = m
      setMarketData(map)
    })

    s.on('narrative:update', (narratives: any[]) => {
      setNarratives(narratives)
    })

    s.on('agent:status', (status: 'idle' | 'running' | 'paused' | 'error') => {
      setAgentStatus(status)
    })

    s.on('agent:thinking', (text: string) => {
      setAgentThinking(text)
    })

    s.on('agent:log', (log: any) => {
      addAgentLog({ id: log.id || nanoid(), ...log })
    })

    s.on('agent:cycle', () => {
      incrementCycle()
    })

    s.on('position:opened', (position: any) => {
      addPosition(position)
    })

    s.on('position:update', (updated: any) => {
      updatePosition(updated.id, updated)
    })

    s.on('trade:executed', (trade: any) => {
      addTrade(trade)
      if (['sl_hit', 'tp_hit', 'close'].includes(trade.action)) {
        const positions = useTradingStore.getState().positions
        const pos = positions.find(p => p.symbol === trade.symbol && p.status === 'open')
        if (pos) closePosition(pos.id)
      }
    })

    s.on('portfolio:update', (portfolio: any) => {
      setPortfolio(portfolio)
    })
  }, [])

  const initialize = useCallback(() => {
    registerListeners()
    const s = getSocket()
    if (!s.connected) s.connect()

    // Fetch initial market snapshot
    const token = useAuthStore.getState().token
    if (token) {
      fetch(`${BACKEND_URL}/api/market/snapshot`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then(r => r.json())
        .then(res => {
          if (res.data) {
            const map: Record<string, any> = {}
            for (const m of res.data) map[m.symbol] = m
            setMarketData(map)
          }
        })
        .catch(() => {
          console.warn('[Tradar] Backend not reachable for market snapshot')
        })
    }
  }, [registerListeners])

  const startAgent = useCallback(() => {
    registerListeners()
    const s = getSocket()

    const doStart = () => {
      s.emit('agent:start', guardrails)
      toast.success('Agent started')
    }

    if (s.connected) doStart()
    else {
      s.connect()
      s.once('connect', doStart)
    }
  }, [guardrails, registerListeners])

  const stopAgent = useCallback(() => {
    getSocket().emit('agent:stop')
    toast.success('Agent stopped')
  }, [])

  const pauseAgent = useCallback(() => {
    getSocket().emit('agent:pause')
  }, [])

  return { initialize, startAgent, stopAgent, pauseAgent }
}

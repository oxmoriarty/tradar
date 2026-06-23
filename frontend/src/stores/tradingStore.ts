import { create } from 'zustand'

export type Side = 'long' | 'short'
export type MarketType = 'spot' | 'perp'
export type PositionStatus = 'open' | 'closed' | 'pending'
export type TradeAction = 'open' | 'close' | 'modify' | 'tp_hit' | 'sl_hit'

export interface Position {
  id: string
  symbol: string
  side: Side
  marketType: MarketType
  entryPrice: number
  currentPrice: number
  quantity: number
  leverage: number
  unrealizedPnl: number
  unrealizedPnlPercent: number
  stopLoss: number
  takeProfit: number
  openedAt: string
  status: PositionStatus
  reasoning: string
  narrativeTags: string[]
  riskScore: number
  size: number
}

export interface Trade {
  id: string
  symbol: string
  side: Side
  marketType: MarketType
  action: TradeAction
  price: number
  quantity: number
  pnl: number | null
  pnlPercent: number | null
  fee: number
  timestamp: string
  reasoning: string
  status: 'filled' | 'failed' | 'pending'
}

export interface AgentLog {
  id: string
  timestamp: string
  phase: 'perception' | 'reasoning' | 'decision' | 'action' | 'monitoring' | 'reflection'
  message: string
  data?: Record<string, unknown>
  severity: 'info' | 'warning' | 'success' | 'error'
}

export interface PortfolioSnapshot {
  totalValue: number
  availableBalance: number
  unrealizedPnl: number
  realizedPnl: number
  totalPnlPercent: number
  openPositions: number
  winRate: number
  sharpeRatio: number
  maxDrawdown: number
  totalTrades: number
}

export interface MarketData {
  symbol: string
  price: number
  change24h: number
  change24hPercent: number
  volume24h: number
  openInterest?: number
  fundingRate?: number
  high24h: number
  low24h: number
  marketCap?: number
  narrative?: string[]
  sentiment?: number
  technicalSignal?: 'strong_buy' | 'buy' | 'neutral' | 'sell' | 'strong_sell'
}

export interface NarrativeSignal {
  id: string
  name: string
  strength: number
  trend: 'rising' | 'falling' | 'stable'
  tokens: string[]
  description: string
  timestamp: string
  source: string
}

interface TradingState {
  positions: Position[]
  trades: Trade[]
  agentLogs: AgentLog[]
  portfolio: PortfolioSnapshot
  marketData: Record<string, MarketData>
  narratives: NarrativeSignal[]
  agentThinking: string
  cycleCount: number
  lastCycleAt: string | null
  setPositions: (positions: Position[]) => void
  addPosition: (position: Position) => void
  updatePosition: (id: string, updates: Partial<Position>) => void
  closePosition: (id: string) => void
  addTrade: (trade: Trade) => void
  addAgentLog: (log: AgentLog) => void
  setPortfolio: (portfolio: PortfolioSnapshot) => void
  setMarketData: (data: Record<string, MarketData>) => void
  updateMarketData: (symbol: string, data: Partial<MarketData>) => void
  setNarratives: (narratives: NarrativeSignal[]) => void
  setAgentThinking: (text: string) => void
  incrementCycle: () => void
}

const defaultPortfolio: PortfolioSnapshot = {
  totalValue: 10000,
  availableBalance: 10000,
  unrealizedPnl: 0,
  realizedPnl: 0,
  totalPnlPercent: 0,
  openPositions: 0,
  winRate: 0,
  sharpeRatio: 0,
  maxDrawdown: 0,
  totalTrades: 0,
}

export const useTradingStore = create<TradingState>((set) => ({
  positions: [],
  trades: [],
  agentLogs: [],
  portfolio: defaultPortfolio,
  marketData: {},
  narratives: [],
  agentThinking: '',
  cycleCount: 0,
  lastCycleAt: null,

  setPositions: (positions) => set({ positions }),
  addPosition: (position) =>
    set((s) => ({ positions: [position, ...s.positions] })),
  updatePosition: (id, updates) =>
    set((s) => ({
      positions: s.positions.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    })),
  closePosition: (id) =>
    set((s) => ({
      positions: s.positions.map((p) =>
        p.id === id ? { ...p, status: 'closed' } : p
      ),
    })),
  addTrade: (trade) =>
    set((s) => ({ trades: [trade, ...s.trades].slice(0, 200) })),
  addAgentLog: (log) =>
    set((s) => ({ agentLogs: [log, ...s.agentLogs].slice(0, 500) })),
  setPortfolio: (portfolio) => set({ portfolio }),
  setMarketData: (data) => set({ marketData: data }),
  updateMarketData: (symbol, data) =>
    set((s) => ({
      marketData: {
        ...s.marketData,
        [symbol]: { ...s.marketData[symbol], ...data },
      },
    })),
  setNarratives: (narratives) => set({ narratives }),
  setAgentThinking: (text) => set({ agentThinking: text }),
  incrementCycle: () =>
    set((s) => ({
      cycleCount: s.cycleCount + 1,
      lastCycleAt: new Date().toISOString(),
    })),
}))

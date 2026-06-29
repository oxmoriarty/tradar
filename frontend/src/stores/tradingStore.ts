import { create } from 'zustand'

export type Side = 'long' | 'short'
export type MarketType = 'spot' | 'perp'
export type PositionStatus = 'open' | 'closed' | 'pending'
export type TradeAction = 'open' | 'close' | 'modify' | 'tp_hit' | 'sl_hit'
export type TechSignal = 'strong_buy' | 'buy' | 'neutral' | 'sell' | 'strong_sell'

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
  high24h: number
  low24h: number
  openInterest?: number
  fundingRate?: number
  marketCap?: number
  narrative?: string[]
  sentiment?: number
  technicalSignal?: TechSignal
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
  setPositions: (p: Position[]) => void
  addPosition: (p: Position) => void
  updatePosition: (id: string, u: Partial<Position>) => void
  closePosition: (id: string) => void
  addTrade: (t: Trade) => void
  addAgentLog: (l: AgentLog) => void
  setPortfolio: (p: PortfolioSnapshot) => void
  setMarketData: (d: Record<string, MarketData>) => void
  updateMarketData: (sym: string, d: Partial<MarketData>) => void
  setNarratives: (n: NarrativeSignal[]) => void
  setAgentThinking: (t: string) => void
  incrementCycle: () => void
}

const defaultPortfolio: PortfolioSnapshot = {
  totalValue: 10000, availableBalance: 10000, unrealizedPnl: 0, realizedPnl: 0,
  totalPnlPercent: 0, openPositions: 0, winRate: 0, sharpeRatio: 0, maxDrawdown: 0, totalTrades: 0,
}

export const useTradingStore = create<TradingState>((set) => ({
  positions: [], trades: [], agentLogs: [],
  portfolio: defaultPortfolio, marketData: {}, narratives: [],
  agentThinking: '', cycleCount: 0, lastCycleAt: null,

  setPositions: (positions) => set({ positions }),
  addPosition:  (position)  => set(s => ({ positions: [position, ...s.positions] })),
  updatePosition: (id, u)   => set(s => ({ positions: s.positions.map(p => p.id === id ? { ...p, ...u } : p) })),
  closePosition:  (id)      => set(s => ({ positions: s.positions.map(p => p.id === id ? { ...p, status: 'closed' } : p) })),
  addTrade:    (trade)      => set(s => ({ trades: [trade, ...s.trades].slice(0, 500) })),
  addAgentLog: (log)        => set(s => ({ agentLogs: [log, ...s.agentLogs].slice(0, 1000) })),
  setPortfolio:   (portfolio) => set({ portfolio }),
  setMarketData:  (data)      => set({ marketData: data }),
  updateMarketData: (sym, d)  => set(s => ({ marketData: { ...s.marketData, [sym]: { ...s.marketData[sym], ...d } } })),
  setNarratives: (narratives) => set({ narratives }),
  setAgentThinking: (t)       => set({ agentThinking: t }),
  incrementCycle: ()          => set(s => ({ cycleCount: s.cycleCount + 1, lastCycleAt: new Date().toISOString() })),
}))

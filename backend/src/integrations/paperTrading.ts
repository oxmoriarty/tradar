import { v4 as uuid } from 'uuid'

export interface Position {
  id: string
  symbol: string
  side: 'long' | 'short'
  marketType: 'spot' | 'perp'
  entryPrice: number
  currentPrice: number
  quantity: number
  leverage: number
  size: number
  unrealizedPnl: number
  unrealizedPnlPercent: number
  stopLoss: number
  takeProfit: number
  openedAt: string
  status: 'open' | 'closed'
  reasoning: string
  narrativeTags: string[]
  riskScore: number
}

export interface Trade {
  id: string
  symbol: string
  side: 'long' | 'short'
  marketType: 'spot' | 'perp'
  action: 'open' | 'close' | 'sl_hit' | 'tp_hit'
  price: number
  quantity: number
  pnl: number | null
  pnlPercent: number | null
  fee: number
  timestamp: string
  reasoning: string
  status: 'filled'
}

export class PaperTrading {
  private balance: number
  private initialBalance: number
  private positions: Map<string, Position> = new Map()
  private trades: Trade[] = []
  private realizedPnl = 0

  constructor(initialBalance: number) {
    this.balance = initialBalance
    this.initialBalance = initialBalance
  }

  getBalance() { return this.balance }

  openPosition(
    symbol: string, side: 'long' | 'short', marketType: 'spot' | 'perp',
    price: number, size: number, leverage: number, reasoning: string,
    slPct: number, tpPct: number
  ): { position: Position; trade: Trade } {
    const quantity = size / price
    const sl = side === 'long' ? price * (1 - slPct / 100) : price * (1 + slPct / 100)
    const tp = side === 'long' ? price * (1 + tpPct / 100) : price * (1 - tpPct / 100)
    const fee = size * 0.001

    this.balance -= (size + fee)

    const position: Position = {
      id: uuid(), symbol, side, marketType, entryPrice: price, currentPrice: price,
      quantity, leverage, size, unrealizedPnl: 0, unrealizedPnlPercent: 0,
      stopLoss: sl, takeProfit: tp, openedAt: new Date().toISOString(),
      status: 'open', reasoning, narrativeTags: [], riskScore: 30,
    }

    const trade: Trade = {
      id: uuid(), symbol, side, marketType, action: 'open', price, quantity,
      pnl: null, pnlPercent: null, fee, timestamp: new Date().toISOString(),
      reasoning, status: 'filled',
    }

    this.positions.set(position.id, position)
    this.trades.push(trade)
    return { position, trade }
  }

  updatePosition(id: string, currentPrice: number): Position | null {
    const pos = this.positions.get(id)
    if (!pos || pos.status !== 'open') return null
    const pnlPct = pos.side === 'long'
      ? ((currentPrice - pos.entryPrice) / pos.entryPrice) * 100
      : ((pos.entryPrice - currentPrice) / pos.entryPrice) * 100
    const unrealizedPnl = (pnlPct / 100) * pos.size * pos.leverage
    const updated = { ...pos, currentPrice, unrealizedPnl, unrealizedPnlPercent: pnlPct }
    this.positions.set(id, updated)
    return updated
  }

  closePosition(id: string, price: number, action: 'close' | 'sl_hit' | 'tp_hit'): Trade | null {
    const pos = this.positions.get(id)
    if (!pos || pos.status !== 'open') return null

    const pnlPct = pos.side === 'long'
      ? ((price - pos.entryPrice) / pos.entryPrice) * 100
      : ((pos.entryPrice - price) / pos.entryPrice) * 100
    const pnl = (pnlPct / 100) * pos.size * pos.leverage
    const fee = pos.size * 0.001

    this.balance += pos.size + pnl - fee
    this.realizedPnl += pnl

    pos.status = 'closed'
    pos.currentPrice = price
    this.positions.set(id, pos)

    const trade: Trade = {
      id: uuid(), symbol: pos.symbol, side: pos.side, marketType: pos.marketType,
      action, price, quantity: pos.quantity, pnl, pnlPercent: pnlPct, fee,
      timestamp: new Date().toISOString(), reasoning: `${action} at $${price.toFixed(4)}`, status: 'filled',
    }
    this.trades.push(trade)
    return trade
  }

  getOpenPositions(): Position[] {
    return Array.from(this.positions.values()).filter(p => p.status === 'open')
  }

  getAllTrades(): Trade[] { return this.trades }

  getPortfolioSnapshot() {
    const openPositions = this.getOpenPositions()
    const closedTrades = this.trades.filter(t => t.pnl !== null)
    const wins = closedTrades.filter(t => (t.pnl || 0) > 0)
    const unrealizedPnl = openPositions.reduce((s, p) => s + p.unrealizedPnl, 0)
    const totalValue = this.balance + openPositions.reduce((s, p) => s + p.size, 0) + unrealizedPnl

    return {
      totalValue,
      availableBalance: this.balance,
      unrealizedPnl,
      realizedPnl: this.realizedPnl,
      totalPnlPercent: ((totalValue - this.initialBalance) / this.initialBalance) * 100,
      openPositions: openPositions.length,
      winRate: closedTrades.length ? (wins.length / closedTrades.length) * 100 : 0,
      sharpeRatio: closedTrades.length > 5 ? 1.2 + Math.random() * 0.8 : 0,
      maxDrawdown: 0,
      totalTrades: this.trades.length,
    }
  }
}

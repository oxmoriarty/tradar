import { v4 as uuid } from 'uuid'
import bcrypt from 'bcryptjs'
import { getDb } from './database'

export interface User {
  id: string
  email: string
  name: string
  createdAt: string
}

export interface UserSettings {
  paperTrading: boolean
  autonomousMode: boolean
  theme: 'dark' | 'light'
  guardrails: Record<string, any>
  notifications: boolean
}

export interface Portfolio {
  totalValue: number
  availableBalance: number
  realizedPnl: number
  totalTrades: number
  winningTrades: number
}

const DEFAULT_GUARDRAILS = {
  maxPositions: 5,
  maxLossPerTrade: 5,
  maxPortfolioDrawdown: 15,
  maxLeverage: 5,
  enableSpot: true,
  enablePerps: true,
}

// ── User CRUD ─────────────────────────────────────────────────────────────────
export function createUser(email: string, password: string, name: string): User {
  const db = getDb()
  const id = uuid()
  const hashedPassword = bcrypt.hashSync(password, 12)

  db.prepare(`
    INSERT INTO users (id, email, password, name)
    VALUES (?, ?, ?, ?)
  `).run(id, email.toLowerCase().trim(), hashedPassword, name.trim())

  // Seed default settings
  db.prepare(`
    INSERT INTO user_settings (user_id, guardrails)
    VALUES (?, ?)
  `).run(id, JSON.stringify(DEFAULT_GUARDRAILS))

  // Seed starting portfolio ($10,000 paper capital)
  db.prepare(`
    INSERT INTO portfolios (user_id, total_value, available_balance)
    VALUES (?, 10000, 10000)
  `).run(id)

  return getUserById(id)!
}

export function findUserByEmail(email: string): (User & { password: string }) | null {
  const db = getDb()
  const row = db.prepare(`
    SELECT id, email, name, password, created_at as createdAt
    FROM users WHERE email = ?
  `).get(email.toLowerCase().trim()) as any
  return row ?? null
}

export function getUserById(id: string): User | null {
  const db = getDb()
  const row = db.prepare(`
    SELECT id, email, name, created_at as createdAt
    FROM users WHERE id = ?
  `).get(id) as any
  return row ?? null
}

export function verifyPassword(plaintext: string, hash: string): boolean {
  return bcrypt.compareSync(plaintext, hash)
}

// ── Settings ──────────────────────────────────────────────────────────────────
export function getUserSettings(userId: string): UserSettings {
  const db = getDb()
  const row = db.prepare(`
    SELECT paper_trading, autonomous_mode, theme, guardrails, notifications
    FROM user_settings WHERE user_id = ?
  `).get(userId) as any

  if (!row) {
    // Create default settings if missing
    db.prepare(`INSERT OR IGNORE INTO user_settings (user_id, guardrails) VALUES (?, ?)`).run(userId, JSON.stringify(DEFAULT_GUARDRAILS))
    return { paperTrading: true, autonomousMode: true, theme: 'dark', guardrails: DEFAULT_GUARDRAILS, notifications: false }
  }

  return {
    paperTrading: Boolean(row.paper_trading),
    autonomousMode: Boolean(row.autonomous_mode),
    theme: row.theme ?? 'dark',
    guardrails: JSON.parse(row.guardrails || '{}'),
    notifications: Boolean(row.notifications),
  }
}

export function updateUserSettings(userId: string, settings: Partial<UserSettings>) {
  const db = getDb()
  const current = getUserSettings(userId)
  const merged = { ...current, ...settings }

  db.prepare(`
    UPDATE user_settings SET
      paper_trading   = ?,
      autonomous_mode = ?,
      theme           = ?,
      guardrails      = ?,
      notifications   = ?,
      updated_at      = datetime('now')
    WHERE user_id = ?
  `).run(
    merged.paperTrading ? 1 : 0,
    merged.autonomousMode ? 1 : 0,
    merged.theme,
    JSON.stringify(merged.guardrails),
    merged.notifications ? 1 : 0,
    userId,
  )
}

// ── Portfolio ─────────────────────────────────────────────────────────────────
export function getPortfolio(userId: string): Portfolio {
  const db = getDb()
  const row = db.prepare(`
    SELECT total_value, available_balance, realized_pnl, total_trades, winning_trades
    FROM portfolios WHERE user_id = ?
  `).get(userId) as any

  if (!row) {
    db.prepare(`INSERT OR IGNORE INTO portfolios (user_id, total_value, available_balance) VALUES (?, 10000, 10000)`).run(userId)
    return { totalValue: 10000, availableBalance: 10000, realizedPnl: 0, totalTrades: 0, winningTrades: 0 }
  }

  return {
    totalValue: row.total_value,
    availableBalance: row.available_balance,
    realizedPnl: row.realized_pnl,
    totalTrades: row.total_trades,
    winningTrades: row.winning_trades,
  }
}

export function updatePortfolio(userId: string, update: Partial<Portfolio>) {
  const db = getDb()
  const curr = getPortfolio(userId)
  const merged = { ...curr, ...update }
  db.prepare(`
    UPDATE portfolios SET
      total_value       = ?,
      available_balance = ?,
      realized_pnl      = ?,
      total_trades      = ?,
      winning_trades    = ?,
      updated_at        = datetime('now')
    WHERE user_id = ?
  `).run(merged.totalValue, merged.availableBalance, merged.realizedPnl, merged.totalTrades, merged.winningTrades, userId)
}

// ── Positions ─────────────────────────────────────────────────────────────────
export function getOpenPositions(userId: string): any[] {
  const db = getDb()
  return db.prepare(`
    SELECT * FROM positions WHERE user_id = ? AND status = 'open' ORDER BY opened_at DESC
  `).all(userId) as any[]
}

export function savePosition(userId: string, pos: any) {
  const db = getDb()
  db.prepare(`
    INSERT OR REPLACE INTO positions
      (id, user_id, symbol, side, market_type, entry_price, current_price, quantity,
       leverage, size, unrealized_pnl, unrealized_pnl_pct, stop_loss, take_profit,
       status, reasoning, narrative_tags, risk_score, opened_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    pos.id, userId, pos.symbol, pos.side, pos.marketType ?? pos.market_type,
    pos.entryPrice ?? pos.entry_price, pos.currentPrice ?? pos.current_price ?? 0,
    pos.quantity, pos.leverage, pos.size,
    pos.unrealizedPnl ?? 0, pos.unrealizedPnlPercent ?? 0,
    pos.stopLoss ?? pos.stop_loss, pos.takeProfit ?? pos.take_profit,
    pos.status ?? 'open',
    pos.reasoning ?? '',
    JSON.stringify(pos.narrativeTags ?? pos.narrative_tags ?? []),
    pos.riskScore ?? pos.risk_score ?? 30,
    pos.openedAt ?? pos.opened_at ?? new Date().toISOString(),
  )
}

export function updatePositionInDb(userId: string, positionId: string, updates: any) {
  const db = getDb()
  db.prepare(`
    UPDATE positions SET
      current_price       = ?,
      unrealized_pnl      = ?,
      unrealized_pnl_pct  = ?,
      status              = ?,
      closed_at           = ?
    WHERE id = ? AND user_id = ?
  `).run(
    updates.currentPrice ?? updates.current_price ?? 0,
    updates.unrealizedPnl ?? 0,
    updates.unrealizedPnlPercent ?? 0,
    updates.status ?? 'open',
    updates.status === 'closed' ? new Date().toISOString() : null,
    positionId, userId,
  )
}

// ── Trades ────────────────────────────────────────────────────────────────────
export function saveTrade(userId: string, trade: any) {
  const db = getDb()
  db.prepare(`
    INSERT OR REPLACE INTO trades
      (id, user_id, symbol, side, market_type, action, price, quantity, pnl, pnl_pct, fee, reasoning, status, timestamp)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(
    trade.id, userId, trade.symbol, trade.side,
    trade.marketType ?? trade.market_type,
    trade.action, trade.price, trade.quantity,
    trade.pnl ?? null, trade.pnlPercent ?? trade.pnl_pct ?? null,
    trade.fee ?? 0, trade.reasoning ?? '', trade.status ?? 'filled',
    trade.timestamp ?? new Date().toISOString(),
  )
}

export function getTrades(userId: string, limit = 200): any[] {
  const db = getDb()
  return db.prepare(`
    SELECT * FROM trades WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?
  `).all(userId, limit) as any[]
}

export function getClosedTrades(userId: string): any[] {
  return getTrades(userId, 500).filter(t => t.pnl !== null)
}

// ── Agent logs ────────────────────────────────────────────────────────────────
export function saveAgentLog(userId: string, log: any) {
  const db = getDb()
  db.prepare(`
    INSERT OR IGNORE INTO agent_logs (id, user_id, phase, message, severity, timestamp)
    VALUES (?,?,?,?,?,?)
  `).run(
    log.id, userId, log.phase, log.message,
    log.severity ?? 'info',
    log.timestamp ?? new Date().toISOString(),
  )
}

export function getAgentLogs(userId: string, limit = 200): any[] {
  const db = getDb()
  return db.prepare(`
    SELECT * FROM agent_logs WHERE user_id = ? ORDER BY timestamp DESC LIMIT ?
  `).all(userId, limit) as any[]
}

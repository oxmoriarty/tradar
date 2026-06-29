import Database from 'better-sqlite3'
import path from 'path'
import { logger } from '../utils/logger'

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'tradar.db')

let db: Database.Database

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')  // better concurrent read performance
    db.pragma('foreign_keys = ON')
    initSchema()
    logger.info(`SQLite database ready: ${DB_PATH}`)
  }
  return db
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id          TEXT PRIMARY KEY,
      email       TEXT UNIQUE NOT NULL,
      password    TEXT NOT NULL,
      name        TEXT NOT NULL,
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_settings (
      user_id           TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      paper_trading     INTEGER NOT NULL DEFAULT 1,
      autonomous_mode   INTEGER NOT NULL DEFAULT 1,
      theme             TEXT NOT NULL DEFAULT 'dark',
      guardrails        TEXT NOT NULL DEFAULT '{}',
      notifications     INTEGER NOT NULL DEFAULT 0,
      updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS portfolios (
      user_id             TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      total_value         REAL NOT NULL DEFAULT 10000,
      available_balance   REAL NOT NULL DEFAULT 10000,
      realized_pnl        REAL NOT NULL DEFAULT 0,
      total_trades        INTEGER NOT NULL DEFAULT 0,
      winning_trades      INTEGER NOT NULL DEFAULT 0,
      updated_at          TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS positions (
      id                    TEXT PRIMARY KEY,
      user_id               TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      symbol                TEXT NOT NULL,
      side                  TEXT NOT NULL,
      market_type           TEXT NOT NULL,
      entry_price           REAL NOT NULL,
      current_price         REAL NOT NULL DEFAULT 0,
      quantity              REAL NOT NULL,
      leverage              REAL NOT NULL DEFAULT 1,
      size                  REAL NOT NULL,
      unrealized_pnl        REAL NOT NULL DEFAULT 0,
      unrealized_pnl_pct    REAL NOT NULL DEFAULT 0,
      stop_loss             REAL NOT NULL,
      take_profit           REAL NOT NULL,
      status                TEXT NOT NULL DEFAULT 'open',
      reasoning             TEXT,
      narrative_tags        TEXT DEFAULT '[]',
      risk_score            REAL DEFAULT 30,
      opened_at             TEXT NOT NULL DEFAULT (datetime('now')),
      closed_at             TEXT
    );

    CREATE TABLE IF NOT EXISTS trades (
      id            TEXT PRIMARY KEY,
      user_id       TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      symbol        TEXT NOT NULL,
      side          TEXT NOT NULL,
      market_type   TEXT NOT NULL,
      action        TEXT NOT NULL,
      price         REAL NOT NULL,
      quantity      REAL NOT NULL,
      pnl           REAL,
      pnl_pct       REAL,
      fee           REAL NOT NULL DEFAULT 0,
      reasoning     TEXT,
      status        TEXT NOT NULL DEFAULT 'filled',
      timestamp     TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS agent_logs (
      id          TEXT PRIMARY KEY,
      user_id     TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      phase       TEXT NOT NULL,
      message     TEXT NOT NULL,
      severity    TEXT NOT NULL DEFAULT 'info',
      timestamp   TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_positions_user   ON positions(user_id, status);
    CREATE INDEX IF NOT EXISTS idx_trades_user      ON trades(user_id);
    CREATE INDEX IF NOT EXISTS idx_agent_logs_user  ON agent_logs(user_id, timestamp);
  `)
}

export default getDb

# Tradar — Your edge in the market.

> Autonomous AI trading agent for crypto markets — spot and perpetual futures.

Tradar is a full-stack autonomous AI trading agent that continuously perceives market conditions, reasons about opportunities, executes trades, and actively manages risk. It uses a closed-loop self-improvement system to learn from past decisions.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    TRADAR AGENT LOOP                     │
│                                                          │
│  PERCEPTION → REASONING → DECISION → ACTION → MONITOR  │
│       ↑                                      │          │
│       └──────────── REFLECTION ──────────────┘          │
└─────────────────────────────────────────────────────────┘

Frontend (React + Vite)
  ├── Dashboard — Portfolio overview, open positions, P&L
  ├── Agent — Live reasoning log, agent controls
  ├── Markets — Real-time market scanner
  ├── Positions — Open/closed positions + trade log
  ├── Intelligence — Narrative heatmap + self-analysis
  └── Settings — Risk params + API keys

Backend (Node.js + Express + Socket.io)
  ├── Agent Orchestrator — Main agent loop
  ├── Market Intelligence — Price + signal engine
  ├── Narrative Engine — Sector/narrative scoring
  ├── Risk Engine — Exposure + drawdown management
  └── Paper Trading — Simulated execution layer
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- npm 9+

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/tradar.git
cd tradar

# Install all dependencies
npm install
cd frontend && npm install && cd ..
cd backend && npm install && cd ..
```

### 2. Configure Environment

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your API keys (optional for paper trading)
```

### 3. Run Development

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Visit `http://localhost:3000`

### 4. Run Production Build

```bash
cd frontend && npm run build
cd ../backend && npm start
```

---

## API Keys Setup

### Bitget API
1. Login to [bitget.com](https://www.bitget.com)
2. Settings → API Management → Create API
3. Enable: **Read** + **Trade** permissions
4. Add your IP to whitelist (recommended)
5. Copy API Key, Secret Key, Passphrase → paste in Tradar Settings

### Anthropic API (for AI reasoning)
1. [console.anthropic.com](https://console.anthropic.com)
2. API Keys → Create Key
3. Copy `sk-ant-...` key → paste in Tradar Settings

> **Note:** Paper Trading mode works without any API keys. All simulations use live-feed market data with simulated execution.

---

## Agent Capabilities

### Perception Layer
- Real-time price action across 8+ major pairs
- Volume, open interest, funding rates
- News and social sentiment scoring
- On-chain activity signals
- Narrative strength detection

### Reasoning Layer
- Opportunity scoring (technical + narrative + sentiment)
- Market regime detection (bull/bear/neutral/high-vol)
- Risk assessment (low/medium/high)
- Capital allocation logic

### Decision Layer
- Entry/exit decision engine
- Stop-loss and take-profit placement
- Position sizing (% of portfolio per risk level)
- Max drawdown enforcement

### Action Layer (Paper + Live)
- Open spot and perpetual positions
- Close positions at SL/TP or manually
- Modify position parameters
- Capital rebalancing

### Monitoring Layer
- Real-time P&L tracking
- Portfolio health metrics
- Win rate, Sharpe ratio tracking
- Drawdown monitoring

### Reflection Layer (Closed-Loop)
- Reviews last N closed trades
- Adjusts signal threshold based on performance
- Self-analysis logs visible in Intelligence tab

---

## Narrative Intelligence

Tradar tracks 6 major crypto market narratives:

| Narrative | Tokens | Description |
|---|---|---|
| AI & DePin | FET, RENDER, WLD, TAO | AI compute & decentralized infra |
| RWA Tokenization | ONDO, CFG, MPL | Real-world assets on-chain |
| Memecoins | DOGE, SHIB, PEPE, WIF | Community-driven speculation |
| Layer 2 Scaling | ARB, OP, MATIC | Ethereum scaling solutions |
| DeFi Revival | UNI, AAVE, CRV | Decentralized finance protocols |
| Robotics & Physical AI | MANA, ATLAS, IRON | Physical world automation |

---

## Trading Modes

### Paper Trading (Default)
- Simulated $10,000 starting capital
- Real market data, simulated execution
- Full P&L tracking, no real risk
- Switch ON by default

### Live Trading
- Requires Bitget API keys
- Real orders via Bitget REST API
- Start with small capital to test
- All risk controls enforced

---

## Risk Management

- **Max Positions**: Configurable (default: 3)
- **Risk Per Trade**: % of portfolio (default: 2%)
- **Stop Loss**: Configurable (default: 3%)
- **Take Profit**: Configurable (default: 6%)
- **Max Drawdown**: Hard limit (default: 10%)
- **Leverage**: Perp only, configurable (default: 3x)

---

## Paper Trading Log Format

The agent logs every trade with:
- Timestamp (ISO 8601)
- Trading pair
- Direction (long/short)
- Market type (spot/perp)
- Entry/exit price
- Quantity
- P&L and P&L %
- Fee
- Reasoning (narrative + signal)

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| State | Zustand |
| Charts | Recharts |
| Animations | Framer Motion |
| Styling | Tailwind CSS |
| Backend | Node.js, Express, Socket.io |
| AI | Anthropic Claude API |
| Exchange | Bitget REST + MCP |
| Runtime | tsx (dev), Node.js (prod) |

---

## Project Structure

```
tradar/
├── frontend/
│   └── src/
│       ├── components/    # UI components
│       ├── pages/         # Route pages
│       ├── stores/        # Zustand state
│       ├── hooks/         # Agent engine hook
│       ├── lib/           # Utilities
│       └── styles/        # Global CSS
├── backend/
│   └── src/
│       ├── agents/        # Orchestrator
│       ├── intelligence/  # Market + Narrative + Risk engines
│       ├── integrations/  # Paper trading + Bitget
│       └── api/           # REST routes
└── README.md
```

---

## Bitget Integration

Tradar integrates with the Bitget ecosystem:

- **Bitget Agent Hub**: 58 trading APIs for spot + futures
- **MCP Server**: One-line setup for agent tool use
- **Bitget Playbook**: Strategy testing and deployment

```bash
# Install Bitget MCP
npx bitget-hub upgrade-all --target claude

# Add to Claude Code
claude mcp add -s user \
  --env BITGET_API_KEY=your-key \
  --env BITGET_SECRET_KEY=your-secret \
  --env BITGET_PASSPHRASE=your-passphrase \
  bitget -- npx -y bitget-mcp-server
```

---

Built with ❤️ by Tradar Team

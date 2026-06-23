# Tradar — Installation & Setup Guide

## Requirements

- **Node.js** v18 or higher — [nodejs.org](https://nodejs.org)
- **npm** v9 or higher (included with Node.js)
- A modern browser (Chrome, Firefox, Edge, Safari)

---

## Step 1 — Install Node.js

```bash
# Check if already installed
node --version   # should show v18+
npm --version    # should show v9+
```

If not installed: download from https://nodejs.org (choose LTS version)

---

## Step 2 — Extract the Project

Unzip `tradar.zip` to your preferred directory:

```bash
unzip tradar.zip
cd tradar
```

---

## Step 3 — Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

---

## Step 4 — Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

---

## Step 5 — Configure Environment (Optional)

Copy the example env file:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your keys:

```env
PORT=4000
BITGET_API_KEY=your_bitget_api_key
BITGET_SECRET_KEY=your_bitget_secret_key
BITGET_PASSPHRASE=your_bitget_passphrase
ANTHROPIC_API_KEY=sk-ant-your-key
```

> **Skip this step** if using Paper Trading mode — no API keys needed.

---

## Step 6 — Start the Application

You need **two terminal windows**.

### Terminal 1 — Start Backend

```bash
cd tradar/backend
npm run dev
```

You should see:
```
[HH:MM:SS] info: Tradar backend running on port 4000
```

### Terminal 2 — Start Frontend

```bash
cd tradar/frontend
npm run dev
```

You should see:
```
  VITE v5.x  ready in XXX ms
  ➜  Local:   http://localhost:3000/
```

---

## Step 7 — Open Tradar

Visit: **http://localhost:3000**

You'll see the onboarding screen. Choose Paper Trading to start immediately.

---

## Step 8 — Start the Agent

1. Complete onboarding (takes ~1 minute)
2. Go to **Agent** page in the sidebar
3. Click **Start Agent**
4. Watch the reasoning log populate in real time
5. Check **Dashboard** for portfolio performance
6. Check **Positions** tab for opened trades

---

## API Key Setup (For Live Trading)

### Bitget API Keys
1. Log in at [bitget.com](https://www.bitget.com)
2. Top-right avatar → **Settings** → **API Management**
3. Click **Create API**
4. Set permissions: ✅ Read + ✅ Trade (do NOT enable Withdraw)
5. Add your server IP to whitelist (or leave blank for any IP)
6. Copy: **API Key**, **Secret Key**, **Passphrase**
7. In Tradar: **Settings** → paste all three keys → Save

### Anthropic API Key (for AI reasoning)
1. Visit [console.anthropic.com](https://console.anthropic.com)
2. **API Keys** → **Create Key**
3. Copy `sk-ant-api03-...` key
4. In Tradar: **Settings** → Anthropic API Key → Save

### Bitget MCP Server (for Claude Code integration)
```bash
# Install Bitget Hub
npx bitget-hub upgrade-all --target claude

# Add to Claude Code
claude mcp add -s user \
  --env BITGET_API_KEY=your-api-key \
  --env BITGET_SECRET_KEY=your-secret-key \
  --env BITGET_PASSPHRASE=your-passphrase \
  bitget -- npx -y bitget-mcp-server
```

---

## Troubleshooting

### Port already in use
```bash
# Kill process on port 4000
lsof -ti:4000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### npm install fails
```bash
# Try with legacy peer deps
npm install --legacy-peer-deps

# Or clear cache and retry
npm cache clean --force
npm install
```

### Frontend not loading
- Ensure backend is running on port 4000 first
- Check browser console for errors
- Hard refresh: Ctrl+Shift+R (Windows) / Cmd+Shift+R (Mac)

### Agent not opening positions
- Ensure agent is started (green "Running" badge)
- Wait 1-2 cycles (15-30 seconds per cycle)
- Check risk level in Intelligence page — "High" blocks new positions
- Verify max positions not already reached in Settings

---

## Production Deployment

### Build for production
```bash
cd frontend
npm run build
# Output in frontend/dist/
```

### Serve with backend
```bash
cd backend
npm run build
npm start
```

### Deploy to server (example with pm2)
```bash
npm install -g pm2

# Start backend
cd backend && pm2 start dist/index.js --name tradar-backend

# Serve frontend with nginx or serve
npm install -g serve
serve -s frontend/dist -l 3000
```

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Backend port (default: 4000) |
| `BITGET_API_KEY` | Live trading only | Bitget API key |
| `BITGET_SECRET_KEY` | Live trading only | Bitget secret |
| `BITGET_PASSPHRASE` | Live trading only | Bitget passphrase |
| `ANTHROPIC_API_KEY` | Optional | Claude AI reasoning |
| `NEWS_API_KEY` | Optional | News sentiment feed |

---

## Contact & Support

Project: Tradar — Your edge in the market.
Track: Bitget AI Base Camp Hackathon S1 — Track 1: Trading Agent

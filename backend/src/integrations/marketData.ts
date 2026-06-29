/**
 * marketData.ts — Real-time market data layer
 *
 * Strategy:
 * 1. Prices  → Bitget REST public API (free, no key) polled every 5s
 * 2. OHLCV   → CoinGecko public API (free, no key, 30 req/min) for charts
 * 3. Symbols → Full Bitget instrument list (all tradeable pairs)
 *
 * CoinGecko free tier: 30 calls/min, 10,000+ coins, no API key needed
 */

import axios from 'axios'
import { logger } from '../utils/logger'
import { computeIndicators, Candle } from './bitgetMarket'

const BITGET = 'https://api.bitget.com'
const COINGECKO = 'https://api.coingecko.com/api/v3'

const http = axios.create({ timeout: 10000 })

// ── Types ─────────────────────────────────────────────────────────────────────
export interface TickerData {
  symbol: string          // e.g. BTCUSDT
  price: number
  change24h: number
  change24hPercent: number
  volume24h: number
  high24h: number
  low24h: number
  openInterest?: number
  fundingRate?: number
}

export interface OHLCVBar {
  ts: number; open: number; high: number; low: number; close: number; volume: number
}

// ── Narrative classification (comprehensive token→sector mapping) ─────────────
export const TOKEN_NARRATIVES: Record<string, string> = {
  // L1 Blockchains
  BTC:'L1 Blockchains', ETH:'L1 Blockchains', SOL:'L1 Blockchains',
  BNB:'L1 Blockchains', ADA:'L1 Blockchains', AVAX:'L1 Blockchains',
  DOT:'L1 Blockchains', NEAR:'L1 Blockchains', APT:'L1 Blockchains',
  SUI:'L1 Blockchains', FTM:'L1 Blockchains', ATOM:'L1 Blockchains',
  ALGO:'L1 Blockchains', EGLD:'L1 Blockchains', ONE:'L1 Blockchains',
  HBAR:'L1 Blockchains', XLM:'L1 Blockchains', VET:'L1 Blockchains',
  SEI:'L1 Blockchains', TIA:'L1 Blockchains', INJ:'L1 Blockchains',
  KAVA:'L1 Blockchains', TON:'L1 Blockchains', FLOW:'L1 Blockchains',
  ROSE:'L1 Blockchains', CELO:'L1 Blockchains', MINA:'L1 Blockchains',
  // L2 Scaling
  MATIC:'L2 Scaling', ARB:'L2 Scaling', OP:'L2 Scaling',
  STRK:'L2 Scaling', BLAST:'L2 Scaling', IMX:'L2 Scaling',
  LRC:'L2 Scaling', SKL:'L2 Scaling', BOBA:'L2 Scaling',
  METIS:'L2 Scaling', ZKS:'L2 Scaling', MANTA:'L2 Scaling',
  ZETA:'L2 Scaling', TAIKO:'L2 Scaling',
  // DeFi
  UNI:'DeFi Protocols', AAVE:'DeFi Protocols', CRV:'DeFi Protocols',
  COMP:'DeFi Protocols', MKR:'DeFi Protocols', SNX:'DeFi Protocols',
  BAL:'DeFi Protocols', SUSHI:'DeFi Protocols', YFI:'DeFi Protocols',
  '1INCH':'DeFi Protocols', DYDX:'DeFi Protocols', GMX:'DeFi Protocols',
  PENDLE:'DeFi Protocols', RUNE:'DeFi Protocols', JTO:'DeFi Protocols',
  JUPITER:'DeFi Protocols', ORCA:'DeFi Protocols', RAY:'DeFi Protocols',
  JUP:'DeFi Protocols', W:'DeFi Protocols',
  // Memecoins
  DOGE:'Memecoins', SHIB:'Memecoins', PEPE:'Memecoins',
  WIF:'Memecoins', BONK:'Memecoins', FLOKI:'Memecoins',
  BABYDOGE:'Memecoins', MEME:'Memecoins', TURBO:'Memecoins',
  BOME:'Memecoins', SLERF:'Memecoins', POPCAT:'Memecoins',
  MEW:'Memecoins', NEIRO:'Memecoins', MOG:'Memecoins',
  // AI & DePin
  FET:'AI & DePin', RENDER:'AI & DePin', WLD:'AI & DePin',
  TAO:'AI & DePin', AGIX:'AI & DePin', OCEAN:'AI & DePin',
  GRT:'AI & DePin', ARKM:'AI & DePin', PAAL:'AI & DePin',
  NMR:'AI & DePin', RAD:'AI & DePin', ALT:'AI & DePin',
  HEU:'AI & DePin', GENSYN:'AI & DePin',
  // RWA Tokenization
  ONDO:'RWA Tokenization', CFG:'RWA Tokenization', MPL:'RWA Tokenization',
  TRU:'RWA Tokenization', PAXG:'RWA Tokenization', POLYX:'RWA Tokenization',
  RIO:'RWA Tokenization', PROPS:'RWA Tokenization',
  // Interoperability / Oracles
  LINK:'Interoperability', QNT:'Interoperability', AXL:'Interoperability',
  BAND:'Interoperability', API3:'Interoperability', PYTH:'Interoperability',
  WORMHOLE:'Interoperability', W2:'Interoperability',
  // Gaming & Metaverse
  AXS:'Gaming & Metaverse', SAND:'Gaming & Metaverse', MANA:'Gaming & Metaverse',
  ENJ:'Gaming & Metaverse', GALA:'Gaming & Metaverse', ILV:'Gaming & Metaverse',
  MAGIC:'Gaming & Metaverse', IMX:'Gaming & Metaverse', BEAM:'Gaming & Metaverse',
  PIXEL:'Gaming & Metaverse', RONIN:'Gaming & Metaverse',
  // Exchange tokens
  OKB:'Exchange Tokens', CRO:'Exchange Tokens', KCS:'Exchange Tokens',
  HT:'Exchange Tokens', MX:'Exchange Tokens', GT:'Exchange Tokens',
  // Store of value / BTC ecosystem
  XRP:'Payments', XLM:'Payments', LTC:'Payments', BCH:'Payments',
  DASH:'Payments', ZEC:'Payments', XMR:'Payments',
}

// ── Bitget: all tradeable USDT spot symbols ───────────────────────────────────
let allSymbolsCache: string[] = []
let symbolsCachedAt = 0
const SYMBOLS_TTL = 30 * 60_000  // refresh every 30 min

export async function getAllBitgetSymbols(): Promise<string[]> {
  if (allSymbolsCache.length && Date.now() - symbolsCachedAt < SYMBOLS_TTL) {
    return allSymbolsCache
  }
  try {
    const res = await http.get(`${BITGET}/api/v2/spot/public/symbols`)
    const symbols: string[] = (res.data?.data ?? [])
      .filter((s: any) => s.quoteCoin === 'USDT' && s.status === 'online')
      .map((s: any) => s.symbol as string)
    if (symbols.length > 0) {
      allSymbolsCache = symbols
      symbolsCachedAt = Date.now()
      logger.info(`Bitget: ${symbols.length} active USDT spot pairs loaded`)
    }
    return symbols
  } catch (err: any) {
    logger.warn(`Bitget symbols fetch failed: ${err.message}`)
    return allSymbolsCache
  }
}

// ── Bitget: all spot tickers in one call ──────────────────────────────────────
let tickerCache: TickerData[] = []
let tickerCachedAt = 0
const TICKER_TTL = 5000  // 5 second cache for real-time feel

export async function fetchAllTickers(): Promise<TickerData[]> {
  if (tickerCache.length && Date.now() - tickerCachedAt < TICKER_TTL) {
    return tickerCache
  }
  try {
    const res = await http.get(`${BITGET}/api/v2/spot/market/tickers`)
    const raw = res.data?.data ?? []
    const tickers: TickerData[] = raw
      .filter((t: any) => t.symbol?.endsWith('USDT'))
      .map((t: any) => {
        const price  = parseFloat(t.lastPr)   || 0
        const open   = parseFloat(t.open24h)   || price
        const high   = parseFloat(t.high24h)   || price
        const low    = parseFloat(t.low24h)    || price
        const change = price - open
        const changePct = open > 0 ? (change / open) * 100 : 0
        return {
          symbol: t.symbol,
          price,
          change24h: change,
          change24hPercent: changePct,
          volume24h: parseFloat(t.usdtVolume) || parseFloat(t.baseVolume) || 0,
          high24h: high,
          low24h: low,
        } as TickerData
      })
      .filter((t: TickerData) => t.price > 0)

    if (tickers.length > 0) {
      tickerCache = tickers
      tickerCachedAt = Date.now()
    }
    return tickers
  } catch (err: any) {
    logger.warn(`Bitget tickers failed: ${err.message}`)
    return tickerCache
  }
}

// ── Bitget perp: funding rates + OI for major symbols ────────────────────────
let perpCache: Record<string, { fundingRate: number; openInterest: number }> = {}
let perpCachedAt = 0
const PERP_TTL = 30_000

export async function fetchPerpMetrics(): Promise<typeof perpCache> {
  if (Object.keys(perpCache).length && Date.now() - perpCachedAt < PERP_TTL) {
    return perpCache
  }
  try {
    const res = await http.get(`${BITGET}/api/v2/mix/market/tickers`, {
      params: { productType: 'USDT-FUTURES' },
    })
    const raw = res.data?.data ?? []
    const result: typeof perpCache = {}
    for (const t of raw) {
      const sym = (t.symbol || '').replace('_UMCBL', '').replace('PERP', '')
      result[sym] = {
        fundingRate: parseFloat(t.fundingRate) || 0,
        openInterest: parseFloat(t.holdingAmount) * parseFloat(t.lastPr) || 0,
      }
    }
    perpCache = result
    perpCachedAt = Date.now()
    return result
  } catch (err: any) {
    logger.warn(`Bitget perp metrics failed: ${err.message}`)
    return perpCache
  }
}

// ── CoinGecko OHLCV — completely free, no API key ────────────────────────────
// Maps Bitget symbol → CoinGecko coin ID
const COINGECKO_IDS: Record<string, string> = {
  BTCUSDT:'bitcoin', ETHUSDT:'ethereum', SOLUSDT:'solana', BNBUSDT:'binancecoin',
  XRPUSDT:'ripple', DOGEUSDT:'dogecoin', ADAUSDT:'cardano', AVAXUSDT:'avalanche-2',
  LINKUSDT:'chainlink', DOTUSDT:'polkadot', MATICUSDT:'matic-network', UNIUSDT:'uniswap',
  AAVEUSDT:'aave', ATOMUSDT:'cosmos', NEARUSDT:'near', APTUSDT:'aptos',
  ARBUSDT:'arbitrum', OPUSDT:'optimism', FTMUSDT:'fantom', INJUSDT:'injective-protocol',
  SUIUSDT:'sui', SEIUSDT:'sei-network', TIAUSDT:'celestia', RENDERUSDT:'render-token',
  WLDUSDT:'worldcoin-wld', FETUSDT:'fetch-ai', TAOUSDT:'bittensor', ONDOUSDT:'ondo-finance',
  PYTHUSDT:'pyth-network', JUPUSDT:'jupiter-exchange-solana', JITOUSDT:'jito-governance-token',
  WIFUSDT:'dogwifcoin', BONKUSDT:'bonk', PEPEUSDT:'pepe', FLOKIUSDT:'floki',
  GRTUSDT:'the-graph', LDOUSDT:'lido-dao', CRVUSDT:'curve-dao-token', MKRUSDT:'maker',
  SANDUSDT:'the-sandbox', MANAUSDT:'decentraland', AXSUSDT:'axie-infinity',
  GALAUSDT:'gala', IMXUSDT:'immutable-x', STRKSDT:'starknet', RUNEUSDT:'thorchain',
  GMXUSDT:'gmx', SNXUSDT:'synthetix-network-token', COMPUSDT:'compound-governance-token',
  QNTUSDT:'quant-network', ALGOUSDT:'algorand', HBARUSDT:'hedera-hashgraph',
  XLMUSDT:'stellar', VETUSDT:'vechain', LTCUSDT:'litecoin', BCHUSDT:'bitcoin-cash',
}

const ohlcvCache: Record<string, { bars: OHLCVBar[]; at: number }> = {}
const OHLCV_TTL = 5 * 60_000  // 5 min cache

// CoinGecko rate limit: 30 req/min free. We queue requests with delay.
let lastCoinGeckoCall = 0
const CG_MIN_INTERVAL = 2500  // 2.5s between calls = max 24/min (safe)

async function cgThrottle() {
  const now = Date.now()
  const wait = CG_MIN_INTERVAL - (now - lastCoinGeckoCall)
  if (wait > 0) await new Promise(r => setTimeout(r, wait))
  lastCoinGeckoCall = Date.now()
}

export async function fetchOHLCV(
  symbol: string,
  days: number = 7
): Promise<OHLCVBar[]> {
  const cached = ohlcvCache[symbol]
  if (cached && Date.now() - cached.at < OHLCV_TTL) return cached.bars

  const coinId = COINGECKO_IDS[symbol]
  if (!coinId) {
    // Fall back to Bitget candles for symbols not in CoinGecko map
    return fetchBitgetCandles(symbol)
  }

  await cgThrottle()
  try {
    const res = await http.get(`${COINGECKO}/coins/${coinId}/ohlc`, {
      params: { vs_currency: 'usd', days },
    })
    // CoinGecko OHLC: [[timestamp, open, high, low, close], ...]
    const raw: number[][] = res.data ?? []
    const bars: OHLCVBar[] = raw.map(r => ({
      ts: r[0], open: r[1], high: r[2], low: r[3], close: r[4], volume: 0,
    })).filter(b => b.close > 0)

    if (bars.length > 0) {
      ohlcvCache[symbol] = { bars, at: Date.now() }
    }
    return bars
  } catch (err: any) {
    logger.warn(`CoinGecko OHLCV failed for ${symbol}: ${err.message}`)
    return ohlcvCache[symbol]?.bars ?? []
  }
}

// Bitget candle fallback for symbols not in CoinGecko map
const GRAN_MAP: Record<string, string> = {
  '1h': '1h', '4h': '4h', '1d': '1day',
}

async function fetchBitgetCandles(symbol: string): Promise<OHLCVBar[]> {
  const cached = ohlcvCache[symbol]
  if (cached && Date.now() - cached.at < OHLCV_TTL) return cached.bars
  try {
    const res = await http.get(`${BITGET}/api/v2/spot/market/candles`, {
      params: { symbol, granularity: '1h', limit: 100 },
    })
    const raw: string[][] = res.data?.data ?? []
    const bars: OHLCVBar[] = raw
      .map(r => ({ ts: parseInt(r[0]), open: parseFloat(r[1]), high: parseFloat(r[2]), low: parseFloat(r[3]), close: parseFloat(r[4]), volume: parseFloat(r[5]) }))
      .filter(b => b.close > 0)
      .sort((a, b) => a.ts - b.ts)
    if (bars.length) ohlcvCache[symbol] = { bars, at: Date.now() }
    return bars
  } catch {
    return []
  }
}

export { computeIndicators }
export type { Candle as OHLCVCandle }

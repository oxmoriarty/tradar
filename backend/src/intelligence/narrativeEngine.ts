import { MarketDataPoint } from './marketIntelligence'
import { TOKEN_NARRATIVES } from '../integrations/marketData'
import { v4 as uuid } from 'uuid'

const NARRATIVE_DEFINITIONS = [
  {
    name: 'L1 Blockchains',
    description: 'Layer-1 smart contract platforms and base layer networks',
    tokens: ['BTC','ETH','SOL','BNB','ADA','AVAX','DOT','NEAR','APT','SUI','FTM','INJ','SEI','TIA','TON','ATOM'],
  },
  {
    name: 'L2 Scaling',
    description: 'Ethereum Layer-2 scaling solutions and rollups',
    tokens: ['MATIC','ARB','OP','STRK','BLAST','IMX','LRC','METIS','MANTA','ZETA'],
  },
  {
    name: 'DeFi Protocols',
    description: 'Decentralized finance primitives and yield protocols',
    tokens: ['UNI','AAVE','CRV','COMP','MKR','SNX','GMX','DYDX','PENDLE','RUNE','JUP','RAY','JTO'],
  },
  {
    name: 'Memecoins',
    description: 'Community-driven speculative tokens and meme culture',
    tokens: ['DOGE','SHIB','PEPE','WIF','BONK','FLOKI','MEME','TURBO','BOME','POPCAT','MEW'],
  },
  {
    name: 'AI & DePin',
    description: 'AI compute, decentralized physical infrastructure, and machine learning',
    tokens: ['FET','RENDER','WLD','TAO','AGIX','OCEAN','GRT','ARKM','NMR','ALT'],
  },
  {
    name: 'RWA Tokenization',
    description: 'Real-world assets tokenized on-chain',
    tokens: ['ONDO','CFG','MPL','TRU','PAXG','POLYX','RIO'],
  },
  {
    name: 'Interoperability',
    description: 'Cross-chain connectivity, bridges, and oracle networks',
    tokens: ['LINK','QNT','AXL','BAND','API3','PYTH','W'],
  },
  {
    name: 'Gaming & Metaverse',
    description: 'Blockchain gaming, NFTs, and virtual worlds',
    tokens: ['AXS','SAND','MANA','ENJ','GALA','ILV','MAGIC','IMX','BEAM','PIXEL','RON'],
  },
]

export class NarrativeEngine {
  analyze(market: MarketDataPoint[]) {
    return NARRATIVE_DEFINITIONS.map(ndef => {
      // Compute real strength from actual market performance of tokens in this sector
      const sectorTokens = market.filter(m => {
        const base = m.symbol.replace('USDT', '')
        return ndef.tokens.includes(base)
      })

      let strength = 50  // default
      if (sectorTokens.length > 0) {
        // Average positive momentum + RSI sentiment
        const avgChange = sectorTokens.reduce((s, m) => s + m.change24hPercent, 0) / sectorTokens.length
        const avgSentiment = sectorTokens.reduce((s, m) => s + (m.sentiment ?? 50), 0) / sectorTokens.length
        // Map: avgChange -10% → 0, 0% → 50, +10% → 100
        strength = Math.round(Math.min(100, Math.max(0, 50 + avgChange * 3 + (avgSentiment - 50) * 0.4)))
      }

      const trend: 'rising' | 'falling' | 'stable' =
        strength > 62 ? 'rising' : strength < 38 ? 'falling' : 'stable'

      return {
        id: uuid(),
        name: ndef.name,
        strength,
        trend,
        tokens: ndef.tokens.slice(0, 8),
        description: ndef.description,
        timestamp: new Date().toISOString(),
        source: 'Bitget Live Data',
      }
    }).sort((a, b) => b.strength - a.strength)
  }
}

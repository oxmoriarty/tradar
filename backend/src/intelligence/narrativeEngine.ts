import { MarketDataPoint } from './marketIntelligence'
import { v4 as uuid } from 'uuid'

const NARRATIVES = [
  { name: 'AI & DePin', tokens: ['FET', 'RENDER', 'WLD', 'TAO'], description: 'AI compute and decentralized infrastructure' },
  { name: 'RWA Tokenization', tokens: ['ONDO', 'CFG', 'MPL', 'CENTRIFUGE'], description: 'Real-world assets on-chain' },
  { name: 'Memecoins', tokens: ['DOGE', 'SHIB', 'PEPE', 'WIF'], description: 'Community-driven speculation' },
  { name: 'Layer 2 Scaling', tokens: ['ARB', 'OP', 'MATIC', 'BASE'], description: 'Ethereum scaling solutions' },
  { name: 'DeFi Revival', tokens: ['UNI', 'AAVE', 'CRV', 'COMP'], description: 'Decentralized finance protocols' },
  { name: 'Robotics & Physical AI', tokens: ['MANA', 'ATLAS', 'IRON'], description: 'Robotics and physical world automation' },
]

export class NarrativeEngine {
  analyze(market: MarketDataPoint[]) {
    return NARRATIVES.map(n => ({
      id: uuid(),
      name: n.name,
      strength: Math.round(Math.random() * 100),
      trend: (['rising', 'falling', 'stable'] as const)[Math.floor(Math.random() * 3)],
      tokens: n.tokens,
      description: n.description,
      timestamp: new Date().toISOString(),
      source: ['Twitter/X', 'CryptoNews', 'OnChain', 'Reddit'][Math.floor(Math.random() * 4)],
    })).sort((a, b) => b.strength - a.strength)
  }
}

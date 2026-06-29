import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, TrendingUp, TrendingDown, BarChart3, ArrowUpDown, Wifi } from 'lucide-react'
import { useTradingStore } from '@/stores/tradingStore'
import { formatPrice, formatPercent, formatVolume } from '@/lib/utils'
import PriceChart from '@/components/charts/PriceChart'
import clsx from 'clsx'

const SYMBOL_NAMES: Record<string, { name: string; category: string }> = {
  BTCUSDT:    { name: 'Bitcoin',      category: 'L1' },
  ETHUSDT:    { name: 'Ethereum',     category: 'L1' },
  SOLUSDT:    { name: 'Solana',       category: 'L1' },
  BNBUSDT:    { name: 'BNB',          category: 'L1' },
  XRPUSDT:    { name: 'XRP',          category: 'L1' },
  ADAUSDT:    { name: 'Cardano',      category: 'L1' },
  AVAXUSDT:   { name: 'Avalanche',    category: 'L1' },
  DOTUSDT:    { name: 'Polkadot',     category: 'Interop' },
  NEARUSDT:   { name: 'NEAR',         category: 'L1' },
  APTUSDT:    { name: 'Aptos',        category: 'L1' },
  SUIUSDT:    { name: 'Sui',          category: 'L1' },
  ARBUSDT:    { name: 'Arbitrum',     category: 'L2' },
  OPUSDT:     { name: 'Optimism',     category: 'L2' },
  MATICUSDT:  { name: 'Polygon',      category: 'L2' },
  LINKUSDT:   { name: 'Chainlink',    category: 'Interop' },
  UNIUSDT:    { name: 'Uniswap',      category: 'DeFi' },
  AAVEUSDT:   { name: 'Aave',         category: 'DeFi' },
  ATOMUSDT:   { name: 'Cosmos',       category: 'Interop' },
  DOGEUSDT:   { name: 'Dogecoin',     category: 'Meme' },
  FTMUSDT:    { name: 'Fantom',       category: 'L1' },
  INJUSDT:    { name: 'Injective',    category: 'DeFi' },
  SEIUSDT:    { name: 'Sei',          category: 'L1' },
  TIAUSDT:    { name: 'Celestia',     category: 'L1' },
  RENDERUSDT: { name: 'Render',       category: 'AI' },
}

const CATEGORY_COLORS: Record<string, string> = {
  L1: '#7C6EFF', L2: '#3B82F6', DeFi: '#10D8A0',
  Interop: '#F5A623', Meme: '#F472B6', AI: '#C084FC',
}

const SIGNAL_META: Record<string, { label: string; color: string; bg: string }> = {
  strong_buy:  { label: 'Strong Buy',  color: '#10D8A0', bg: 'rgba(16,216,160,0.1)' },
  buy:         { label: 'Buy',         color: '#10D8A0', bg: 'rgba(16,216,160,0.07)' },
  neutral:     { label: 'Neutral',     color: 'var(--color-text-muted)', bg: 'var(--color-surface-2)' },
  sell:        { label: 'Sell',        color: '#F0476A', bg: 'rgba(240,71,106,0.07)' },
  strong_sell: { label: 'Strong Sell', color: '#F0476A', bg: 'rgba(240,71,106,0.1)' },
}

type SortKey = 'change' | 'volume' | 'price' | 'oi'
type FilterCat = 'All' | 'L1' | 'L2' | 'DeFi' | 'Interop' | 'Meme' | 'AI'

export default function Markets() {
  const { marketData } = useTradingStore()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState('BTCUSDT')
  const [sortKey, setSortKey] = useState<SortKey>('change')
  const [catFilter, setCatFilter] = useState<FilterCat>('All')

  const markets = useMemo(() => {
    return Object.values(marketData)
      .filter(m => {
        const meta = SYMBOL_NAMES[m.symbol]
        const matchSearch = !search || m.symbol.toLowerCase().includes(search.toLowerCase()) || meta?.name.toLowerCase().includes(search.toLowerCase())
        const matchCat = catFilter === 'All' || meta?.category === catFilter
        return matchSearch && matchCat
      })
      .sort((a, b) => {
        if (sortKey === 'change') return Math.abs(b.change24hPercent) - Math.abs(a.change24hPercent)
        if (sortKey === 'volume') return b.volume24h - a.volume24h
        if (sortKey === 'oi')     return (b.openInterest || 0) - (a.openInterest || 0)
        return b.price - a.price
      })
  }, [marketData, search, sortKey, catFilter])

  const sel = marketData[selected]
  const selMeta = SYMBOL_NAMES[selected]

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>

      {/* ── Left panel: market list ───────────────────────────────────────── */}
      <div style={{ width: 300, borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>

        {/* Search + sort */}
        <div style={{ padding: 14, borderBottom: '1px solid var(--color-border)' }}>
          <div style={{ position: 'relative', marginBottom: 10 }}>
            <Search size={12} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search markets…"
              className="input"
              style={{ paddingLeft: 30, fontSize: 12, height: 34 }}
            />
          </div>

          {/* Category filter */}
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
            {(['All','L1','L2','DeFi','Interop','Meme','AI'] as FilterCat[]).map(c => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                style={{
                  padding: '2px 8px', borderRadius: 5, fontSize: 10, fontWeight: 600,
                  cursor: 'pointer', border: 'none', transition: 'all 0.12s',
                  background: catFilter === c ? (CATEGORY_COLORS[c] || '#7C6EFF') : 'var(--color-surface-2)',
                  color: catFilter === c ? '#fff' : 'var(--color-text-muted)',
                  opacity: catFilter === c ? 1 : 0.8,
                }}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div style={{ display: 'flex', gap: 3 }}>
            {(['change','volume','price','oi'] as SortKey[]).map(k => (
              <button
                key={k}
                onClick={() => setSortKey(k)}
                style={{
                  flex: 1, padding: '3px 0', fontSize: 9.5, fontWeight: 600, textTransform: 'uppercase',
                  letterSpacing: '0.04em', borderRadius: 5, cursor: 'pointer', border: 'none', transition: 'all 0.12s',
                  background: sortKey === k ? '#7C6EFF' : 'var(--color-surface-2)',
                  color: sortKey === k ? '#fff' : 'var(--color-text-muted)',
                }}
              >
                {k === 'oi' ? 'OI' : k}
              </button>
            ))}
          </div>
        </div>

        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto' }} className="no-scrollbar">
          {markets.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>No markets found</div>
          ) : markets.map(m => {
            const meta = SYMBOL_NAMES[m.symbol]
            const isActive = selected === m.symbol
            return (
              <button
                key={m.symbol}
                onClick={() => setSelected(m.symbol)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 14px', textAlign: 'left', border: 'none', cursor: 'pointer',
                  borderBottom: '1px solid var(--color-border-subtle)',
                  background: isActive ? 'rgba(124,110,255,0.06)' : 'transparent',
                  borderLeft: `2px solid ${isActive ? '#7C6EFF' : 'transparent'}`,
                  transition: 'all 0.1s',
                }}
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'var(--color-surface-2)' }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: isActive ? '#7C6EFF' : 'var(--color-text-primary)' }}>
                      {m.symbol.replace('USDT', '')}
                    </span>
                    {meta?.category && (
                      <span style={{
                        fontSize: 8.5, fontWeight: 600, padding: '1px 5px', borderRadius: 4,
                        background: `${CATEGORY_COLORS[meta.category]}18`,
                        color: CATEGORY_COLORS[meta.category] || '#7C6EFF',
                        border: `1px solid ${CATEGORY_COLORS[meta.category] || '#7C6EFF'}30`,
                      }}>{meta.category}</span>
                    )}
                  </div>
                  <div style={{ fontSize: 10.5, color: 'var(--color-text-muted)' }}>{meta?.name || m.symbol}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-text-primary)', marginBottom: 2 }}>
                    ${formatPrice(m.price)}
                  </div>
                  <div style={{ fontSize: 10.5, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', color: m.change24hPercent >= 0 ? '#10D8A0' : '#F0476A' }}>
                    {formatPercent(m.change24hPercent)}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Right panel: detail ──────────────────────────────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="no-scrollbar">
        <AnimatePresence mode="wait">
          {sel ? (
            <motion.div
              key={selected}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
            >
              {/* Symbol header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <h2 style={{ fontSize: 22, fontWeight: 800, color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
                      {sel.symbol.replace('USDT', '')}<span style={{ color: 'var(--color-text-muted)', fontWeight: 500 }}>/USDT</span>
                    </h2>
                    {selMeta?.category && (
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6,
                        background: `${CATEGORY_COLORS[selMeta.category]}18`,
                        color: CATEGORY_COLORS[selMeta.category],
                        border: `1px solid ${CATEGORY_COLORS[selMeta.category]}30`,
                      }}>{selMeta.category}</span>
                    )}
                    {sel.technicalSignal && SIGNAL_META[sel.technicalSignal] && (
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 6,
                        background: SIGNAL_META[sel.technicalSignal].bg,
                        color: SIGNAL_META[sel.technicalSignal].color,
                        border: `1px solid ${SIGNAL_META[sel.technicalSignal].color}30`,
                      }}>
                        {SIGNAL_META[sel.technicalSignal].label}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                    <span style={{ fontSize: 34, fontWeight: 800, fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-text-primary)', letterSpacing: '-0.04em' }}>
                      ${formatPrice(sel.price)}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      {sel.change24hPercent >= 0 ? <TrendingUp size={16} color="#10D8A0" /> : <TrendingDown size={16} color="#F0476A" />}
                      <span style={{ fontSize: 16, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: sel.change24hPercent >= 0 ? '#10D8A0' : '#F0476A' }}>
                        {formatPercent(sel.change24hPercent)}
                      </span>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>{selMeta?.name}</div>
                </div>

                {/* Live badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 8, background: 'rgba(16,216,160,0.06)', border: '1px solid rgba(16,216,160,0.15)' }}>
                  <Wifi size={11} color="#10D8A0" />
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#10D8A0' }}>Live</span>
                </div>
              </div>

              {/* Stats grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                {[
                  { label: '24H High',      value: `$${formatPrice(sel.high24h)}`,                          color: '#10D8A0' },
                  { label: '24H Low',       value: `$${formatPrice(sel.low24h)}`,                           color: '#F0476A' },
                  { label: '24H Volume',    value: formatVolume(sel.volume24h),                              color: 'var(--color-text-primary)' },
                  { label: 'Open Interest', value: sel.openInterest ? formatVolume(sel.openInterest) : '—', color: 'var(--color-text-primary)' },
                  { label: 'Funding Rate',  value: sel.fundingRate !== undefined ? `${(sel.fundingRate * 100).toFixed(4)}%` : '—', color: (sel.fundingRate||0) > 0 ? '#F0476A' : '#10D8A0' },
                  { label: 'Sentiment',     value: `${(sel.sentiment||0).toFixed(0)}/100`,                  color: (sel.sentiment||50) > 55 ? '#10D8A0' : '#F5A623' },
                  { label: 'Signal',        value: SIGNAL_META[sel.technicalSignal||'neutral']?.label || 'Neutral', color: SIGNAL_META[sel.technicalSignal||'neutral']?.color || 'var(--color-text-muted)' },
                  { label: 'Category',      value: selMeta?.category || '—',                                color: CATEGORY_COLORS[selMeta?.category||''] || 'var(--color-text-primary)' },
                ].map(s => (
                  <div key={s.label} className="card" style={{ padding: '12px 14px' }}>
                    <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 5 }}>{s.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div className="card" style={{ padding: 18 }}>
                <div className="section-header" style={{ marginBottom: 14 }}>
                  <BarChart3 size={11} />
                  {sel.symbol.replace('USDT', '')}/USDT — Price Action
                </div>
                <PriceChart symbol={selected} />
              </div>
            </motion.div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)', fontSize: 13 }}>
              Select a market
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

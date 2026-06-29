import { useState, useRef, useEffect, KeyboardEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, User, TrendingUp, TrendingDown, BarChart3, Shield, Brain, Zap, Sparkles, RefreshCw } from 'lucide-react'
import { useCopilot, ChatMessage, TradeAction } from '@/hooks/useCopilot'
import { useAppStore } from '@/stores/appStore'
import { useTradingStore } from '@/stores/tradingStore'
import { formatPrice } from '@/lib/utils'

const SUGGESTED = [
  { label: 'Market outlook',    icon: BarChart3,  color: '#60A5FA', prompt: "What's your current market outlook? Which assets look strongest right now?" },
  { label: 'Top opportunities', icon: TrendingUp, color: '#10D8A0', prompt: 'Find the top 3 high-confidence trading opportunities right now with specific entry, SL, and TP levels.' },
  { label: 'BTC analysis',      icon: Brain,      color: '#7C6EFF', prompt: 'Give me a deep technical analysis of BTC. What is the trend, key levels, and your directional bias?' },
  { label: 'Risk check',        icon: Shield,     color: '#F5A623', prompt: 'Analyze my current portfolio risk. Should I adjust any positions?' },
  { label: 'Narrative plays',   icon: Sparkles,   color: '#F472B6', prompt: 'Which narratives are gaining momentum right now? Which tokens are best positioned to benefit?' },
  { label: 'Swing trade setups',icon: Zap,        color: '#A855F7', prompt: 'Give me 2-3 swing trade setups with clear entry, stop loss, and take profit levels.' },
]

// Trade card embedded in assistant message
function TradeCard({ trade, onExecute }: { trade: TradeAction; onExecute: (t: TradeAction) => void }) {
  const isLong  = trade.action === 'open_long'
  const isShort = trade.action === 'open_short'
  const color   = isLong ? '#10D8A0' : isShort ? '#F0476A' : '#F5A623'
  const label   = trade.action.replace(/_/g, ' ').toUpperCase()
  const [confirmed, setConfirmed] = useState(false)

  const handleExecute = () => {
    setConfirmed(true)
    onExecute(trade)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
      style={{ marginTop: 12, borderRadius: 12, overflow: 'hidden', border: `1px solid ${color}25`, background: `${color}06` }}>
      <div style={{ padding: '9px 14px', background: `${color}10`, display: 'flex', alignItems: 'center', gap: 8, borderBottom: `1px solid ${color}15` }}>
        {isLong ? <TrendingUp size={13} color={color} /> : isShort ? <TrendingDown size={13} color={color} /> : <RefreshCw size={13} color={color} />}
        <span style={{ fontSize: 11, fontWeight: 700, color, letterSpacing: '0.05em' }}>{label}</span>
        <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', fontFamily: 'JetBrains Mono, monospace', marginLeft: 4 }}>{trade.symbol}</span>
      </div>
      <div style={{ padding: '12px 14px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
        {[
          { label: 'Size', value: `${trade.positionSizePct}% portfolio` },
          { label: 'Leverage', value: `${trade.leverage}x` },
          { label: 'Stop Loss', value: `${trade.stopLossPct}%`, c: '#F0476A' },
          { label: 'Take Profit', value: `${trade.takeProfitPct}%`, c: '#10D8A0' },
        ].map(s => (
          <div key={s.label}>
            <div style={{ fontSize: 9.5, color: 'var(--color-text-muted)', marginBottom: 3 }}>{s.label}</div>
            <div style={{ fontSize: 12, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: s.c || 'var(--color-text-primary)' }}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{ padding: '10px 14px', borderTop: `1px solid ${color}12`, display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={handleExecute}
          disabled={confirmed}
          style={{ padding: '7px 18px', borderRadius: 7, border: 'none', cursor: confirmed ? 'not-allowed' : 'pointer', background: confirmed ? 'rgba(16,216,160,0.15)' : color, color: confirmed ? '#10D8A0' : '#fff', fontSize: 12, fontWeight: 600, transition: 'all 0.15s', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {confirmed ? 'Executed' : 'Execute Trade'}
        </button>
      </div>
    </motion.div>
  )
}

// Single message bubble
function MessageBubble({ msg, onExecuteTrade }: { msg: ChatMessage; onExecuteTrade: (t: TradeAction) => void }) {
  const isUser = msg.role === 'user'
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}
      style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexDirection: isUser ? 'row-reverse' : 'row', marginBottom: 20 }}>
      <div style={{ width: 30, height: 30, borderRadius: 9, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isUser ? 'rgba(124,110,255,0.12)' : 'rgba(16,216,160,0.1)', border: `1px solid ${isUser ? 'rgba(124,110,255,0.2)' : 'rgba(16,216,160,0.2)'}`, marginTop: 2 }}>
        {isUser ? <User size={14} color="#7C6EFF" /> : <Bot size={14} color="#10D8A0" />}
      </div>
      <div style={{ maxWidth: '80%', minWidth: 0 }}>
        <div style={{ padding: isUser ? '10px 14px' : '14px 16px', borderRadius: isUser ? '12px 4px 12px 12px' : '4px 12px 12px 12px', background: isUser ? 'rgba(124,110,255,0.1)' : 'var(--color-surface)', border: `1px solid ${isUser ? 'rgba(124,110,255,0.18)' : 'var(--color-border)'}` }}>
          {isUser ? (
            <p style={{ fontSize: 13, color: 'var(--color-text-primary)', lineHeight: 1.55, margin: 0 }}>{msg.content}</p>
          ) : (
            <div style={{ fontSize: 13, color: 'var(--color-text-primary)', lineHeight: 1.7 }}>
              {msg.content ? (
                <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {msg.content.split('\n').map((line, i) => {
                    if (line.startsWith('### ')) return <h3 key={i} style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text-primary)', margin: '10px 0 4px' }}>{line.slice(4)}</h3>
                    if (line.startsWith('## '))  return <h2 key={i} style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)', margin: '12px 0 4px' }}>{line.slice(3)}</h2>
                    if (line.startsWith('**') && line.endsWith('**')) return <strong key={i} style={{ color: 'var(--color-text-primary)', display: 'block' }}>{line.slice(2, -2)}</strong>
                    if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ')) return (
                      <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 3 }}>
                        <span style={{ color: '#7C6EFF', flexShrink: 0, marginTop: 2 }}>▸</span>
                        <span>{line.replace(/^[-•*]\s/, '')}</span>
                      </div>
                    )
                    if (line.trim() === '') return <div key={i} style={{ height: 6 }} />
                    return <p key={i} style={{ margin: '2px 0' }}>{line}</p>
                  })}
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 4, alignItems: 'center', height: 22 }}>
                  {[0,1,2].map(i => (
                    <motion.div key={i} animate={{ opacity: [0.3,1,0.3], scale: [0.8,1,0.8] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} style={{ width: 5, height: 5, borderRadius: '50%', background: '#10D8A0' }} />
                  ))}
                </div>
              )}
              {msg.streaming && msg.content && (
                <span style={{ display: 'inline-block', width: 8, height: 14, background: '#7C6EFF', marginLeft: 2, animation: 'blink 1s step-end infinite', verticalAlign: 'text-bottom', borderRadius: 1 }} />
              )}
            </div>
          )}
        </div>
        {!isUser && msg.tradeAction && (
          <TradeCard trade={msg.tradeAction} onExecute={onExecuteTrade} />
        )}
        <div style={{ marginTop: 4, fontSize: 10, color: 'var(--color-text-muted)', textAlign: isUser ? 'right' : 'left', paddingLeft: isUser ? 0 : 2 }}>
          {msg.timestamp.toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </motion.div>
  )
}

export default function Copilot() {
  const { messages, isStreaming, sendMessage, stopStreaming, clearMessages } = useCopilot()
  const { autonomousMode, setAutonomousMode } = useAppStore()
  const { marketData, portfolio } = useTradingStore()
  const [input, setInput] = useState('')
  const [showSuggested, setShowSuggested] = useState(true)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    const text = input.trim()
    if (!text || isStreaming) return
    setInput('')
    setShowSuggested(false)
    sendMessage(text)
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const handleSuggest = (prompt: string) => { setShowSuggested(false); sendMessage(prompt) }

  const handleExecuteTrade = (trade: TradeAction) => {
    sendMessage(`Execute this trade now: ${trade.action.replace(/_/g,' ')} ${trade.symbol} — size ${trade.positionSizePct}% of portfolio, ${trade.leverage}x leverage, stop loss ${trade.stopLossPct}%, take profit ${trade.takeProfitPct}%.`)
  }

  const btc = marketData['BTCUSDT']
  const eth = marketData['ETHUSDT']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--color-background)' }}>
      {/* Header */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(16,216,160,0.1)', border: '1px solid rgba(16,216,160,0.22)' }}>
              <Bot size={18} color="#10D8A0" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 650, color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>Tradar Copilot</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 7px', borderRadius: 5, fontSize: 10, fontWeight: 600, background: 'rgba(16,216,160,0.08)', color: '#10D8A0', border: '1px solid rgba(16,216,160,0.2)' }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', animation: 'pulse 2s infinite' }} />
                  Groq Llama 3.3 70B
                </span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 1 }}>Ask anything · Get trade setups · Execute with one click</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Live ticker */}
            {btc && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 12px', borderRadius: 8, background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}>
                {[{ m: btc, sym: 'BTC' }, eth ? { m: eth, sym: 'ETH' } : null].filter(Boolean).map((x: any) => (
                  <div key={x.sym} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--color-text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>{x.sym}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-primary)', fontFamily: 'JetBrains Mono, monospace' }}>${formatPrice(x.m.price)}</span>
                    <span style={{ fontSize: 10, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', color: x.m.change24hPercent >= 0 ? '#10D8A0' : '#F0476A' }}>
                      {x.m.change24hPercent >= 0 ? '+' : ''}{x.m.change24hPercent?.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Autonomous toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 8, background: autonomousMode ? 'rgba(16,216,160,0.07)' : 'rgba(124,110,255,0.07)', border: `1px solid ${autonomousMode ? 'rgba(16,216,160,0.2)' : 'rgba(124,110,255,0.2)'}` }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: autonomousMode ? '#10D8A0' : '#7C6EFF', whiteSpace: 'nowrap' }}>{autonomousMode ? 'Autonomous ON' : 'Copilot Mode'}</span>
              <button onClick={() => setAutonomousMode(!autonomousMode)} style={{ width: 36, height: 20, borderRadius: 10, border: 'none', cursor: 'pointer', background: autonomousMode ? '#10D8A0' : '#7C6EFF', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
                <span style={{ position: 'absolute', top: 2, borderRadius: '50%', width: 16, height: 16, background: '#fff', left: autonomousMode ? 18 : 2, transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
              </button>
            </div>

            {messages.length > 0 && (
              <button onClick={clearMessages} className="btn-ghost" style={{ fontSize: 11, padding: '5px 10px', height: 'auto' }}>Clear</button>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 0' }} className="no-scrollbar">
        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 640, margin: '0 auto', paddingTop: 20 }}>
            <div style={{ textAlign: 'center', marginBottom: 28 }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', background: 'rgba(16,216,160,0.1)', border: '1px solid rgba(16,216,160,0.22)' }}>
                <Bot size={26} color="#10D8A0" />
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--color-text-primary)', letterSpacing: '-0.02em', marginBottom: 8 }}>Tradar Copilot</h2>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.65, maxWidth: 400, margin: '0 auto' }}>
                Your AI trading intelligence. Ask about markets, get trade setups, analyze positions, or execute trades in natural language.
              </p>
            </div>

            {/* Portfolio context */}
            <div style={{ padding: '14px 16px', borderRadius: 12, background: 'var(--color-surface)', border: '1px solid var(--color-border)', marginBottom: 24, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
              {[
                { label: 'Portfolio', value: `$${(portfolio.totalValue ?? 10000).toFixed(2)}`, color: (portfolio.totalPnlPercent ?? 0) >= 0 ? '#10D8A0' : '#F0476A' },
                { label: 'Available', value: `$${(portfolio.availableBalance ?? 10000).toFixed(2)}`, color: 'var(--color-text-primary)' },
                { label: 'Positions', value: (portfolio.openPositions ?? 0).toString(), color: '#7C6EFF' },
                { label: 'Win Rate', value: `${(portfolio.winRate ?? 0).toFixed(0)}%`, color: (portfolio.winRate ?? 0) >= 50 ? '#10D8A0' : '#F0476A' },
              ].map((s, i) => (
                <div key={s.label} style={{ textAlign: 'center', padding: '10px 8px', borderRight: i < 3 ? '1px solid var(--color-border)' : 'none' }}>
                  <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 4 }}>{s.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Suggested prompts */}
            {showSuggested && (
              <div>
                <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 10 }}>Suggested</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {SUGGESTED.map(({ label, icon: Icon, color, prompt }) => (
                    <motion.button key={label} onClick={() => handleSuggest(prompt)} whileHover={{ y: -1, borderColor: `${color}40` } as any} whileTap={{ scale: 0.98 }}
                      style={{ padding: '12px 14px', borderRadius: 10, textAlign: 'left', cursor: 'pointer', background: 'var(--color-surface)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.15s' }}>
                      <div style={{ width: 30, height: 30, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${color}12`, border: `1px solid ${color}20`, flexShrink: 0 }}>
                        <Icon size={14} color={color} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)' }}>{label}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          {messages.map(msg => <MessageBubble key={msg.id} msg={msg} onExecuteTrade={handleExecuteTrade} />)}
          <div ref={bottomRef} style={{ height: 20 }} />
        </div>
      </div>

      {/* Input */}
      <div style={{ padding: '14px 20px', borderTop: '1px solid var(--color-border)', background: 'var(--color-surface)', flexShrink: 0 }}>
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          {/* Quick chips */}
          {messages.length > 0 && (
            <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
              {['Market outlook','Find opportunities','ETH analysis','Analyze my portfolio','Scalp setups'].map(chip => (
                <button key={chip} onClick={() => { setInput(chip); inputRef.current?.focus() }}
                  style={{ padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 500, cursor: 'pointer', background: 'var(--color-surface-2)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', transition: 'all 0.12s' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#7C6EFF40'; (e.currentTarget as HTMLElement).style.color = '#7C6EFF' }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-border)'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text-secondary)' }}
                >{chip}</button>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about markets, request trade setups, or execute trades…"
                rows={1}
                style={{ width: '100%', resize: 'none', overflow: 'hidden', padding: '11px 14px', borderRadius: 10, fontSize: 13, background: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)', outline: 'none', lineHeight: 1.5, transition: 'border-color 0.15s, box-shadow 0.15s', fontFamily: 'Inter, sans-serif', maxHeight: 120 }}
                onFocus={e => { (e.target as HTMLElement).style.borderColor = 'rgba(124,110,255,0.5)'; (e.target as HTMLElement).style.boxShadow = '0 0 0 3px rgba(124,110,255,0.08)' }}
                onBlur={e => { (e.target as HTMLElement).style.borderColor = 'var(--color-border)'; (e.target as HTMLElement).style.boxShadow = 'none' }}
                onInput={e => { const el = e.target as HTMLTextAreaElement; el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 120) + 'px' }}
              />
            </div>
            {isStreaming ? (
              <button onClick={stopStreaming} style={{ width: 40, height: 40, borderRadius: 10, border: 'none', cursor: 'pointer', background: '#F0476A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 11, color: '#fff', fontWeight: 700 }}>
                Stop
              </button>
            ) : (
              <button onClick={handleSend} disabled={!input.trim()} style={{ width: 40, height: 40, borderRadius: 10, border: 'none', cursor: input.trim() ? 'pointer' : 'not-allowed', background: input.trim() ? '#7C6EFF' : 'var(--color-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 11, color: input.trim() ? '#fff' : 'var(--color-text-muted)', fontWeight: 700, transition: 'all 0.15s' }}>
                Send
              </button>
            )}
          </div>
          <div style={{ marginTop: 8, fontSize: 10, color: 'var(--color-text-muted)', textAlign: 'center' }}>
            Groq · Llama 3.3 70B · Live Bitget market data · Press Enter to send
          </div>
        </div>
      </div>
    </div>
  )
}

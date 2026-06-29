import { useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import { Eye, Brain, Zap, Shield, BarChart3, Activity, TrendingUp, TrendingDown, Check, Bot, RefreshCw, Sparkles } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import TradarLogo from '@/components/ui/TradarLogo'

const TICKER = [
  { sym: 'BTC', price: 67482.10, change: +2.34 },
  { sym: 'ETH', price: 3451.88,  change: +1.87 },
  { sym: 'SOL', price: 158.42,   change: +4.12 },
  { sym: 'BNB', price: 411.60,   change: -0.54 },
  { sym: 'XRP', price: 0.6124,   change: +3.21 },
  { sym: 'AVAX',price: 38.24,    change: +5.08 },
  { sym: 'ARB', price: 1.1240,   change: -1.33 },
  { sym: 'INJ', price: 28.37,    change: +6.44 },
  { sym: 'PEPE',price: 0.0000142,change: +12.5 },
  { sym: 'WIF', price: 2.84,     change: +8.91 },
]

const DEMO_LOGS = [
  { phase: 'perception', color: '#60A5FA', msg: 'Scanning all Bitget USDT pairs — BTC $67,482 ▲2.34%' },
  { phase: 'perception', color: '#60A5FA', msg: 'Narrative: "AI & DePin" — strength 84/100, rising trend' },
  { phase: 'reasoning',  color: '#C084FC', msg: 'Multi-factor score: SOLUSDT — 78/100 · RSI 28 · Volume 2.3× avg' },
  { phase: 'reasoning',  color: '#C084FC', msg: 'Risk: LOW · BTC vol 2.34% · ATR-stop: $152.80' },
  { phase: 'decision',   color: '#7C6EFF', msg: 'OPEN LONG SOLUSDT PERP @ $158.42 · $320 · 3× · confidence=78' },
  { phase: 'action',     color: '#10D8A0', msg: '✓ Position opened · SL: $152.80 · TP: $170.21 · R:R = 1:2' },
  { phase: 'monitoring', color: '#F5A623', msg: 'Portfolio: $10,284 · PnL: +$284 · 2 open positions' },
]

const STEPS = [
  { n: '01', icon: Bot,       title: 'Start the Agent',    desc: 'Hit Start on the Agent page. Tradar immediately begins scanning every tradeable pair on Bitget spot and perp markets.' },
  { n: '02', icon: Brain,     title: 'Agent Reasons',      desc: 'Every 20 seconds, Tradar runs a full perception → reasoning → decision cycle powered by Groq Llama 3.3 70B, scoring opportunities across 6 independent factors.' },
  { n: '03', icon: Zap,       title: 'Trades Execute',     desc: 'When an opportunity clears the quality threshold, the agent places a position with ATR-computed stops and a 1:2 risk-reward minimum.' },
  { n: '04', icon: RefreshCw, title: 'Agent Improves',     desc: 'After every 5 closed trades, Tradar reviews its own performance and adjusts signal thresholds — a closed loop that sharpens over time.' },
]

const FEATURES = [
  { icon: Eye,      title: 'Deep Market Perception',   desc: 'Continuous ingestion of real-time price action, volume, open interest, funding rates, sentiment, and sector narratives across every Bitget pair.', color: '#60A5FA' },
  { icon: Brain,    title: 'Multi-Factor Reasoning',   desc: 'Six independent scoring factors — technical signal, momentum, volume confirmation, funding rates, sentiment, and narrative — with a minimum quality gate.', color: '#C084FC' },
  { icon: Zap,      title: 'Autonomous Execution',     desc: 'Agent computes dynamic position sizing via Kelly-fraction proxy, ATR-based stop placement, and leverage calibrated to current volatility.', color: '#7C6EFF' },
  { icon: Shield,   title: 'Guardrail-Based Risk',     desc: 'You set hard ceilings — max positions, max drawdown, max leverage. The agent makes all decisions within those hard limits.', color: '#10D8A0' },
  { icon: BarChart3,title: 'Full Bitget Universe',     desc: 'Spot and perpetual futures for every active USDT pair on Bitget — hundreds of tokens categorised by narrative sector for edge identification.', color: '#F5A623' },
  { icon: Activity, title: 'Closed-Loop Learning',     desc: 'Every 5 closed trades, the agent self-analyses, updates its reasoning confidence, and surfaces insights on the Intelligence page.', color: '#F472B6' },
]

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-secondary)', textDecoration: 'none', transition: 'color 0.15s' }}
      onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--color-text-primary)'}
      onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--color-text-secondary)'}>{children}</a>
  )
}

export default function Landing() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const [logIndex, setLogIndex] = useState(0)
  const [visibleLogs, setVisibleLogs] = useState<typeof DEMO_LOGS>([DEMO_LOGS[0]])
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -60])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  useEffect(() => {
    const timer = setInterval(() => {
      setLogIndex(i => {
        const next = (i + 1) % DEMO_LOGS.length
        setVisibleLogs(prev => [...prev, DEMO_LOGS[next]].slice(-6))
        return next
      })
    }, 1400)
    return () => clearInterval(timer)
  }, [])

  const handleEnter = () => navigate(isAuthenticated ? '/dashboard' : '/register')

  return (
    <div style={{ background: 'var(--color-background)', minHeight: '100vh', overflowX: 'hidden' }}>
      <div className="noise-overlay" />

      {/* Nav */}
      <motion.nav initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 40px', height: 60, background: 'rgba(8,8,14,0.85)', backdropFilter: 'blur(16px)', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <TradarLogo size={36} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <NavLink href="#how-it-works">How it works</NavLink>
          <NavLink href="#features">Features</NavLink>
        </div>
        <button onClick={handleEnter} className="btn-primary" style={{ fontSize: 13, padding: '7px 20px' }}>
          {isAuthenticated ? 'Open App' : 'Get Started'}
        </button>
      </motion.nav>

      {/* Hero */}
      <section ref={heroRef} style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '120px 24px 80px', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: '10%', left: '50%', transform: 'translateX(-50%)', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,110,255,0.09) 0%, transparent 70%)' }} />
          <div style={{ position: 'absolute', bottom: '15%', left: '20%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,216,160,0.05) 0%, transparent 70%)' }} />
        </div>

        <motion.div style={{ y: heroY, opacity: heroOpacity, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', maxWidth: 720, position: 'relative', zIndex: 1 }}>
          <motion.div initial={{ opacity: 0, y: 12, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, delay: 0.1 }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 28, padding: '5px 14px', borderRadius: 99, background: 'rgba(124,110,255,0.08)', border: '1px solid rgba(124,110,255,0.2)' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10D8A0', animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: '#7C6EFF', letterSpacing: '0.02em' }}>Autonomous AI Trading Agent</span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontSize: 'clamp(36px, 6vw, 72px)', fontWeight: 800, color: 'var(--color-text-primary)', letterSpacing: '-0.04em', lineHeight: 1.06, marginBottom: 12 }}>
            Your edge<br />
            <span style={{ background: 'linear-gradient(135deg, #7C6EFF 0%, #10D8A0 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>in the market.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
            style={{ fontSize: 'clamp(15px, 2vw, 19px)', color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: 36, maxWidth: 540 }}>
            Tradar is an autonomous AI trading agent that continuously perceives crypto markets, reasons with Groq LLM across multiple signals, executes trades, and improves from every decision — all without you lifting a finger.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.4 }}
            style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button onClick={handleEnter} className="btn-primary" style={{ fontSize: 15, padding: '11px 28px', borderRadius: 10 }}>
              {isAuthenticated ? 'Open Dashboard' : 'Start Trading Free'}
            </button>
            <a href="#how-it-works" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 500, color: 'var(--color-text-secondary)', padding: '11px 24px', borderRadius: 10, border: '1px solid var(--color-border)', textDecoration: 'none', transition: 'all 0.15s ease', background: 'transparent' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--color-surface-2)'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text-primary)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--color-text-secondary)' }}>
              See how it works
            </a>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
            style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 32, flexWrap: 'wrap', justifyContent: 'center' }}>
            {['Paper trading included', 'No API key required to start', 'All Bitget pairs supported'].map(t => (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Check size={12} color="#10D8A0" />
                <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{t}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Agent demo widget */}
        <motion.div initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginTop: 60, width: '100%', maxWidth: 680, borderRadius: 16, overflow: 'hidden', border: '1px solid var(--color-border)', boxShadow: '0 24px 80px rgba(0,0,0,0.5)', background: 'var(--color-surface)', position: 'relative', zIndex: 1 }}>
          {/* Window chrome */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '12px 16px', borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-2)' }}>
            {['#FF5F57','#FEBC2E','#28C840'].map(c => <div key={c} style={{ width: 11, height: 11, borderRadius: '50%', background: c }} />)}
            <span style={{ marginLeft: 8, fontSize: 11, color: 'var(--color-text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>tradar · agent · groq reasoning</span>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10D8A0', animation: 'pulse 2s infinite' }} />
              <span style={{ fontSize: 10, color: '#10D8A0', fontWeight: 600 }}>Running</span>
            </div>
          </div>

          {/* Ticker */}
          <div style={{ padding: '8px 16px', borderBottom: '1px solid var(--color-border)', overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent 0%, black 5%, black 95%, transparent 100%)' }}>
            <div className="animate-ticker" style={{ display: 'flex', gap: 24, whiteSpace: 'nowrap' }}>
              {[...TICKER, ...TICKER].map((t, i) => (
                <span key={i} style={{ display: 'inline-flex', gap: 7, alignItems: 'center', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}>
                  <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>{t.sym}</span>
                  <span style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>${t.price.toLocaleString('en', { maximumFractionDigits: t.price > 1 ? 2 : 6 })}</span>
                  <span style={{ fontWeight: 600, color: t.change >= 0 ? '#10D8A0' : '#F0476A' }}>{t.change >= 0 ? '+' : ''}{t.change.toFixed(2)}%</span>
                </span>
              ))}
            </div>
          </div>

          {/* Log feed */}
          <div style={{ padding: '12px 16px', minHeight: 188, display: 'flex', flexDirection: 'column', gap: 4, fontFamily: 'JetBrains Mono, monospace', fontSize: 11.5 }}>
            <AnimatePresence initial={false}>
              {visibleLogs.map((log, i) => (
                <motion.div key={`${log.phase}-${i}`} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ fontSize: 10, color: 'var(--color-text-muted)', paddingTop: 1, flexShrink: 0 }}>
                    {new Date().toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                  <span style={{ padding: '1px 6px', borderRadius: 4, fontSize: 9.5, fontWeight: 700, textTransform: 'capitalize', color: log.color, background: `${log.color}18`, border: `1px solid ${log.color}30`, flexShrink: 0 }}>{log.phase}</span>
                  <span style={{ color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>{log.msg}</span>
                </motion.div>
              ))}
            </AnimatePresence>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 10 }}>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
              <span style={{ color: '#7C6EFF', animation: 'blink 1.2s step-end infinite', fontWeight: 700 }}>▊</span>
            </div>
          </div>

          {/* Bottom metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderTop: '1px solid var(--color-border)', background: 'var(--color-surface-2)' }}>
            {[
              { label: 'Portfolio', value: '$10,284', color: '#10D8A0' },
              { label: 'P&L',       value: '+$284',   color: '#10D8A0' },
              { label: 'Positions', value: '2 open',  color: 'var(--color-text-primary)' },
              { label: 'Win Rate',  value: '68%',     color: '#7C6EFF' },
            ].map((m, i) => (
              <div key={m.label} style={{ padding: '10px 14px', borderRight: i < 3 ? '1px solid var(--color-border)' : 'none', textAlign: 'center' }}>
                <div style={{ fontSize: 9.5, color: 'var(--color-text-muted)', marginBottom: 3 }}>{m.label}</div>
                <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: m.color }}>{m.value}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* How it works */}
      <section id="how-it-works" style={{ padding: '100px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }} style={{ textAlign: 'center', marginBottom: 64 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 16, padding: '4px 14px', borderRadius: 99, background: 'rgba(124,110,255,0.07)', border: '1px solid rgba(124,110,255,0.15)' }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#7C6EFF', letterSpacing: '0.05em', textTransform: 'uppercase' }}>How it works</span>
          </div>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 800, color: 'var(--color-text-primary)', letterSpacing: '-0.03em', marginBottom: 14 }}>Four steps. Fully autonomous.</h2>
          <p style={{ fontSize: 15, color: 'var(--color-text-secondary)', maxWidth: 480, margin: '0 auto', lineHeight: 1.7 }}>Set your guardrails, start the agent, and let Tradar handle everything else.</p>
        </motion.div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {STEPS.map(({ n, icon: Icon, title, desc }, i) => (
            <motion.div key={n} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.08 }}
              style={{ padding: 24, borderRadius: 14, background: 'var(--color-surface)', border: '1px solid var(--color-border)', position: 'relative', overflow: 'hidden', transition: 'all 0.2s' }}
              whileHover={{ y: -3, boxShadow: '0 8px 32px rgba(0,0,0,0.3)', borderColor: 'rgba(124,110,255,0.3)' } as any}>
              <div style={{ position: 'absolute', top: 12, right: 16, fontSize: 52, fontWeight: 900, color: 'rgba(124,110,255,0.06)', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1, userSelect: 'none' }}>{n}</div>
              <div style={{ width: 40, height: 40, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, background: 'rgba(124,110,255,0.09)', border: '1px solid rgba(124,110,255,0.18)' }}>
                <Icon size={18} color="#7C6EFF" />
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 8, letterSpacing: '-0.01em' }}>{title}</h3>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: '80px 24px 100px', background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 16, padding: '4px 14px', borderRadius: 99, background: 'rgba(16,216,160,0.07)', border: '1px solid rgba(16,216,160,0.15)' }}>
              <span style={{ fontSize: 11, fontWeight: 600, color: '#10D8A0', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Capabilities</span>
            </div>
            <h2 style={{ fontSize: 'clamp(26px, 4vw, 42px)', fontWeight: 800, color: 'var(--color-text-primary)', letterSpacing: '-0.03em', marginBottom: 12 }}>Built for serious trading.</h2>
            <p style={{ fontSize: 15, color: 'var(--color-text-secondary)', maxWidth: 460, margin: '0 auto', lineHeight: 1.7 }}>Not a signal bot. Not a dashboard. A genuine autonomous agent with real LLM reasoning and execution.</p>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
            {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div key={title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.06 }}
                style={{ padding: '22px 24px', borderRadius: 14, background: 'var(--color-background)', border: '1px solid var(--color-border)', transition: 'all 0.2s', cursor: 'default' }}
                whileHover={{ y: -2, borderColor: `${color}35` } as any}>
                <div style={{ width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14, background: `${color}12`, border: `1px solid ${color}25` }}>
                  <Icon size={17} color={color} />
                </div>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)', marginBottom: 7, letterSpacing: '-0.01em' }}>{title}</h3>
                <p style={{ fontSize: 12.5, color: 'var(--color-text-secondary)', lineHeight: 1.65 }}>{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '100px 24px' }}>
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          style={{ maxWidth: 760, margin: '0 auto', padding: '60px 48px', borderRadius: 20, textAlign: 'center', background: 'var(--color-surface)', border: '1px solid var(--color-border)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 500, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,110,255,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h2 style={{ fontSize: 'clamp(24px, 3.5vw, 38px)', fontWeight: 800, color: 'var(--color-text-primary)', letterSpacing: '-0.03em', marginBottom: 14 }}>Ready to let the agent trade?</h2>
            <p style={{ fontSize: 15, color: 'var(--color-text-secondary)', lineHeight: 1.65, marginBottom: 32, maxWidth: 420, margin: '0 auto 32px' }}>
              Start with $10,000 in paper trading. No API key required. See exactly how Tradar thinks and acts on your behalf.
            </p>
            <button onClick={handleEnter} className="btn-primary" style={{ fontSize: 15, padding: '13px 32px', borderRadius: 12 }}>
              {isAuthenticated ? 'Open Dashboard' : 'Get Started Free'}
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--color-border)', padding: '28px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <TradarLogo size={28} />
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>© 2025 Tradar. Autonomous AI Trading.</span>
        </div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <Link to="/login" style={{ fontSize: 12, color: 'var(--color-text-muted)', textDecoration: 'none' }}>Sign In</Link>
          <Link to="/register" style={{ fontSize: 12, color: '#7C6EFF', textDecoration: 'none', fontWeight: 600 }}>Create Account</Link>
        </div>
      </footer>
    </div>
  )
}

function Link({ to, children, style }: { to: string; children: React.ReactNode; style?: React.CSSProperties }) {
  const navigate = useNavigate()
  return <a href="#" onClick={e => { e.preventDefault(); navigate(to) }} style={style}>{children}</a>
}

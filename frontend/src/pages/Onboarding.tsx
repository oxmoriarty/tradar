import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, Check, BarChart3, Shield, Zap, Brain, Activity, TrendingUp } from 'lucide-react'
import TradarLogo from '@/components/ui/TradarLogo'
import { useAppStore } from '@/stores/appStore'
import clsx from 'clsx'

const STEPS = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'mode',    label: 'Mode' },
  { id: 'ready',   label: 'Launch' },
]

const features = [
  { icon: BarChart3, label: 'Multi-signal market analysis',  desc: 'Technical, fundamental, on-chain, and sentiment — all synthesized in real time.' },
  { icon: Brain,     label: 'Deep autonomous reasoning',     desc: 'The agent reasons across timeframes, narratives, and risk before every decision.' },
  { icon: Shield,    label: 'Dynamic risk management',       desc: 'Position sizing, stop placement, and leverage computed per-trade by the agent.' },
  { icon: Zap,       label: 'Closed-loop self-improvement',  desc: 'Reviews its own decisions and adjusts strategy based on live performance.' },
]

export default function Onboarding() {
  const [step, setStep] = useState(0)
  const { setPaperTrading, setOnboarded, paperTrading } = useAppStore()

  const isLast = step === STEPS.length - 1

  const next = () => {
    if (isLast) { setOnboarded(true) }
    else setStep(s => s + 1)
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
         style={{ background: 'var(--color-background)' }}>
      <div className="noise-overlay" />

      {/* Ambient glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[30%] w-[700px] h-[700px] rounded-full"
             style={{ background: 'radial-gradient(circle, rgba(124,110,255,0.07) 0%, transparent 70%)' }} />
        <div className="absolute bottom-[-10%] right-[20%] w-[500px] h-[500px] rounded-full"
             style={{ background: 'radial-gradient(circle, rgba(16,216,160,0.05) 0%, transparent 70%)' }} />
      </div>

      <div className="w-full max-w-[480px] relative z-10">

        {/* Logo — big, centered, SVG only */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex justify-center mb-10"
        >
          <TradarLogo size={64} />
        </motion.div>

        {/* Step dots */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <motion.div
                animate={{
                  width: i === step ? 20 : 6,
                  background: i < step ? '#10D8A0' : i === step ? '#7C6EFF' : 'var(--color-border)',
                }}
                transition={{ duration: 0.25 }}
                style={{ height: 6, borderRadius: 99 }}
              />
              {i < STEPS.length - 1 && (
                <div style={{ width: 16, height: 1, background: i < step ? 'rgba(16,216,160,0.4)' : 'var(--color-border)' }} />
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20, scale: 0.99 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="card-elevated p-8"
            style={{ background: 'var(--color-surface)' }}
          >

            {/* ── STEP 0: WELCOME ─────────────────────────────── */}
            {step === 0 && (
              <div className="space-y-7">
                <div className="space-y-2">
                  <h1 style={{ fontSize: 22, fontWeight: 650, letterSpacing: '-0.02em', color: 'var(--color-text-primary)' }}>
                    Your edge in the market.
                  </h1>
                  <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                    Tradar is an autonomous AI trading agent — it perceives markets, reasons deeply, executes trades, and improves from every decision.
                  </p>
                </div>

                <div className="space-y-2.5">
                  {features.map(({ icon: Icon, label, desc }, i) => (
                    <motion.div
                      key={label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.08 + i * 0.06 }}
                      className="flex items-start gap-3 p-3.5 rounded-xl"
                      style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border-subtle)' }}
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                           style={{ background: 'rgba(124,110,255,0.1)', border: '1px solid rgba(124,110,255,0.2)' }}>
                        <Icon size={14} color="#7C6EFF" />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 2 }}>{label}</div>
                        <div style={{ fontSize: 11, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>{desc}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* ── STEP 1: MODE ────────────────────────────────── */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <h2 style={{ fontSize: 19, fontWeight: 650, letterSpacing: '-0.02em', color: 'var(--color-text-primary)' }}>
                    Choose trading mode
                  </h2>
                  <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
                    You can switch between modes anytime in Settings.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      mode: true,
                      title: 'Paper Trading',
                      desc: 'Start with $10,000 simulated capital. Full agent functionality, no real money at risk.',
                      metrics: [{ label: 'Starting Capital', value: '$10,000' }, { label: 'Real Risk', value: 'None' }],
                      borderColor: 'rgba(16,216,160,0.3)',
                      bgColor: 'rgba(16,216,160,0.04)',
                      checkColor: '#10D8A0',
                    },
                    {
                      mode: false,
                      title: 'Live Trading',
                      desc: 'Connect your Bitget account and trade with real funds. Configure API keys in Settings.',
                      metrics: [{ label: 'Exchange', value: 'Bitget' }, { label: 'Keys', value: 'Via .env / Settings' }],
                      borderColor: 'rgba(124,110,255,0.3)',
                      bgColor: 'rgba(124,110,255,0.04)',
                      checkColor: '#7C6EFF',
                    },
                  ].map(({ mode, title, desc, metrics, borderColor, bgColor, checkColor }) => {
                    const selected = paperTrading === mode
                    return (
                      <button
                        key={title}
                        onClick={() => setPaperTrading(mode)}
                        className="w-full text-left p-4 rounded-xl transition-all duration-150"
                        style={{
                          border: `1px solid ${selected ? borderColor : 'var(--color-border)'}`,
                          background: selected ? bgColor : 'transparent',
                        }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>{title}</span>
                          <div className="flex items-center gap-2">
                            {selected && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-4 h-4 rounded-full flex items-center justify-center"
                                style={{ background: checkColor }}
                              >
                                <Check size={9} color="white" strokeWidth={3} />
                              </motion.div>
                            )}
                          </div>
                        </div>
                        <p style={{ fontSize: 11.5, color: 'var(--color-text-muted)', lineHeight: 1.5, marginBottom: 10 }}>{desc}</p>
                        <div className="flex items-center gap-4">
                          {metrics.map(m => (
                            <div key={m.label}>
                              <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginBottom: 1 }}>{m.label}</div>
                              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)', fontFamily: 'JetBrains Mono, monospace' }}>{m.value}</div>
                            </div>
                          ))}
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="p-3 rounded-lg" style={{ background: 'rgba(124,110,255,0.06)', border: '1px solid rgba(124,110,255,0.12)' }}>
                  <p style={{ fontSize: 11, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                    <span style={{ color: '#7C6EFF', fontWeight: 600 }}>Note:</span> Tradar autonomously determines position sizing, stop placement, and leverage based on live market conditions. Your guardrails (hard limits) are configurable in Settings.
                  </p>
                </div>
              </div>
            )}

            {/* ── STEP 2: READY ───────────────────────────────── */}
            {step === 2 && (
              <div className="text-center space-y-6 py-2">
                <motion.div
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.05 }}
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto"
                  style={{ background: 'rgba(16,216,160,0.1)', border: '1px solid rgba(16,216,160,0.25)' }}
                >
                  <Check size={28} color="#10D8A0" strokeWidth={2.5} />
                </motion.div>

                <div className="space-y-2">
                  <h2 style={{ fontSize: 22, fontWeight: 650, letterSpacing: '-0.02em', color: 'var(--color-text-primary)' }}>
                    Ready to trade.
                  </h2>
                  <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                    Tradar is configured in{' '}
                    <span style={{ color: paperTrading ? '#10D8A0' : '#7C6EFF', fontWeight: 600 }}>
                      {paperTrading ? 'Paper Trading' : 'Live Trading'}
                    </span>{' '}
                    mode. Head to the Agent page to start the autonomous loop.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-left">
                  {[
                    { icon: Activity, label: 'Mode', value: paperTrading ? 'Paper Trading' : 'Live Trading' },
                    { icon: TrendingUp, label: 'Starting Capital', value: paperTrading ? '$10,000' : 'Your Account' },
                    { icon: Brain, label: 'Strategy', value: 'Fully Autonomous' },
                    { icon: Shield, label: 'Risk', value: 'Agent-managed' },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="p-3 rounded-lg"
                         style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border-subtle)' }}>
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Icon size={10} color="var(--color-text-muted)" />
                        <span style={{ fontSize: 10, color: 'var(--color-text-muted)', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{label}</span>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)' }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-4">
          {step > 0 ? (
            <button onClick={() => setStep(s => s - 1)} className="btn-ghost" style={{ fontSize: 13 }}>
              Back
            </button>
          ) : <div />}

          <button onClick={next} className="btn-primary" style={{ fontSize: 13, paddingLeft: 20, paddingRight: 20 }}>
            {isLast ? 'Launch Tradar' : 'Continue'}
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

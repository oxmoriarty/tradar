import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Bot, Shield, Zap, BarChart3, Check, Key, ChevronRight } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import clsx from 'clsx'

const STEPS = [
  { id: 'welcome', title: 'Welcome to Tradar' },
  { id: 'mode', title: 'Choose Trading Mode' },
  { id: 'config', title: 'Risk Parameters' },
  { id: 'keys', title: 'API Configuration' },
  { id: 'ready', title: "You're Ready" },
]

export default function Onboarding() {
  const [step, setStep] = useState(0)
  const { updateApiKeys, updateAgentConfig, setPaperTrading, setOnboarded, paperTrading } = useAppStore()
  const [keys, setKeys] = useState({ bitgetApiKey: '', bitgetSecretKey: '', bitgetPassphrase: '', anthropicApiKey: '' })
  const [config, setConfig] = useState({ maxPositions: 3, riskPerTrade: 2, stopLossPercent: 3, takeProfitPercent: 6, leverage: 3 })

  const next = () => {
    if (step === STEPS.length - 1) {
      updateApiKeys(keys)
      updateAgentConfig(config)
      setOnboarded(true)
    } else {
      setStep(s => s + 1)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="noise-overlay" />

      {/* Background glow */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-accent-green/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-lg relative z-10">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-3 mb-10"
        >
          <img src="/tradar-logo.svg" alt="Tradar" className="w-8 h-8" style={{ filter: 'brightness(0) invert(1)' }} />
          <span className="text-xl font-semibold text-text-primary tracking-tight">Tradar</span>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex items-center gap-1.5 mb-8 justify-center">
          {STEPS.map((s, i) => (
            <div key={s.id} className="flex items-center gap-1.5">
              <div className={clsx(
                'w-2 h-2 rounded-full transition-all duration-300',
                i < step ? 'bg-accent-green' : i === step ? 'bg-accent w-3' : 'bg-border'
              )} />
              {i < STEPS.length - 1 && <div className={clsx('w-4 h-px', i < step ? 'bg-accent-green/50' : 'bg-border')} />}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="card p-8 space-y-6"
          >
            {/* Step 0 - Welcome */}
            {step === 0 && (
              <>
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center mx-auto mb-4">
                    <Bot size={24} className="text-accent" />
                  </div>
                  <h1 className="text-2xl font-semibold text-text-primary">Your edge in the market.</h1>
                  <p className="text-sm text-text-muted leading-relaxed">
                    Tradar is an autonomous AI trading agent that perceives market conditions, reasons about opportunities, executes trades, and actively manages risk — all on autopilot.
                  </p>
                </div>
                <div className="space-y-3">
                  {[
                    { icon: BarChart3, title: 'Multi-market intelligence', desc: 'Spot and perpetual futures across major pairs' },
                    { icon: Brain, title: 'Narrative-aware reasoning', desc: 'Tracks AI, RWA, Memecoins, DeFi and more' },
                    { icon: Shield, title: 'Built-in risk management', desc: 'SL/TP, drawdown limits, position sizing' },
                    { icon: Zap, title: 'Closed-loop self-improvement', desc: 'Learns from past decisions continuously' },
                  ].map(({ icon: Icon, title, desc }) => (
                    <div key={title} className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border">
                      <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
                        <Icon size={14} className="text-accent" />
                      </div>
                      <div>
                        <div className="text-xs font-medium text-text-primary">{title}</div>
                        <div className="text-2xs text-text-muted mt-0.5">{desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Step 1 - Trading Mode */}
            {step === 1 && (
              <>
                <div>
                  <h2 className="text-lg font-semibold text-text-primary">Choose your trading mode</h2>
                  <p className="text-sm text-text-muted mt-1">You can change this anytime in settings.</p>
                </div>
                <div className="space-y-3">
                  {[
                    {
                      mode: true, label: 'Paper Trading', badge: 'Recommended',
                      desc: 'Use simulated funds. No real money at risk. Perfect for testing the agent.',
                      color: 'border-accent-green/30 bg-accent-green/5',
                    },
                    {
                      mode: false, label: 'Live Trading', badge: 'Requires API Keys',
                      desc: 'Trade with real funds via Bitget API. Ensure you understand the risks.',
                      color: 'border-accent-red/30 bg-accent-red/5',
                    },
                  ].map(({ mode, label, badge, desc, color }) => (
                    <button
                      key={label}
                      onClick={() => setPaperTrading(mode)}
                      className={clsx(
                        'w-full p-4 rounded-xl border text-left transition-all',
                        paperTrading === mode ? color : 'border-border bg-background hover:border-border/80'
                      )}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-text-primary">{label}</span>
                        <div className="flex items-center gap-2">
                          <span className={clsx('badge text-2xs', mode ? 'badge-green' : 'badge-red')}>{badge}</span>
                          {paperTrading === mode && <Check size={14} className="text-accent-green" />}
                        </div>
                      </div>
                      <p className="text-xs text-text-muted">{desc}</p>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Step 2 - Risk Config */}
            {step === 2 && (
              <>
                <div>
                  <h2 className="text-lg font-semibold text-text-primary">Risk parameters</h2>
                  <p className="text-sm text-text-muted mt-1">These control how aggressively the agent trades.</p>
                </div>
                <div className="space-y-4">
                  {[
                    { label: 'Max Open Positions', key: 'maxPositions', min: 1, max: 10, step: 1, suffix: '' },
                    { label: 'Risk Per Trade', key: 'riskPerTrade', min: 0.5, max: 10, step: 0.5, suffix: '% of portfolio' },
                    { label: 'Stop Loss', key: 'stopLossPercent', min: 1, max: 15, step: 0.5, suffix: '%' },
                    { label: 'Take Profit', key: 'takeProfitPercent', min: 2, max: 25, step: 0.5, suffix: '%' },
                    { label: 'Perp Leverage', key: 'leverage', min: 1, max: 10, step: 1, suffix: 'x' },
                  ].map(({ label, key, min, max, step, suffix }) => (
                    <div key={key} className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm text-text-primary">{label}</div>
                        <div className="text-2xs text-text-muted mt-0.5">{suffix && `Unit: ${suffix}`}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setConfig(c => ({ ...c, [key]: Math.max(min, (c[key as keyof typeof c] as number) - step) }))} className="w-6 h-6 rounded border border-border text-text-muted hover:text-text-primary flex items-center justify-center text-lg leading-none">−</button>
                        <span className="w-12 text-center text-sm font-semibold mono text-text-primary">{config[key as keyof typeof config]}{suffix.split(' ')[0]}</span>
                        <button onClick={() => setConfig(c => ({ ...c, [key]: Math.min(max, (c[key as keyof typeof c] as number) + step) }))} className="w-6 h-6 rounded border border-border text-text-muted hover:text-text-primary flex items-center justify-center text-lg leading-none">+</button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Step 3 - API Keys */}
            {step === 3 && (
              <>
                <div>
                  <h2 className="text-lg font-semibold text-text-primary">API Configuration</h2>
                  <p className="text-sm text-text-muted mt-1">
                    {paperTrading ? 'Optional for paper trading. Required for live trading.' : 'Required for live trading via Bitget.'}
                  </p>
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'Bitget API Key', key: 'bitgetApiKey', placeholder: 'bg_...' },
                    { label: 'Bitget Secret Key', key: 'bitgetSecretKey', placeholder: 'Secret key from Bitget' },
                    { label: 'Bitget Passphrase', key: 'bitgetPassphrase', placeholder: 'API passphrase' },
                    { label: 'Anthropic API Key', key: 'anthropicApiKey', placeholder: 'sk-ant-api...' },
                  ].map(({ label, key, placeholder }) => (
                    <div key={key}>
                      <label className="label block mb-1">{label}</label>
                      <input
                        type="password"
                        placeholder={placeholder}
                        value={keys[key as keyof typeof keys]}
                        onChange={e => setKeys(k => ({ ...k, [key]: e.target.value }))}
                        className="input font-mono text-xs"
                      />
                    </div>
                  ))}
                </div>
                <div className="p-3 rounded-lg bg-accent/5 border border-accent/20 text-2xs text-text-muted">
                  Keys are encrypted and stored locally. Bitget: Settings → API Management → Create with Read + Trade permissions.
                </div>
                {paperTrading && (
                  <button onClick={next} className="w-full text-center text-xs text-text-muted hover:text-text-secondary transition-colors">
                    Skip for now (paper trading)
                  </button>
                )}
              </>
            )}

            {/* Step 4 - Ready */}
            {step === 4 && (
              <div className="text-center space-y-4 py-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="w-16 h-16 rounded-2xl bg-accent-green/10 border border-accent-green/30 flex items-center justify-center mx-auto"
                >
                  <Check size={28} className="text-accent-green" />
                </motion.div>
                <div>
                  <h2 className="text-2xl font-semibold text-text-primary">Ready to trade.</h2>
                  <p className="text-sm text-text-muted mt-2 leading-relaxed">
                    Tradar is configured and ready. Head to the Agent page to start the autonomous trading loop.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-left">
                  {[
                    { label: 'Mode', value: paperTrading ? 'Paper Trading' : 'Live Trading' },
                    { label: 'Max Positions', value: config.maxPositions.toString() },
                    { label: 'Risk/Trade', value: `${config.riskPerTrade}%` },
                    { label: 'Stop Loss', value: `${config.stopLossPercent}%` },
                  ].map(({ label, value }) => (
                    <div key={label} className="p-3 rounded-lg bg-background border border-border">
                      <div className="text-2xs text-text-muted">{label}</div>
                      <div className="text-sm font-medium text-text-primary mt-0.5">{value}</div>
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
            <button onClick={() => setStep(s => s - 1)} className="btn-ghost text-sm h-9">
              Back
            </button>
          ) : <div />}
          <button onClick={next} className="btn-primary text-sm h-9 px-5">
            {step === STEPS.length - 1 ? 'Launch Tradar' : 'Continue'}
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}

// Missing import fixes
function Brain(props: any) { return <svg xmlns="http://www.w3.org/2000/svg" width={props.size || 24} height={props.size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={props.className}><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/></svg> }

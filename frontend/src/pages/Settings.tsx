import { motion } from 'framer-motion'
import { Settings as SettingsIcon, Shield, Key, Eye, EyeOff, Moon, Sun, CheckCircle, AlertCircle, Server } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { useState } from 'react'
import toast from 'react-hot-toast'

const stagger = (i: number) => ({ initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3, delay: i * 0.07 } })

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} style={{ width: 40, height: 22, borderRadius: 11, border: 'none', cursor: 'pointer', background: checked ? '#7C6EFF' : 'var(--color-border)', position: 'relative', transition: 'background 0.2s ease', flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: 3, borderRadius: '50%', width: 16, height: 16, background: '#fff', left: checked ? 21 : 3, transition: 'left 0.2s ease', boxShadow: '0 1px 3px rgba(0,0,0,0.3)' }} />
    </button>
  )
}

export default function Settings() {
  const { guardrails, apiKeys, paperTrading, theme, updateGuardrails, updateApiKeys, setPaperTrading, toggleTheme } = useAppStore()
  const [showKeys, setShowKeys] = useState(false)
  const [localGuardrails, setLocalGuardrails] = useState({ ...guardrails })
  const [localKeys, setLocalKeys] = useState({ ...apiKeys })

  return (
    <div style={{ padding: 24, maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      <motion.div {...stagger(0)}>
        <h1 style={{ fontSize: 18, fontWeight: 650, color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>Settings</h1>
        <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>Configure agent guardrails, API connections, and preferences</p>
      </motion.div>

      {/* Trading Mode */}
      <motion.div {...stagger(1)} className="card" style={{ padding: 20 }}>
        <div className="section-header" style={{ marginBottom: 16 }}><SettingsIcon size={11} />Trading Mode & Theme</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'Paper Trading', desc: 'Simulated $10,000 portfolio — no real funds at risk', checked: paperTrading, onChange: (v: boolean) => { setPaperTrading(v); toast.success(`Switched to ${v ? 'paper' : 'live'} trading`) } },
            { label: theme === 'dark' ? 'Dark Mode' : 'Light Mode', desc: 'Toggle appearance theme', checked: theme === 'dark', onChange: () => toggleTheme(), icon: theme === 'dark' ? Moon : Sun },
          ].map(({ label, desc, checked, onChange, icon: Icon }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: 10, background: 'var(--color-surface-2)', border: '1px solid var(--color-border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {Icon && <Icon size={15} color="var(--color-text-secondary)" />}
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 2 }}>{label}</div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{desc}</div>
                </div>
              </div>
              <Toggle checked={checked} onChange={onChange} />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Guardrails */}
      <motion.div {...stagger(2)} className="card" style={{ padding: 20 }}>
        <div style={{ marginBottom: 12 }}>
          <div className="section-header" style={{ marginBottom: 4 }}><Shield size={11} />Agent Guardrails</div>
          <p style={{ fontSize: 11, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>Hard limits the agent cannot exceed. Tradar autonomously determines position sizing, stop placement, and leverage within these boundaries.</p>
        </div>
        <div style={{ height: 1, background: 'var(--color-border)', margin: '14px 0' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { key: 'maxPositions',         label: 'Max Concurrent Positions',  desc: 'Agent never holds more positions than this', min: 1, max: 20, step: 1,   unit: '' },
            { key: 'maxLossPerTrade',      label: 'Max Loss Per Trade',         desc: 'Hard stop — no single trade can lose more than this', min: 1, max: 20, step: 0.5, unit: '%' },
            { key: 'maxPortfolioDrawdown', label: 'Max Portfolio Drawdown',     desc: 'Agent pauses new entries if total portfolio drops this much', min: 5, max: 50, step: 1, unit: '%' },
            { key: 'maxLeverage',          label: 'Max Leverage (Perps)',       desc: 'Agent never exceeds this leverage ceiling', min: 1, max: 20, step: 1, unit: 'x' },
          ].map(({ key, label, desc, min, max, step, unit }) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '12px 14px', borderRadius: 10, background: 'var(--color-surface-2)', border: '1px solid var(--color-border-subtle)' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 2 }}>{label}</div>
                <div style={{ fontSize: 10.5, color: 'var(--color-text-muted)', lineHeight: 1.4 }}>{desc}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <button onClick={() => setLocalGuardrails(g => ({ ...g, [key]: Math.max(min, (g[key as keyof typeof g] as number) - step) }))} style={{ width: 26, height: 26, borderRadius: 7, border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                <span style={{ width: 52, textAlign: 'center', fontSize: 14, fontWeight: 700, fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-text-primary)' }}>{localGuardrails[key as keyof typeof localGuardrails]}{unit}</span>
                <button onClick={() => setLocalGuardrails(g => ({ ...g, [key]: Math.min(max, (g[key as keyof typeof g] as number) + step) }))} style={{ width: 26, height: 26, borderRadius: 7, border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
              </div>
            </div>
          ))}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {[{ key: 'enableSpot', label: 'Spot Trading' }, { key: 'enablePerps', label: 'Perp Futures' }].map(({ key, label }) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 10, background: 'var(--color-surface-2)', border: '1px solid var(--color-border-subtle)' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-primary)' }}>{label}</span>
                <Toggle checked={localGuardrails[key as keyof typeof localGuardrails] as boolean} onChange={v => setLocalGuardrails(g => ({ ...g, [key]: v }))} />
              </div>
            ))}
          </div>
        </div>
        <button onClick={() => { updateGuardrails(localGuardrails); toast.success('Guardrails saved') }} className="btn-primary" style={{ width: '100%', marginTop: 16, fontSize: 13, padding: '10px' }}>
          Save Guardrails
        </button>
      </motion.div>

      {/* API Keys */}
      <motion.div {...stagger(3)} className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
          <div className="section-header"><Key size={11} />API Configuration</div>
          <button onClick={() => setShowKeys(v => !v)} className="btn-ghost" style={{ fontSize: 11, padding: '4px 8px', height: 'auto' }}>
            {showKeys ? 'Hide keys' : 'Show keys'}
          </button>
        </div>
        <p style={{ fontSize: 11, color: 'var(--color-text-muted)', lineHeight: 1.5, marginBottom: 14 }}>
          API keys can also be set in <span style={{ fontFamily: 'JetBrains Mono, monospace', color: 'var(--color-text-secondary)' }}>backend/.env</span> — that takes precedence over what's entered here.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { label: 'Bitget API Key',      key: 'bitgetApiKey',     placeholder: 'bg_...' },
            { label: 'Bitget Secret Key',   key: 'bitgetSecretKey',  placeholder: 'Your secret key' },
            { label: 'Bitget Passphrase',   key: 'bitgetPassphrase', placeholder: 'Your passphrase' },
            { label: 'Groq API Key (free — LLM reasoning)', key: 'groqApiKey', placeholder: 'gsk_...' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)' }}>{label}</label>
                {(localKeys as any)[key] ? <CheckCircle size={11} color="#10D8A0" /> : <AlertCircle size={11} color="var(--color-text-muted)" />}
              </div>
              <input type={showKeys ? 'text' : 'password'} value={(localKeys as any)[key]} onChange={e => setLocalKeys((k: any) => ({ ...k, [key]: e.target.value }))} placeholder={placeholder} className="input" style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12 }} />
            </div>
          ))}
        </div>
        <div style={{ margin: '14px 0', padding: '10px 14px', borderRadius: 8, background: 'rgba(124,110,255,0.06)', border: '1px solid rgba(124,110,255,0.14)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <Server size={11} color="#7C6EFF" />
            <span style={{ fontSize: 11, fontWeight: 600, color: '#7C6EFF' }}>Quick Setup</span>
          </div>
          <p style={{ fontSize: 10.5, color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
            Groq free key: console.groq.com → API Keys (100K tokens/day on 70B, 500K on 8B fast model).<br />
            Bitget keys only needed for live trading — market data uses the free public API.
          </p>
        </div>
        <button onClick={() => { updateApiKeys(localKeys); toast.success('API keys saved') }} className="btn-primary" style={{ width: '100%', fontSize: 13, padding: '10px' }}>
          Save API Keys
        </button>
      </motion.div>
    </div>
  )
}

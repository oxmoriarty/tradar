import { motion } from 'framer-motion'
import { Settings as SettingsIcon, Key, Bot, Shield, Save, Eye, EyeOff } from 'lucide-react'
import { useAppStore } from '@/stores/appStore'
import { useState } from 'react'
import clsx from 'clsx'
import toast from 'react-hot-toast'

export default function Settings() {
  const { agentConfig, apiKeys, paperTrading, updateAgentConfig, updateApiKeys, setPaperTrading } = useAppStore()
  const [showKeys, setShowKeys] = useState(false)
  const [localConfig, setLocalConfig] = useState({ ...agentConfig })
  const [localKeys, setLocalKeys] = useState({ ...apiKeys })

  const handleSaveConfig = () => {
    updateAgentConfig(localConfig)
    toast.success('Agent configuration saved')
  }

  const handleSaveKeys = () => {
    updateApiKeys(localKeys)
    toast.success('API keys saved')
  }

  return (
    <div className="p-6 space-y-6 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-xl font-semibold text-text-primary">Settings</h1>
        <p className="text-sm text-text-muted mt-0.5">Configure Tradar's trading parameters and API connections</p>
      </motion.div>

      {/* Trading Mode */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card p-5 space-y-4">
        <div className="section-header"><Bot size={12} />Trading Mode</div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-background border border-border">
          <div>
            <div className="text-sm font-medium text-text-primary">Paper Trading</div>
            <div className="text-xs text-text-muted mt-0.5">
              {paperTrading ? 'Using simulated funds. Safe to test.' : 'Using real account via Bitget API.'}
            </div>
          </div>
          <button
            onClick={() => { setPaperTrading(!paperTrading); toast.success(`Switched to ${!paperTrading ? 'paper' : 'live'} trading`) }}
            className={clsx('relative w-11 h-6 rounded-full transition-colors', paperTrading ? 'bg-accent-green' : 'bg-accent-red')}
          >
            <span className={clsx('absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform', paperTrading ? 'left-0.5' : 'left-5.5 translate-x-0.5')} />
          </button>
        </div>

        {!paperTrading && (
          <div className="p-3 rounded-lg bg-accent-red/5 border border-accent-red/20 text-xs text-accent-red">
            ⚠️ Live trading is enabled. Real funds will be used. Ensure your Bitget API keys have appropriate permissions.
          </div>
        )}
      </motion.div>

      {/* Agent Config */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-5 space-y-4">
        <div className="section-header"><Shield size={12} />Risk Parameters</div>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Max Open Positions', key: 'maxPositions', min: 1, max: 10, step: 1, suffix: '' },
            { label: 'Risk Per Trade (%)', key: 'riskPerTrade', min: 0.5, max: 10, step: 0.5, suffix: '%' },
            { label: 'Max Drawdown (%)', key: 'maxDrawdown', min: 5, max: 30, step: 1, suffix: '%' },
            { label: 'Leverage (Perps)', key: 'leverage', min: 1, max: 10, step: 1, suffix: 'x' },
            { label: 'Stop Loss (%)', key: 'stopLossPercent', min: 1, max: 10, step: 0.5, suffix: '%' },
            { label: 'Take Profit (%)', key: 'takeProfitPercent', min: 2, max: 20, step: 0.5, suffix: '%' },
          ].map(({ label, key, min, max, step, suffix }) => (
            <div key={key}>
              <label className="label block mb-1.5">{label}</label>
              <div className="relative">
                <input
                  type="number"
                  min={min} max={max} step={step}
                  value={localConfig[key as keyof typeof localConfig] as number}
                  onChange={e => setLocalConfig(c => ({ ...c, [key]: Number(e.target.value) }))}
                  className="input pr-8"
                />
                {suffix && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">{suffix}</span>}
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="enableSpot"
              checked={localConfig.enableSpot}
              onChange={e => setLocalConfig(c => ({ ...c, enableSpot: e.target.checked }))}
              className="w-4 h-4 accent-accent"
            />
            <label htmlFor="enableSpot" className="text-sm text-text-primary cursor-pointer">Enable Spot Trading</label>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="enablePerps"
              checked={localConfig.enablePerps}
              onChange={e => setLocalConfig(c => ({ ...c, enablePerps: e.target.checked }))}
              className="w-4 h-4 accent-accent"
            />
            <label htmlFor="enablePerps" className="text-sm text-text-primary cursor-pointer">Enable Perp Trading</label>
          </div>
        </div>

        <button onClick={handleSaveConfig} className="btn-primary w-full mt-2">
          <Save size={14} />
          Save Configuration
        </button>
      </motion.div>

      {/* API Keys */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="section-header"><Key size={12} />API Keys</div>
          <button onClick={() => setShowKeys(!showKeys)} className="btn-ghost text-xs h-7 px-2">
            {showKeys ? <EyeOff size={12} /> : <Eye size={12} />}
            {showKeys ? 'Hide' : 'Reveal'}
          </button>
        </div>

        <div className="space-y-3">
          {[
            { label: 'Bitget API Key', key: 'bitgetApiKey', placeholder: 'bg_...' },
            { label: 'Bitget Secret Key', key: 'bitgetSecretKey', placeholder: 'Your secret key' },
            { label: 'Bitget Passphrase', key: 'bitgetPassphrase', placeholder: 'Your passphrase' },
            { label: 'Anthropic API Key', key: 'anthropicApiKey', placeholder: 'sk-ant-...' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="label block mb-1.5">{label}</label>
              <input
                type={showKeys ? 'text' : 'password'}
                value={localKeys[key as keyof typeof localKeys]}
                onChange={e => setLocalKeys(k => ({ ...k, [key]: e.target.value }))}
                placeholder={placeholder}
                className="input font-mono text-xs"
              />
            </div>
          ))}
        </div>

        <div className="p-3 rounded-lg bg-accent/5 border border-accent/20 text-xs text-text-secondary">
          Keys are stored locally in your browser. Enable Read + Trade permissions on Bitget API for full functionality.
        </div>

        <button onClick={handleSaveKeys} className="btn-primary w-full">
          <Save size={14} />
          Save API Keys
        </button>
      </motion.div>
    </div>
  )
}

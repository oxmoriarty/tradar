import { useState, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { useTradingStore } from '@/stores/tradingStore'
import { useAppStore } from '@/stores/appStore'
import TradarLogo from '@/components/ui/TradarLogo'

const BACKEND = 'http://localhost:4000'

export default function Login() {
  const navigate = useNavigate()
  const { setAuth, setError, error } = useAuthStore()
  const { setPortfolio, setPositions } = useTradingStore()
  const { setOnboarded } = useAppStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await fetch(`${BACKEND}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Login failed'); return }

      setAuth(data.user, data.token)

      // Load account state
      const meRes = await fetch(`${BACKEND}/api/auth/me`, {
        headers: { Authorization: `Bearer ${data.token}` },
      })
      if (meRes.ok) {
        const me = await meRes.json()
        if (me.portfolio) {
          setPortfolio({
            totalValue: me.portfolio.totalValue,
            availableBalance: me.portfolio.availableBalance,
            unrealizedPnl: 0,
            realizedPnl: me.portfolio.realizedPnl,
            totalPnlPercent: ((me.portfolio.totalValue - 10000) / 10000) * 100,
            openPositions: (me.positions ?? []).filter((p: any) => p.status === 'open').length,
            winRate: me.portfolio.totalTrades > 0 ? (me.portfolio.winningTrades / me.portfolio.totalTrades) * 100 : 0,
            sharpeRatio: 0, maxDrawdown: 0,
            totalTrades: me.portfolio.totalTrades,
          })
        }
        if (me.positions) setPositions(me.positions)
      }

      setOnboarded(true)
      navigate('/dashboard')
    } catch {
      setError('Cannot connect to server. Make sure the backend is running on port 4000.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative' }}>
      <div className="noise-overlay" />
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,110,255,0.07) 0%, transparent 70%)' }} />
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        style={{ width: '100%', maxWidth: 400, position: 'relative', zIndex: 1 }}>

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
          <TradarLogo size={56} />
        </div>

        <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 16, padding: 32 }}>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text-primary)', letterSpacing: '-0.02em', marginBottom: 6 }}>Welcome back</h1>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>Sign in to your Tradar account</p>
          </div>

          {error && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderRadius: 8, background: 'rgba(240,71,106,0.07)', border: '1px solid rgba(240,71,106,0.2)', marginBottom: 16 }}>
              <AlertCircle size={14} color="#F0476A" style={{ flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: '#F0476A' }}>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required className="input" style={{ fontSize: 13 }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" required className="input" style={{ fontSize: 13, paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPass(v => !v)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex' }}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', fontSize: 14, padding: '10px', marginTop: 4 }}>
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'var(--color-text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#7C6EFF', fontWeight: 600, textDecoration: 'none' }}>Create one</Link>
        </p>
      </motion.div>
    </div>
  )
}

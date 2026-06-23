import { type ClassValue, clsx as clsxBase } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsxBase(inputs)
}

export function nanoid(): string {
  return Math.random().toString(36).substring(2, 11)
}

export function formatPrice(price: number, decimals?: number): string {
  if (price >= 1000) return price.toLocaleString('en', { minimumFractionDigits: decimals ?? 2, maximumFractionDigits: decimals ?? 2 })
  if (price >= 1) return price.toFixed(decimals ?? 4)
  return price.toFixed(decimals ?? 6)
}

export function formatPnl(pnl: number): string {
  const abs = Math.abs(pnl)
  const sign = pnl >= 0 ? '+' : '-'
  return `${sign}$${abs.toFixed(2)}`
}

export function formatPercent(pct: number, decimals = 2): string {
  const sign = pct >= 0 ? '+' : ''
  return `${sign}${pct.toFixed(decimals)}%`
}

export function formatVolume(vol: number): string {
  if (vol >= 1e9) return `$${(vol / 1e9).toFixed(2)}B`
  if (vol >= 1e6) return `$${(vol / 1e6).toFixed(1)}M`
  if (vol >= 1e3) return `$${(vol / 1e3).toFixed(1)}K`
  return `$${vol.toFixed(2)}`
}

export function timeAgo(date: string): string {
  const now = Date.now()
  const diff = now - new Date(date).getTime()
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return `${Math.floor(diff / 86400000)}d ago`
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max)
}

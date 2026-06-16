import React, { useState } from 'react'
import { AlertTriangle, ArrowDown, ArrowUp, Brain, CheckCircle, ChevronRight, X } from 'lucide-react'
import type { RiskLevel } from '../types'
import { RISK_COLORS, RISK_LABELS, RISK_BG } from '../data/constants'

// ─── RiskBadge ────────────────────────────────────────────────────────────────
interface RiskBadgeProps { level: RiskLevel; size?: 'sm' | 'md' | 'lg' }
export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, size = 'sm' }) => {
  const sz = {
    sm: 'px-2.5 py-0.5 text-xs font-semibold',
    md: 'px-3 py-1 text-xs font-bold',
    lg: 'px-4 py-1.5 text-sm font-bold',
  }[size]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${RISK_BG[level]} ${sz}`}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: RISK_COLORS[level] }} />
      {RISK_LABELS[level]}
    </span>
  )
}

// ─── GaugeChart ───────────────────────────────────────────────────────────────
interface GaugeProps { value: number; max?: number; label?: string; size?: number }
export const GaugeChart: React.FC<GaugeProps> = ({ value, max = 100, label, size = 140 }) => {
  const pct    = Math.min(1, Math.max(0, value / max))
  const level  = value <= 25 ? 'low' : value <= 50 ? 'moderate' : value <= 75 ? 'high' : 'very_high'
  const color  = RISK_COLORS[level as RiskLevel]
  const r      = size / 2 - 10
  const cx     = size / 2
  const cy     = size / 2
  const toRad  = (d: number) => (d * Math.PI) / 180
  const arcPath = (start: number, end: number, radius: number) => {
    const x1 = cx + radius * Math.cos(toRad(start))
    const y1 = cy + radius * Math.sin(toRad(start))
    const x2 = cx + radius * Math.cos(toRad(end))
    const y2 = cy + radius * Math.sin(toRad(end))
    const large = end - start > 180 ? 1 : 0
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`
  }
  const endAngle = -180 + pct * 180

  return (
    <svg width={size} height={size * 0.62} viewBox={`0 0 ${size} ${size * 0.62}`}>
      <path d={arcPath(-180, 0, r)} stroke="#1e293b" strokeWidth={12} fill="none" strokeLinecap="round" />
      {pct > 0 && (
        <path d={arcPath(-180, endAngle, r)} stroke={color} strokeWidth={12} fill="none" strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 8px ${color}80)` }} />
      )}
      <text x={cx} y={cy * 0.88} textAnchor="middle" fill={color} fontSize={size * 0.20} fontWeight="900">
        {value}
      </text>
      {label && (
        <text x={cx} y={cy * 1.05} textAnchor="middle" fill="#64748b" fontSize={size * 0.09}>
          {label}
        </text>
      )}
    </svg>
  )
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
interface StatCardProps {
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>
  label: string; value: string | number; unit?: string
  trend?: number; color?: string; sub?: string; onClick?: () => void
}
export const StatCard: React.FC<StatCardProps> = ({ icon: Icon, label, value, unit, trend, color = '#3b82f6', sub, onClick }) => (
  <div onClick={onClick}
    className={`relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.03] p-4 transition-all duration-300 group ${onClick ? 'cursor-pointer hover:bg-white/[0.07]' : 'hover:bg-white/[0.05]'}`}>
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      style={{ background: `radial-gradient(circle at 50% 0%, ${color}10, transparent 70%)` }} />
    <div className="flex items-start justify-between mb-3">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
        style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
        <Icon size={16} style={{ color }} />
      </div>
      {trend !== undefined && (
        <span className={`flex items-center gap-0.5 text-xs font-medium ${trend > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
          {trend > 0 ? <ArrowUp size={10} /> : <ArrowDown size={10} />}
          {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div className="text-2xl font-bold text-white mb-0.5">
      {value}
      {unit && <span className="text-sm font-normal text-slate-400 ml-1">{unit}</span>}
    </div>
    <div className="text-xs text-slate-500">{label}</div>
    {sub && <div className="text-xs text-slate-600 mt-0.5">{sub}</div>}
  </div>
)

// ─── LoadingSpinner ───────────────────────────────────────────────────────────
interface LoadingProps { text?: string; fullPage?: boolean }
export const LoadingSpinner: React.FC<LoadingProps> = ({ text = 'Loading...', fullPage }) => (
  <div className={`flex flex-col items-center justify-center gap-4 ${fullPage ? 'h-screen' : 'py-20'}`}>
    <div className="relative w-14 h-14">
      <div className="absolute inset-0 rounded-full border-2 border-blue-500/10" />
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500 animate-spin" />
      <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-cyan-500 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
    </div>
    <span className="text-slate-400 text-sm">{text}</span>
  </div>
)

// ─── EmptyState ───────────────────────────────────────────────────────────────
interface EmptyProps { icon?: React.ComponentType<{ size?: number; className?: string }>; title: string; desc?: string; action?: React.ReactNode }
export const EmptyState: React.FC<EmptyProps> = ({ icon: Icon, title, desc, action }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center">
    {Icon && <Icon size={48} className="text-slate-700 mb-4" />}
    <h3 className="text-lg font-semibold text-slate-400 mb-2">{title}</h3>
    {desc && <p className="text-slate-600 text-sm max-w-xs">{desc}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
)

// ─── AlertBanner ─────────────────────────────────────────────────────────────
interface AlertBannerProps { type: 'info' | 'warning' | 'danger'; title: string; message: string; onDismiss?: () => void }
export const AlertBanner: React.FC<AlertBannerProps> = ({ type, title, message, onDismiss }) => {
  const styles = {
    info:    { color: '#3b82f6', bg: '#3b82f610', border: '#3b82f625', Icon: CheckCircle },
    warning: { color: '#eab308', bg: '#eab30810', border: '#eab30825', Icon: AlertTriangle },
    danger:  { color: '#ef4444', bg: '#ef444410', border: '#ef444425', Icon: AlertTriangle },
  }[type]
  const { Icon } = styles
  return (
    <div className="flex items-start gap-3 rounded-xl border p-4" style={{ background: styles.bg, borderColor: styles.border }}>
      <Icon size={16} style={{ color: styles.color }} className="mt-0.5 shrink-0" />
      <div className="flex-1">
        <div className="font-semibold text-sm" style={{ color: styles.color }}>{title}</div>
        <div className="text-xs text-slate-400 mt-0.5">{message}</div>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="text-slate-500 hover:text-white transition-colors">
          <X size={14} />
        </button>
      )}
    </div>
  )
}

// ─── SectionHeader ────────────────────────────────────────────────────────────
interface SectionHeaderProps { title: string; subtitle?: string; action?: React.ReactNode }
export const SectionHeader: React.FC<SectionHeaderProps> = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between">
    <div>
      <h2 className="text-xl font-bold text-white">{title}</h2>
      {subtitle && <p className="text-slate-500 text-sm mt-0.5">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
)

// ─── ChartCard ────────────────────────────────────────────────────────────────
interface ChartCardProps { title: string; subtitle?: string; insight?: string; children: React.ReactNode; action?: React.ReactNode }
export const ChartCard: React.FC<ChartCardProps> = ({ title, subtitle, insight, children, action }) => (
  <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
    <div className="flex items-start justify-between mb-4">
      <div>
        <h3 className="font-semibold text-white text-sm">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
    {insight && (
      <div className="mt-3 flex items-start gap-2 bg-blue-500/5 border border-blue-500/10 rounded-xl p-3">
        <Brain size={12} className="text-blue-400 mt-0.5 shrink-0" />
        <p className="text-xs text-slate-400 leading-relaxed">{insight}</p>
      </div>
    )}
  </div>
)

// ─── ProgressBar ─────────────────────────────────────────────────────────────
interface ProgressProps { value: number; max?: number; color?: string; label?: string; showValue?: boolean }
export const ProgressBar: React.FC<ProgressProps> = ({ value, max = 100, color = '#3b82f6', label, showValue }) => (
  <div>
    {(label || showValue) && (
      <div className="flex justify-between text-xs mb-1">
        {label && <span className="text-slate-500">{label}</span>}
        {showValue && <span className="text-slate-300 font-medium">{Math.round(value)}{max !== 100 ? `/${max}` : '%'}</span>}
      </div>
    )}
    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
      <div className="h-full rounded-full transition-all duration-700"
        style={{ width: `${(value / max) * 100}%`, background: color, boxShadow: `0 0 6px ${color}60` }} />
    </div>
  </div>
)

// ─── Spinner Button ───────────────────────────────────────────────────────────
interface SpinBtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { loading?: boolean; children: React.ReactNode }
export const SpinnerButton: React.FC<SpinBtnProps> = ({ loading, children, ...rest }) => (
  <button {...rest} disabled={loading || rest.disabled} className={`btn-primary ${rest.className ?? ''}`}>
    {loading ? (
      <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
    ) : children}
  </button>
)

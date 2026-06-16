import React, { useMemo } from 'react'
import {
  CloudRain, Thermometer, Wind, Droplets, AlertTriangle,
  Radio, Bell, MapPin, XCircle, CheckCircle, TrendingUp,
  Activity, Layers, Zap, Navigation, Eye
} from 'lucide-react'
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import type { City, CityData, GridCell, Alert } from '../types'
import { RISK_COLORS, RISK_LABELS } from '../data/constants'
import { generateRainfallTrend } from '../data/generators'
import { StatCard, RiskBadge, GaugeChart, EmptyState, ProgressBar, AlertBanner } from '../components/ui'
import { MapPin as MapPinIcon } from 'lucide-react'

interface DashboardProps {
  city: City | null
  data: CityData | null
  gridCells: GridCell[]
  alerts: Alert[]
  onNavigate: (page: string) => void
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0d1526] border border-white/10 rounded-xl p-3 text-xs shadow-2xl">
      <div className="text-slate-400 mb-2">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="text-white font-bold">{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export const DashboardPage: React.FC<DashboardProps> = ({ city, data, gridCells, alerts, onNavigate }) => {
  const rainfallData = useMemo(() => generateRainfallTrend(12, data?.rainfall ?? 30), [city?.name])
  const activeAlerts = alerts.filter(a => a.active)

  if (!city || !data) {
    return (
      <EmptyState
        icon={MapPinIcon}
        title="No city selected"
        desc="Search for any Indian city in the search bar above to begin real-time flood risk analysis."
      />
    )
  }

  const riskColor = RISK_COLORS[data.riskLevel]

  return (
    <div className="space-y-6 pb-4">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
            <MapPin size={11} />
            <span>{city.state}, India</span>
            <span className="text-slate-600">·</span>
            <Radio size={9} className="text-green-400 animate-pulse" />
            <span className="text-green-400">Live</span>
            <span className="text-slate-600">·</span>
            <span>Updated {new Date(data.lastUpdated!).toLocaleTimeString()}</span>
          </div>
          <h2 className="text-3xl font-black text-white">{city.name}</h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="text-right">
          <RiskBadge level={data.riskLevel} size="lg" />
          <p className="text-slate-600 text-xs mt-1.5">{data.lat ? `${data.lat}°N, ${data.lon}°E` : `${city.lat.toFixed(3)}°N, ${city.lon.toFixed(3)}°E`}</p>
        </div>
      </div>

      {/* Active alerts */}
      {activeAlerts.slice(0, 2).map(alert => (
        <AlertBanner key={alert.id} type={alert.type} title={alert.title} message={alert.message} />
      ))}

      {/* Risk score hero card */}
      <div className="relative overflow-hidden rounded-2xl border p-6 transition-all"
        style={{ borderColor: `${riskColor}25`, background: `linear-gradient(135deg, ${riskColor}08, rgba(9,15,31,0.95))` }}>
        <div className="absolute inset-0 opacity-40" style={{
          backgroundImage: `radial-gradient(circle at 85% 50%, ${riskColor}15, transparent 65%)`,
        }} />
        <div className="relative flex flex-col md:flex-row items-center gap-8">
          <div className="shrink-0">
            <GaugeChart value={data.riskScore} label="Risk Score" size={180} />
          </div>
          <div className="flex-1 space-y-4">
            <div>
              <div className="text-5xl font-black" style={{ color: riskColor }}>
                {data.riskScore}
                <span className="text-2xl text-slate-500 font-light">/100</span>
              </div>
              <div className="text-xl font-semibold text-white mt-1">
                Flood Risk: {RISK_LABELS[data.riskLevel]}
              </div>
              <p className="text-slate-400 text-sm mt-1">
                {data.riskLevel === 'very_high' && 'Emergency protocols should be activated immediately.'}
                {data.riskLevel === 'high'      && 'Authorities should inspect drainage and issue alerts.'}
                {data.riskLevel === 'moderate'  && 'Monitor conditions and avoid waterlogging-prone areas.'}
                {data.riskLevel === 'low'       && 'Normal conditions. Standard monitoring is sufficient.'}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <ProgressBar label="Drainage Risk"  value={data.drainageRisk}  color="#f97316" showValue />
              <ProgressBar label="Built-up Risk"  value={data.builtupRisk}   color="#8b5cf6" showValue />
              <ProgressBar label="Elevation Risk" value={data.elevationRisk} color="#06b6d4" showValue />
            </div>

            <div className="flex flex-wrap gap-2">
              <button onClick={() => onNavigate('map')} className="btn-secondary">
                <Eye size={13} /> View Map
              </button>
              <button onClick={() => onNavigate('ai')} className="btn-secondary">
                <Zap size={13} /> AI Explanation
              </button>
              <button onClick={() => onNavigate('report')} className="btn-secondary">
                <Navigation size={13} /> Generate Report
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={CloudRain}     label="Current Rainfall"    value={data.rainfall}         unit="mm/h" trend={12}  color="#3b82f6" onClick={() => onNavigate('analytics')} />
        <StatCard icon={Thermometer}   label="Temperature"         value={data.temperature}      unit="°C"               color="#f59e0b" />
        <StatCard icon={Wind}          label="Wind Speed"          value={data.windSpeed}         unit="km/h"             color="#06b6d4" />
        <StatCard icon={Droplets}      label="Humidity"            value={data.humidity}          unit="%"                color="#8b5cf6" />
        <StatCard icon={AlertTriangle} label="High Risk Zones"     value={data.highRiskZones}     unit="zones" trend={8}  color="#f97316" onClick={() => onNavigate('map')} />
        <StatCard icon={XCircle}       label="Very High Risk"      value={data.veryHighRiskZones} unit="zones"            color="#ef4444" onClick={() => onNavigate('map')} />
        <StatCard icon={Bell}          label="Active Alerts"       value={activeAlerts.length}    unit=""                 color="#eab308" onClick={() => onNavigate('sensors')} />
        <StatCard icon={Radio}         label="Active Sensors"      value={data.sensors}           unit="units"            color="#22c55e" onClick={() => onNavigate('sensors')} />
      </div>

      {/* RS Indices */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { key: 'ndvi', label: 'NDVI', name: 'Vegetation Index',     value: data.ndvi, color: '#22c55e',
            note: data.ndvi < 0.3 ? '⚠ Low vegetation increases runoff' : '✓ Adequate vegetation cover' },
          { key: 'ndbi', label: 'NDBI', name: 'Built-up Index',       value: data.ndbi, color: '#f97316',
            note: data.ndbi > 0.5 ? '⚠ Dense urban surface' : '✓ Moderate built-up density' },
          { key: 'ndwi', label: 'NDWI', name: 'Water Body Index',     value: data.ndwi, color: '#3b82f6',
            note: data.ndwi > 0.3 ? '⚠ Elevated water presence' : '✓ Normal water content' },
        ].map(({ label, name, value, color, note }) => (
          <div key={label} className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="font-bold text-white text-sm">{label}</div>
                <div className="text-xs text-slate-500">{name}</div>
              </div>
              <div className="text-2xl font-black" style={{ color }}>{value.toFixed(2)}</div>
            </div>
            <ProgressBar value={value * 100} color={color} />
            <div className="text-xs mt-2" style={{ color: value > 0.4 ? '#f97316' : '#64748b' }}>{note}</div>
          </div>
        ))}
      </div>

      {/* Mini charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Rainfall trend */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white text-sm">Rainfall (Last 12h)</h3>
              <p className="text-xs text-slate-500">Hourly intensity — mm/h</p>
            </div>
            <button onClick={() => onNavigate('analytics')} className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
              Full Analytics →
            </button>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={rainfallData.slice(-13)}>
              <defs>
                <linearGradient id="rfGradD" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} width={28} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="rainfall" stroke="#3b82f6" fill="url(#rfGradD)" strokeWidth={2} name="Rainfall" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Risk trend */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-white text-sm">Risk Score (Last 12h)</h3>
              <p className="text-xs text-slate-500">Flood risk timeline</p>
            </div>
            <button onClick={() => onNavigate('forecast')} className="text-xs text-purple-400 hover:text-purple-300 transition-colors">
              Forecast →
            </button>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <AreaChart data={rainfallData.slice(-13)}>
              <defs>
                <linearGradient id="rsGradD" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={riskColor} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={riskColor} stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} width={28} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="risk" stroke={riskColor} fill={`url(#rsGradD)`} strokeWidth={2} name="Risk Score" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Zone summary */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-white text-sm">Zone Risk Summary</h3>
          <button onClick={() => onNavigate('map')} className="text-xs text-blue-400 hover:text-blue-300">Open Map →</button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {(['low','moderate','high','very_high'] as const).map(level => {
            const count = gridCells.filter(c => c.level === level).length
            const pct   = gridCells.length ? Math.round(count / gridCells.length * 100) : 0
            return (
              <div key={level} className="rounded-xl border border-white/5 p-3"
                style={{ background: `${RISK_COLORS[level]}08`, borderColor: `${RISK_COLORS[level]}20` }}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: RISK_COLORS[level] }} />
                  <span className="text-xs text-slate-400">{RISK_LABELS[level]}</span>
                </div>
                <div className="text-2xl font-black text-white">{count}</div>
                <div className="text-xs text-slate-600">{pct}% of zones</div>
                <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: RISK_COLORS[level] }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

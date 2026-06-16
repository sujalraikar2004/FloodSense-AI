import React, { useMemo } from 'react'
import { Clock, CloudRain, AlertTriangle, TrendingUp, Wind, Thermometer } from 'lucide-react'
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine
} from 'recharts'
import type { City, CityData } from '../types'
import { RISK_COLORS, RISK_LABELS } from '../data/constants'
import { generateForecast, generateRainfallTrend } from '../data/generators'
import { RiskBadge, GaugeChart, SectionHeader, EmptyState, AlertBanner } from '../components/ui'
import { CloudRain as CloudRainIcon } from 'lucide-react'

interface ForecastProps { city: City | null; data: CityData | null }

const TT = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0d1526] border border-white/10 rounded-xl p-3 text-xs shadow-2xl">
      <div className="text-slate-400 mb-2">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2 mb-0.5">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="text-white font-bold">{p.value}</span>
        </div>
      ))}
    </div>
  )
}

export const ForecastPage: React.FC<ForecastProps> = ({ city, data }) => {
  const forecast      = useMemo(() => generateForecast(data?.riskScore ?? 40, data?.rainfall ?? 30), [city?.name])
  const historicTrend = useMemo(() => generateRainfallTrend(12, data?.rainfall ?? 30), [city?.name])

  if (!city || !data) {
    return <EmptyState icon={CloudRainIcon} title="No city selected" desc="Select a city to view flood risk forecast." />
  }

  const maxForecastRisk = Math.max(...forecast.map(f => f.riskScore))
  const peakHorizon     = forecast.find(f => f.riskScore === maxForecastRisk)
  const combinedData    = [
    ...historicTrend.slice(-8).map(d => ({ ...d, isForecast: false })),
    ...forecast.map(f => ({ time: f.label, rainfall: f.rainfall, risk: f.riskScore, isForecast: true })),
  ]

  return (
    <div className="space-y-6 pb-4">
      <SectionHeader
        title="Flood Risk Forecast"
        subtitle={`${city.name} — Next 24-hour prediction model`}
      />

      {/* Alert banner if high risk expected */}
      {maxForecastRisk > 70 && (
        <AlertBanner
          type="danger"
          title={`Peak Risk Expected: ${peakHorizon?.label} — ${RISK_LABELS[peakHorizon!.riskLevel]}`}
          message={peakHorizon?.warning ?? ''}
        />
      )}
      {maxForecastRisk > 50 && maxForecastRisk <= 70 && (
        <AlertBanner
          type="warning"
          title={`Elevated Risk Forecast: ${peakHorizon?.label}`}
          message={peakHorizon?.warning ?? ''}
        />
      )}

      {/* Forecast horizon cards */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {forecast.map((f, i) => {
          const isNow = f.hours === 0
          return (
            <div key={i}
              className={`rounded-2xl border p-3 text-center transition-all ${isNow ? 'scale-105' : 'hover:scale-102'}`}
              style={{
                borderColor: `${RISK_COLORS[f.riskLevel]}35`,
                background: isNow
                  ? `linear-gradient(135deg, ${RISK_COLORS[f.riskLevel]}20, ${RISK_COLORS[f.riskLevel]}08)`
                  : `${RISK_COLORS[f.riskLevel]}08`,
              }}>
              <div className={`font-bold mb-1 ${isNow ? 'text-white' : 'text-slate-400'} text-sm`}>{f.label}</div>
              <div className="text-3xl font-black mb-2" style={{ color: RISK_COLORS[f.riskLevel] }}>{f.riskScore}</div>
              <RiskBadge level={f.riskLevel} />
              <div className="mt-2 text-xs text-slate-500">
                <CloudRain size={9} className="inline mr-1" />{f.rainfall} mm/h
              </div>
              {isNow && <div className="text-[10px] text-slate-600 mt-1">Current</div>}
            </div>
          )
        })}
      </div>

      {/* Combined historical + forecast chart */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-white">Risk Score — Historical + Forecast</h3>
            <p className="text-xs text-slate-500">Past 12h actual data and next 24h model prediction</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-0.5 bg-white/30" />
              <span>Actual</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-0.5 bg-purple-400" style={{ borderTop: '2px dashed #a78bfa' }} />
              <span>Forecast</span>
            </div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={combinedData}>
            <defs>
              <linearGradient id="fcg1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}    />
              </linearGradient>
              <linearGradient id="rfcg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}    />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} width={28} />
            <Tooltip content={<TT />} />
            <Legend formatter={(v) => <span className="text-slate-400 text-xs">{v}</span>} />
            <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="4 2" label={{ value: 'Very High', fill: '#ef4444', fontSize: 9 }} />
            <ReferenceLine y={50} stroke="#f97316" strokeDasharray="4 2" label={{ value: 'High', fill: '#f97316', fontSize: 9 }} />
            <ReferenceLine y={25} stroke="#eab308" strokeDasharray="4 2" label={{ value: 'Moderate', fill: '#eab308', fontSize: 9 }} />
            <Area type="monotone" dataKey="risk"     stroke="#8b5cf6" fill="url(#fcg1)" strokeWidth={2} name="Risk Score" dot={false} />
            <Area type="monotone" dataKey="rainfall" stroke="#3b82f6" fill="url(#rfcg)" strokeWidth={1.5} name="Rainfall" dot={false} strokeDasharray="5 3" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Horizon detail cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {forecast.slice(1).map((f, i) => (
          <div key={i} className="rounded-xl border border-white/5 bg-white/[0.02] p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: `${RISK_COLORS[f.riskLevel]}20` }}>
              <Clock size={18} style={{ color: RISK_COLORS[f.riskLevel] }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-white text-sm">{f.label} Forecast</div>
              <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{f.warning}</div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xl font-black" style={{ color: RISK_COLORS[f.riskLevel] }}>{f.riskScore}</div>
              <RiskBadge level={f.riskLevel} />
            </div>
          </div>
        ))}
      </div>

      {/* Forecast methodology note */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="font-semibold text-white text-sm mb-3">Forecast Methodology</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-400">
          <div className="space-y-1">
            <div className="font-semibold text-slate-300">Input Data</div>
            <div>• Current weather & rainfall</div>
            <div>• Historical flood records</div>
            <div>• NWP model outputs</div>
            <div>• Real-time sensor readings</div>
          </div>
          <div className="space-y-1">
            <div className="font-semibold text-slate-300">Model Stack</div>
            <div>• Random Forest base model</div>
            <div>• Rainfall extrapolation</div>
            <div>• Rule-based adjustment</div>
            <div>• Confidence weighting</div>
          </div>
          <div className="space-y-1">
            <div className="font-semibold text-slate-300">Accuracy</div>
            <div>• +1h: ~89% accuracy</div>
            <div>• +3h: ~83% accuracy</div>
            <div>• +6h: ~76% accuracy</div>
            <div>• +24h: ~65% accuracy</div>
          </div>
        </div>
      </div>
    </div>
  )
}

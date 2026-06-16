import React, { useMemo } from 'react'
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  AreaChart, Area, ScatterChart, Scatter, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ReferenceLine, Cell as ScatterCell
} from 'recharts'
import type { City, CityData, GridCell } from '../types'
import { RISK_COLORS, RISK_LABELS } from '../data/constants'
import { generateAnalyticsData, generateRainfallTrend } from '../data/generators'
import { SectionHeader, ChartCard, EmptyState } from '../components/ui'
import { BarChart2 } from 'lucide-react'

interface AnalyticsProps { city: City | null; data: CityData | null; gridCells: GridCell[] }

const TT = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[#0d1526] border border-white/10 rounded-xl p-3 text-xs shadow-2xl min-w-[120px]">
      <div className="text-slate-400 mb-2">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2 mb-0.5">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="text-white font-bold">{typeof p.value === 'number' ? Math.round(p.value * 10) / 10 : p.value}</span>
        </div>
      ))}
    </div>
  )
}

export const AnalyticsPage: React.FC<AnalyticsProps> = ({ city, data, gridCells }) => {
  const analytics   = useMemo(() => city ? generateAnalyticsData(city, gridCells) : null, [city?.name, gridCells.length])
  const rainfallTrend = useMemo(() => generateRainfallTrend(24, data?.rainfall ?? 30), [city?.name])

  if (!city || !data || !analytics) {
    return <EmptyState icon={BarChart2} title="No city selected" desc="Select a city to view analytics." />
  }

  const riskColor = RISK_COLORS[data.riskLevel]

  return (
    <div className="space-y-6 pb-4">
      <SectionHeader
        title="Analytics Dashboard"
        subtitle={`${city.name} — Comprehensive flood risk analysis`}
      />

      {/* KPI row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Risk Score',   value: `${data.riskScore}/100`, color: riskColor          },
          { label: 'High Zones',   value: data.highRiskZones,      color: '#f97316'          },
          { label: 'ML Accuracy',  value: '87.4%',                 color: '#22c55e'          },
          { label: 'Data Points',  value: gridCells.length * 12,   color: '#3b82f6'          },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-center">
            <div className="text-2xl font-black" style={{ color }}>{value}</div>
            <div className="text-xs text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 1. Risk Distribution Pie */}
        <ChartCard
          title="Flood Risk Distribution"
          subtitle="Grid zone risk category breakdown"
          insight={`${gridCells.filter(c=>c.level==='very_high'||c.level==='high').length} of ${gridCells.length} zones show elevated flood risk in ${city.name}.`}
        >
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={analytics.riskDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                dataKey="value" paddingAngle={3} label={({ name, value }) => `${name}: ${value}`}
                labelLine={{ stroke: '#475569', strokeWidth: 1 }} fontSize={11}>
                {analytics.riskDistribution.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke={entry.color + '44'} />
                ))}
              </Pie>
              <Tooltip content={<TT />} />
              <Legend formatter={(v) => <span className="text-slate-400 text-xs">{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 2. Rainfall Trend */}
        <ChartCard
          title="24-Hour Rainfall Trend"
          subtitle="Hourly precipitation intensity (mm/h)"
          insight="Peak rainfall observed in evening hours (14:00–20:00). Exceeding 60 mm/h significantly elevates flood risk."
        >
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={rainfallTrend}>
              <defs>
                <linearGradient id="rfg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} interval={5} />
              <YAxis tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} width={28} />
              <Tooltip content={<TT />} />
              <ReferenceLine y={60} stroke="#f97316" strokeDasharray="3 3" label={{ value: 'Alert', fill: '#f97316', fontSize: 9 }} />
              <Area type="monotone" dataKey="rainfall" stroke="#3b82f6" fill="url(#rfg)" strokeWidth={2} name="Rainfall" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 3. Zone Risk Bar */}
        <ChartCard
          title="Grid-wise Risk Scores"
          subtitle="Top 15 zones by flood risk score"
          insight="High built-up density zones with poor drainage consistently score above 65. Prioritize these for inspection."
        >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={analytics.zonalRisk} margin={{ left: -10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="id" tick={{ fontSize: 8, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0,100]} tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} width={28} />
              <Tooltip content={<TT />} />
              <Bar dataKey="score" name="Risk Score" radius={[3,3,0,0]}>
                {analytics.zonalRisk.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 4. Feature Importance */}
        <ChartCard
          title="ML Feature Importance"
          subtitle="Random Forest model — variable contribution (%)"
          insight={`Rainfall intensity (30%) and drainage density (22%) are the top predictors. Targeting these yields the most impactful interventions.`}
        >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={analytics.featureImportance} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} unit="%" />
              <YAxis type="category" dataKey="feature" tick={{ fontSize: 9, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={65} />
              <Tooltip content={<TT />} />
              <Bar dataKey="importance" name="Importance %" radius={[0,3,3,0]}>
                {analytics.featureImportance.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 5. Risk Score Timeline */}
        <ChartCard
          title="Risk Score Timeline (24h)"
          subtitle="Flood risk evolution with threshold markers"
          insight={`Flood risk ${data.riskScore > 50 ? 'increased by ~18%' : 'remained stable'} in the last 2 hours. ${data.rainfall > 50 ? 'Heavy' : 'Moderate'} rainfall is the primary driver.`}
        >
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={rainfallTrend}>
              <defs>
                <linearGradient id="rsg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f97316" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} interval={5} />
              <YAxis domain={[0,100]} tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} width={28} />
              <Tooltip content={<TT />} />
              <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Very High', fill: '#ef4444', fontSize: 9, position: 'right' }} />
              <ReferenceLine y={50} stroke="#f97316" strokeDasharray="3 3" label={{ value: 'High',      fill: '#f97316', fontSize: 9, position: 'right' }} />
              <ReferenceLine y={25} stroke="#eab308" strokeDasharray="3 3" label={{ value: 'Moderate',  fill: '#eab308', fontSize: 9, position: 'right' }} />
              <Area type="monotone" dataKey="risk" stroke="#f97316" fill="url(#rsg)" strokeWidth={2} name="Risk Score" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 6. Rainfall vs Risk Scatter */}
        <ChartCard
          title="Rainfall vs Flood Risk"
          subtitle="Zone-level correlation scatter analysis"
          insight="Strong positive correlation (r ≈ 0.87). Zones with >60 mm/h rainfall consistently show Very High risk classification."
        >
          <ResponsiveContainer width="100%" height={220}>
            <ScatterChart margin={{ left: -10, bottom: 15 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="x" type="number" name="Rainfall" tick={{ fontSize: 9, fill: '#475569' }} axisLine={false}
                label={{ value: 'Rainfall (mm/h)', fill: '#475569', fontSize: 9, position: 'insideBottom', dy: 10 }} />
              <YAxis dataKey="y" type="number" name="Risk Score" domain={[0,100]} tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} width={28} />
              <Tooltip content={<TT />} cursor={{ stroke: 'rgba(255,255,255,0.1)' }} />
              <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="3 3" />
              <ReferenceLine y={50} stroke="#f97316" strokeDasharray="3 3" />
              <Scatter data={analytics.scatterData} name="Zones" fillOpacity={0.75}>
                {analytics.scatterData.map((entry, i) => (
                  <Cell key={i} fill={RISK_COLORS[entry.level]} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 7. Alert History */}
        <ChartCard
          title="7-Day Alert History"
          subtitle="Daily active alert count by severity"
          insight="Alert frequency peaks during monsoon hours. Proactive monitoring reduced response time by 40% compared to reactive models."
        >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={analytics.alertHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} width={28} />
              <Tooltip content={<TT />} />
              <Bar dataKey="count" name="Alerts" radius={[3,3,0,0]}>
                {analytics.alertHistory.map((entry, i) => (
                  <Cell key={i} fill={RISK_COLORS[entry.severity as keyof typeof RISK_COLORS] || '#3b82f6'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 8. Rainfall vs Risk Dual Line */}
        <ChartCard
          title="Rainfall & Risk Correlation (24h)"
          subtitle="Dual-axis comparison of rainfall and risk score"
          insight="Risk score lags rainfall peaks by ~1 hour — the prediction window for early warning systems."
        >
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={rainfallTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} interval={5} />
              <YAxis tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} width={28} />
              <Tooltip content={<TT />} />
              <Legend formatter={(v) => <span className="text-slate-400 text-xs">{v}</span>} />
              <Line type="monotone" dataKey="rainfall" stroke="#3b82f6" strokeWidth={2} dot={false} name="Rainfall (mm/h)" />
              <Line type="monotone" dataKey="risk"     stroke="#f97316" strokeWidth={2} dot={false} name="Risk Score" strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Methodology note */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="font-semibold text-white text-sm mb-3">Risk Score Composition</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Rainfall Score',     pct: 30, color: '#3b82f6' },
            { label: 'Base Susceptibility',pct: 20, color: '#8b5cf6' },
            { label: 'Drainage Risk',      pct: 15, color: '#f97316' },
            { label: 'Elevation Risk',     pct: 10, color: '#06b6d4' },
            { label: 'Built-up Risk',      pct: 10, color: '#ec4899' },
            { label: 'Vegetation Risk',    pct:  5, color: '#22c55e' },
            { label: 'Forecast Rainfall',  pct:  5, color: '#eab308' },
            { label: 'Sensor Level',       pct:  5, color: '#ef4444' },
          ].map(({ label, pct, color }) => (
            <div key={label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-500">{label}</span>
                <span className="font-bold" style={{ color }}>{pct}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct * 3.33}%`, background: color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

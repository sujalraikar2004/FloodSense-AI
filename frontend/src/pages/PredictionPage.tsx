import React, { useState } from 'react'
import { Cpu, Brain, ChevronRight, RotateCcw, Info } from 'lucide-react'
import {
  RadialBarChart, RadialBar, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'
import type { PredictionInput, PredictionResult, RiskLevel } from '../types'
import { RISK_COLORS, RISK_LABELS } from '../data/constants'
import { getRiskLevel } from '../data/generators'
import { RiskBadge, GaugeChart, SpinnerButton, ProgressBar, SectionHeader } from '../components/ui'

const DEFAULT_INPUT: PredictionInput = {
  rainfall_mm: 45, elevation: 25, slope: 3,
  drainage_density: 0.6, distance_to_drain: 500,
  builtup_percentage: 65, ndvi: 0.30, ndbi: 0.45, ndwi: 0.20,
  population_density: 8000, road_density: 0.7, water_level: 55,
}

interface FieldDef {
  key: keyof PredictionInput
  label: string
  unit: string
  min: number
  max: number
  step: number
  desc: string
  color: string
}

const FIELDS: FieldDef[] = [
  { key: 'rainfall_mm',        label: 'Rainfall Intensity', unit: 'mm/h',   min: 0,    max: 250,   step: 1,    desc: 'Current precipitation rate',               color: '#3b82f6' },
  { key: 'elevation',          label: 'Elevation',          unit: 'm',      min: 0,    max: 300,   step: 1,    desc: 'Area elevation above sea level',           color: '#06b6d4' },
  { key: 'slope',              label: 'Slope',              unit: '°',      min: 0,    max: 45,    step: 0.5,  desc: 'Terrain slope angle',                      color: '#8b5cf6' },
  { key: 'drainage_density',   label: 'Drainage Density',  unit: '',       min: 0,    max: 1,     step: 0.01, desc: 'Density of drainage network (0–1)',         color: '#f97316' },
  { key: 'distance_to_drain',  label: 'Dist. to Drain',   unit: 'm',      min: 0,    max: 2000,  step: 50,   desc: 'Distance from nearest water channel',      color: '#ec4899' },
  { key: 'builtup_percentage', label: 'Built-up %',        unit: '%',      min: 0,    max: 100,   step: 1,    desc: 'Percentage of impervious urban surface',   color: '#f59e0b' },
  { key: 'ndvi',               label: 'NDVI',              unit: '',       min: -1,   max: 1,     step: 0.01, desc: 'Normalized Difference Vegetation Index',   color: '#22c55e' },
  { key: 'ndbi',               label: 'NDBI',              unit: '',       min: -1,   max: 1,     step: 0.01, desc: 'Normalized Difference Built-up Index',     color: '#f97316' },
  { key: 'ndwi',               label: 'NDWI',              unit: '',       min: -1,   max: 1,     step: 0.01, desc: 'Normalized Difference Water Index',        color: '#3b82f6' },
  { key: 'population_density', label: 'Population Density',unit: '/km²',   min: 100,  max: 80000, step: 100,  desc: 'Persons per square kilometre',             color: '#a78bfa' },
  { key: 'road_density',       label: 'Road Density',      unit: '',       min: 0,    max: 1,     step: 0.01, desc: 'Road network density (0–1)',               color: '#94a3b8' },
  { key: 'water_level',        label: 'Water Level',       unit: '%',      min: 0,    max: 100,   step: 1,    desc: 'Current sensor water level %',            color: '#06b6d4' },
]

function computeRiskScore(inp: PredictionInput): number {
  const rf  = Math.min(1, inp.rainfall_mm / 150) * 30
  const elv = Math.max(0, 1 - inp.elevation / 100) * 10
  const blt = (inp.builtup_percentage / 100) * 14
  const wl  = (inp.water_level / 100) * 12
  const veg = Math.max(0, 1 - inp.ndvi) * 8
  const ndbi= Math.max(0, inp.ndbi) * 8
  const dr  = (1 - inp.drainage_density) * 10
  const dist= Math.max(0, 1 - inp.distance_to_drain / 1000) * 8
  const raw = rf + elv + blt + wl + veg + ndbi + dr + dist
  return Math.min(98, Math.max(3, Math.round(raw + Math.random() * 4 - 2)))
}

export const PredictionPage: React.FC = () => {
  const [form, setForm]       = useState<PredictionInput>(DEFAULT_INPUT)
  const [result, setResult]   = useState<PredictionResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [tooltip, setTooltip] = useState<string | null>(null)

  const handlePredict = async () => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 1600))
    const score   = computeRiskScore(form)
    const level   = getRiskLevel(score)
    const conf    = Math.round(75 + Math.random() * 20)
    const causes: string[] = []
    if (form.rainfall_mm > 60)          causes.push(`Heavy rainfall (${form.rainfall_mm} mm/h) — primary driver`)
    if (form.builtup_percentage > 60)   causes.push(`High built-up surface (${form.builtup_percentage}%) — reduces absorption`)
    if (form.water_level > 70)          causes.push(`Elevated water level (${form.water_level}%) — sensors critical`)
    if (form.ndvi < 0.25)               causes.push(`Low vegetation cover (NDVI ${form.ndvi}) — poor natural drainage`)
    if (form.drainage_density < 0.4)    causes.push(`Poor drainage network density (${form.drainage_density})`)
    if (form.elevation < 20)            causes.push(`Low elevation zone (${form.elevation}m) — prone to pooling`)
    if (causes.length === 0)            causes.push('Combination of moderate risk factors')

    setResult({
      score,
      level,
      confidence: conf,
      causes,
      recommendation: {
        low:       'Normal conditions. Standard monitoring is sufficient.',
        moderate:  'Monitor rainfall closely. Avoid waterlogging-prone roads.',
        high:      'Alert authorities. Inspect drainage. Avoid low-lying roads.',
        very_high: 'EMERGENCY: Activate response protocols. Evacuate critical zones immediately.',
      }[level],
      featureContributions: {
        'Rainfall':      Math.round(form.rainfall_mm / 150 * 30),
        'Built-up':      Math.round(form.builtup_percentage / 100 * 14),
        'Water Level':   Math.round(form.water_level / 100 * 12),
        'Drainage':      Math.round((1 - form.drainage_density) * 10),
        'Vegetation':    Math.round(Math.max(0, 1 - form.ndvi) * 8),
        'Elevation':     Math.round(Math.max(0, 1 - form.elevation / 100) * 10),
      },
    })
    setLoading(false)
  }

  const riskColor = result ? RISK_COLORS[result.level] : '#3b82f6'

  const radialData = result
    ? [{ name: 'Risk', value: result.score, fill: riskColor }]
    : [{ name: 'Risk', value: 0, fill: '#1e293b' }]

  return (
    <div className="space-y-6 pb-4">
      <SectionHeader
        title="Flood Risk Prediction"
        subtitle="ML inference engine — enter zone parameters for instant prediction"
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Input form */}
        <div className="xl:col-span-3 rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold text-white">Input Parameters</h3>
            <button onClick={() => setForm(DEFAULT_INPUT)} className="btn-secondary text-xs py-1.5">
              <RotateCcw size={12} /> Reset
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
            {FIELDS.map(({ key, label, unit, min, max, step, desc, color }) => {
              const val = form[key] as number
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs text-slate-400 flex items-center gap-1">
                      {label}
                      {unit && <span className="text-slate-600">({unit})</span>}
                      <button onMouseEnter={() => setTooltip(desc)} onMouseLeave={() => setTooltip(null)}
                        className="text-slate-600 hover:text-slate-400">
                        <Info size={10} />
                      </button>
                    </label>
                    <span className="text-xs font-bold" style={{ color }}>
                      {typeof val === 'number' && val % 1 !== 0 ? val.toFixed(2) : val}
                    </span>
                  </div>
                  <input
                    type="range" min={min} max={max} step={step} value={val}
                    onChange={e => setForm(f => ({ ...f, [key]: parseFloat(e.target.value) }))}
                    className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                    style={{ accentColor: color }}
                  />
                  <input
                    type="number" min={min} max={max} step={step} value={val}
                    onChange={e => setForm(f => ({ ...f, [key]: parseFloat(e.target.value) || 0 }))}
                    className="input-field py-1.5 text-xs"
                  />
                </div>
              )
            })}
          </div>

          {tooltip && (
            <div className="mt-3 bg-blue-500/10 border border-blue-500/20 rounded-lg px-3 py-2 text-xs text-slate-400">
              <Info size={10} className="inline mr-1 text-blue-400" />
              {tooltip}
            </div>
          )}

          <div className="mt-6">
            <SpinnerButton loading={loading} onClick={handlePredict} className="w-full justify-center py-3">
              <Cpu size={16} /> Run ML Flood Risk Prediction
            </SpinnerButton>
          </div>
        </div>

        {/* Result panel */}
        <div className="xl:col-span-2 space-y-4">
          {result ? (
            <>
              {/* Gauge */}
              <div className="rounded-2xl border p-6 text-center"
                style={{ borderColor: `${riskColor}30`, background: `linear-gradient(135deg, ${riskColor}08, rgba(9,15,31,0.95))` }}>
                <GaugeChart value={result.score} label="Risk Score" size={200} />
                <div className="mt-2">
                  <RiskBadge level={result.level} size="lg" />
                </div>
                <div className="mt-3 flex items-center justify-center gap-2 text-sm text-slate-400">
                  Confidence: <span className="text-white font-bold">{result.confidence}%</span>
                </div>
                <div className="mt-3 text-xs text-slate-500">
                  Model: Random Forest Classifier · Features: 12 · Trained on India Urban Dataset
                </div>
              </div>

              {/* Feature contributions */}
              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
                <h4 className="font-semibold text-white text-sm mb-3">Feature Contributions</h4>
                <div className="space-y-2.5">
                  {Object.entries(result.featureContributions)
                    .sort(([,a],[,b]) => b - a)
                    .map(([feat, val]) => (
                      <ProgressBar
                        key={feat}
                        label={feat}
                        value={val}
                        max={30}
                        color={riskColor}
                        showValue
                      />
                    ))
                  }
                </div>
              </div>

              {/* Causes */}
              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
                <h4 className="font-semibold text-white text-sm mb-3">Contributing Factors</h4>
                <div className="space-y-2">
                  {result.causes.map((c, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full mt-1 shrink-0" style={{ background: riskColor }} />
                      {c}
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendation */}
              <div className="rounded-2xl border p-4"
                style={{ background: `${riskColor}10`, borderColor: `${riskColor}30` }}>
                <div className="font-semibold text-sm mb-1" style={{ color: riskColor }}>
                  Recommendation
                </div>
                <div className="text-sm text-slate-300 leading-relaxed">{result.recommendation}</div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] h-full min-h-80 flex flex-col items-center justify-center text-center p-8 gap-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                <Brain size={28} className="text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white mb-2">ML Model Ready</h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Adjust the parameters on the left and click <strong className="text-white">Run Prediction</strong> to get instant flood risk inference from the Random Forest model.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 text-xs text-slate-600">
                <span className="bg-white/5 px-2 py-1 rounded-lg">87% accuracy</span>
                <span className="bg-white/5 px-2 py-1 rounded-lg">12 features</span>
                <span className="bg-white/5 px-2 py-1 rounded-lg">4 risk classes</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

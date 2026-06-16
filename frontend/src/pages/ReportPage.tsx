import React, { useState, useRef } from 'react'
import { Download, FileText, Waves, Shield, BarChart2, CheckCircle, ChevronRight, Printer } from 'lucide-react'
import type { City, CityData, GridCell, Sensor } from '../types'
import { RISK_COLORS, RISK_LABELS } from '../data/constants'
import { RiskBadge, GaugeChart, SectionHeader, EmptyState, SpinnerButton, ProgressBar } from '../components/ui'

interface ReportProps {
  city: City | null
  data: CityData | null
  gridCells: GridCell[]
  sensors: Sensor[]
}

export const ReportPage: React.FC<ReportProps> = ({ city, data, gridCells, sensors }) => {
  const [generating, setGenerating] = useState(false)
  const [generated, setGenerated]   = useState(false)
  const reportRef = useRef<HTMLDivElement>(null)

  const handleGenerate = async () => {
    setGenerating(true)
    await new Promise(r => setTimeout(r, 2200))
    setGenerating(false)
    setGenerated(true)
  }

  const handlePrint = () => window.print()

  if (!city || !data) {
    return <EmptyState icon={FileText} title="No city selected" desc="Select a city to generate a professional flood risk report." />
  }

  const riskColor   = RISK_COLORS[data.riskLevel]
  const reportId    = `FSR-${Date.now().toString(36).toUpperCase()}`
  const now         = new Date()
  const criticalSensors = sensors.filter(s => s.status === 'critical')
  const warnSensors     = sensors.filter(s => s.status === 'warning')

  return (
    <div className="space-y-6 pb-4">
      <SectionHeader
        title="Flood Risk Report Generator"
        subtitle={`${city.name} — Professional PDF export`}
        action={
          <div className="flex gap-2">
            <button onClick={handlePrint} className="btn-secondary">
              <Printer size={14} /> Print
            </button>
            <SpinnerButton loading={generating} onClick={handleGenerate}>
              <Download size={14} />
              {generated ? 'Regenerate Report' : 'Generate PDF Report'}
            </SpinnerButton>
          </div>
        }
      />

      {/* Report preview */}
      <div ref={reportRef} className="rounded-2xl border border-white/10 overflow-hidden bg-[#090f1f]">
        {/* Cover header */}
        <div className="bg-gradient-to-r from-blue-900/60 via-blue-800/40 to-cyan-900/40 border-b border-white/5 p-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                <Waves size={26} className="text-white" />
              </div>
              <div>
                <div className="text-white font-black text-2xl">FloodSense AI</div>
                <div className="text-slate-400 text-sm">Urban Flood Risk Assessment Report</div>
                <div className="text-slate-600 text-xs mt-1">Government of India · Smart Cities Mission · NDMA</div>
              </div>
            </div>
            <div className="text-right text-xs text-slate-400 space-y-1">
              <div className="font-mono text-slate-300">{reportId}</div>
              <div>Date: {now.toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'long', day: 'numeric' })}</div>
              <div>Time: {now.toLocaleTimeString('en-IN')}</div>
              <div className="text-slate-600">Classification: Official Use Only</div>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Location metadata */}
          <section>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-widest mb-4">
              <div className="w-4 h-0.5 bg-blue-500" /> Location Information
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                ['Location',    `${city.name}, ${city.state}`],
                ['Country',     'India'],
                ['Coordinates', `${city.lat.toFixed(4)}°N, ${city.lon.toFixed(4)}°E`],
                ['Report Date', now.toLocaleDateString('en-IN')],
              ].map(([k, v]) => (
                <div key={k} className="bg-white/[0.03] border border-white/5 rounded-xl p-3">
                  <div className="text-xs text-slate-500 mb-1">{k}</div>
                  <div className="text-white font-semibold text-sm">{v}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Executive summary */}
          <section>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-widest mb-4">
              <div className="w-4 h-0.5 bg-blue-500" /> Executive Summary
            </div>
            <div className="flex items-start gap-6">
              <div className="shrink-0">
                <GaugeChart value={data.riskScore} label="Risk Score" size={160} />
                <div className="text-center mt-1"><RiskBadge level={data.riskLevel} size="lg" /></div>
              </div>
              <div className="flex-1">
                <div className="bg-white/[0.03] border border-white/5 rounded-xl p-4 text-sm text-slate-300 leading-relaxed">
                  <p className="mb-3">
                    FloodSense AI has completed a comprehensive real-time flood risk assessment for{' '}
                    <strong className="text-white">{city.name}, {city.state}</strong>, India. The analysis was
                    conducted at {now.toLocaleTimeString('en-IN')} using live weather data, GIS risk modelling,
                    machine learning inference, and IoT sensor readings.
                  </p>
                  <p className="mb-3">
                    The overall flood risk score is <strong style={{ color: riskColor }}>{data.riskScore}/100</strong>,
                    classified as <strong style={{ color: riskColor }}>{RISK_LABELS[data.riskLevel]} Risk</strong>.
                    Current precipitation intensity is <strong className="text-white">{data.rainfall} mm/h</strong>{' '}
                    with <strong className="text-white">{data.humidity}%</strong> relative humidity.
                  </p>
                  <p>
                    A total of <strong className="text-white">{data.highRiskZones + data.veryHighRiskZones} zones</strong> have
                    been flagged for elevated risk, including <strong style={{ color: '#ef4444' }}>{data.veryHighRiskZones} very
                    high-risk zones</strong> requiring immediate attention. The {data.sensors} IoT sensor network
                    reports {criticalSensors.length} critical and {warnSensors.length} warning-level readings.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Risk metrics */}
          <section>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-widest mb-4">
              <div className="w-4 h-0.5 bg-blue-500" /> Risk Metrics
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Risk Score',        value: `${data.riskScore}/100`, color: riskColor      },
                { label: 'Rainfall',          value: `${data.rainfall} mm/h`, color: '#3b82f6'     },
                { label: 'High Risk Zones',   value: String(data.highRiskZones), color: '#f97316'  },
                { label: 'Very High Risk',    value: String(data.veryHighRiskZones), color: '#ef4444'},
                { label: 'Active Alerts',     value: String(data.activeAlerts), color: '#eab308'   },
                { label: 'Drainage Risk',     value: `${data.drainageRisk}%`, color: '#f97316'     },
                { label: 'Built-up Risk',     value: `${data.builtupRisk}%`,  color: '#8b5cf6'     },
                { label: 'Sensors Active',    value: String(data.sensors),     color: '#22c55e'     },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-white/[0.03] border border-white/5 rounded-xl p-3 text-center">
                  <div className="text-xl font-black" style={{ color }}>{value}</div>
                  <div className="text-xs text-slate-500 mt-1">{label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Remote Sensing */}
          <section>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-widest mb-4">
              <div className="w-4 h-0.5 bg-blue-500" /> Remote Sensing Indices
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'NDVI', name: 'Vegetation Index',   value: data.ndvi, color: '#22c55e', note: data.ndvi < 0.3 ? 'Low — increased runoff risk' : 'Adequate cover' },
                { label: 'NDBI', name: 'Built-up Index',     value: data.ndbi, color: '#f97316', note: data.ndbi > 0.5 ? 'High — impervious surface' : 'Moderate density' },
                { label: 'NDWI', name: 'Water Body Index',   value: data.ndwi, color: '#3b82f6', note: data.ndwi > 0.3 ? 'Elevated — water presence' : 'Normal levels' },
              ].map(({ label, name, value, color, note }) => (
                <div key={label} className="bg-white/[0.03] border border-white/5 rounded-xl p-4">
                  <div className="flex justify-between mb-2">
                    <div>
                      <div className="font-bold text-white">{label}</div>
                      <div className="text-xs text-slate-500">{name}</div>
                    </div>
                    <div className="text-2xl font-black" style={{ color }}>{value.toFixed(2)}</div>
                  </div>
                  <ProgressBar value={value * 100} color={color} />
                  <div className="text-xs text-slate-500 mt-2">{note}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Sensor status */}
          {criticalSensors.length > 0 && (
            <section>
              <div className="flex items-center gap-2 text-red-400 text-xs font-semibold uppercase tracking-widest mb-4">
                <div className="w-4 h-0.5 bg-red-500" /> Critical Sensor Alerts
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {criticalSensors.map(s => (
                  <div key={s.id} className="bg-red-500/10 border border-red-500/25 rounded-xl p-3">
                    <div className="flex justify-between">
                      <div className="font-bold text-white text-sm">{s.id}</div>
                      <div className="text-red-400 font-black">{Math.round(s.waterLevel)}%</div>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{s.name}</div>
                    <ProgressBar value={s.waterLevel} color="#ef4444" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Recommendations */}
          <section>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-semibold uppercase tracking-widest mb-4">
              <div className="w-4 h-0.5 bg-blue-500" /> Recommendations
            </div>
            <div className="bg-white/[0.03] border border-white/5 rounded-xl p-5">
              <div className="space-y-2">
                {[
                  data.riskLevel !== 'low' && `Activate ${RISK_LABELS[data.riskLevel]} risk protocols per NDMA guidelines`,
                  data.veryHighRiskZones > 0 && `Immediate inspection required for ${data.veryHighRiskZones} very high-risk drainage points`,
                  data.drainageRisk > 70     && `Emergency drainage inspection — ${data.drainageRisk}% capacity risk`,
                  criticalSensors.length > 0 && `Deploy field teams to ${criticalSensors.length} critical sensor locations`,
                  data.activeAlerts > 0      && `Issue public advisories for ${data.activeAlerts} active alert zones`,
                  data.ndvi < 0.3            && 'Urban greening initiatives recommended to improve natural drainage capacity',
                  'Coordinate with NDRF, SDRF and local municipal corporations',
                  'Maintain 24/7 monitoring via FloodSense AI sensor network',
                  'Update IMD and state disaster management authorities with current readings',
                ].filter(Boolean).map((rec, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                    <ChevronRight size={14} className="text-blue-400 mt-0.5 shrink-0" />
                    {rec}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Footer */}
          <div className="border-t border-white/5 pt-6 flex items-center justify-between text-xs text-slate-600">
            <div>FloodSense AI Platform v2.0 · Report {reportId} · Confidential</div>
            <div>Generated by FloodSense AI · {now.toISOString()}</div>
          </div>
        </div>
      </div>

      {/* Download status */}
      {generated && (
        <div className="flex items-center gap-4 bg-green-500/10 border border-green-500/20 rounded-2xl p-4">
          <CheckCircle size={20} className="text-green-400 shrink-0" />
          <div>
            <div className="text-green-400 font-semibold text-sm">Report Ready for Download</div>
            <div className="text-slate-400 text-xs mt-0.5">
              FloodSense_AI_{city.name.replace(' ','_')}_{now.toISOString().split('T')[0]}.pdf
            </div>
          </div>
          <button onClick={handlePrint} className="ml-auto flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 text-green-400 rounded-xl text-xs hover:bg-green-600/30 transition-colors">
            <Download size={12} /> Download PDF
          </button>
        </div>
      )}
    </div>
  )
}

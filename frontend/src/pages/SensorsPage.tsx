import React, { useMemo } from 'react'
import { Radio, MapPin, AlertTriangle, CheckCircle, XCircle, Activity, Wifi } from 'lucide-react'
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
import type { City, Sensor } from '../types'
import { SectionHeader, EmptyState, ProgressBar } from '../components/ui'

interface SensorsProps { city: City | null; sensors: Sensor[] }

const STATUS_STYLES = {
  normal:   { bg: '#22c55e15', border: '#22c55e30', text: '#22c55e', icon: CheckCircle, label: 'Normal'   },
  warning:  { bg: '#f9731615', border: '#f9731630', text: '#f97316', icon: AlertTriangle,label: 'Warning'  },
  critical: { bg: '#ef444415', border: '#ef444430', text: '#ef4444', icon: XCircle,     label: 'Critical' },
}

const MiniChart: React.FC<{ data: number[]; color: string }> = ({ data, color }) => {
  const chartData = data.map((v, i) => ({ t: i, v: Math.round(v) }))
  return (
    <ResponsiveContainer width="100%" height={52}>
      <LineChart data={chartData}>
        <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export const SensorsPage: React.FC<SensorsProps> = ({ city, sensors }) => {
  const critical = sensors.filter(s => s.status === 'critical').length
  const warning  = sensors.filter(s => s.status === 'warning').length
  const normal   = sensors.filter(s => s.status === 'normal').length

  const sensorTrendData = useMemo(() => {
    if (!sensors.length) return []
    return Array.from({ length: 24 }, (_, i) => ({
      t: `${String(i).padStart(2,'0')}:00`,
      avg: Math.round(sensors.reduce((a, s) => a + (s.history[i] ?? s.waterLevel), 0) / sensors.length),
      max: Math.round(Math.max(...sensors.map(s => s.history[i] ?? s.waterLevel))),
    }))
  }, [sensors.length])

  if (!city) {
    return <EmptyState icon={Radio} title="No city selected" desc="Select a city to view IoT sensor data." />
  }

  return (
    <div className="space-y-6 pb-4">
      <SectionHeader
        title="IoT Sensor Monitoring"
        subtitle={`${city.name} — ${sensors.length} active water-level sensors`}
        action={
          <div className="flex items-center gap-2 text-xs text-green-400 bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-1.5">
            <Radio size={10} className="animate-pulse" /> Live — updates every 3s
          </div>
        }
      />

      {/* Status summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Critical', count: critical, color: '#ef4444', icon: XCircle },
          { label: 'Warning',  count: warning,  color: '#f97316', icon: AlertTriangle },
          { label: 'Normal',   count: normal,   color: '#22c55e', icon: CheckCircle },
        ].map(({ label, count, color, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
              <Icon size={18} style={{ color }} />
            </div>
            <div>
              <div className="text-2xl font-black text-white">{count}</div>
              <div className="text-xs text-slate-500">{label} Sensors</div>
            </div>
          </div>
        ))}
      </div>

      {/* Aggregate trend */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="font-semibold text-white text-sm mb-1">Network Average Water Level (24h)</h3>
        <p className="text-xs text-slate-500 mb-4">Average and peak water levels across all sensors</p>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={sensorTrendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="t" tick={{ fontSize: 9, fill: '#475569' }} interval={5} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 9, fill: '#475569' }} axisLine={false} tickLine={false} width={28} unit="%" />
            <Tooltip
              contentStyle={{ background: '#0d1526', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 11 }}
              formatter={(v: number) => [`${v}%`]}
            />
            <Line type="monotone" dataKey="avg" stroke="#3b82f6" strokeWidth={2} dot={false} name="Avg Level" />
            <Line type="monotone" dataKey="max" stroke="#ef4444" strokeWidth={1.5} dot={false} name="Peak Level" strokeDasharray="4 2" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Sensor grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sensors.map(sensor => {
          const st     = STATUS_STYLES[sensor.status]
          const wl     = Math.round(sensor.waterLevel)
          const Icon   = st.icon

          return (
            <div key={sensor.id} className="rounded-2xl border transition-all hover:scale-[1.01]"
              style={{ background: st.bg, borderColor: st.border }}>
              <div className="p-4">
                {/* Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${st.text}20` }}>
                        <Wifi size={14} style={{ color: st.text }} />
                      </div>
                      {sensor.status !== 'normal' && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-ping" style={{ background: st.text }} />
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-white text-sm">{sensor.id}</div>
                      <div className="text-xs text-slate-500 max-w-[140px] truncate">{sensor.name}</div>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: `${st.text}20`, color: st.text, border: `1px solid ${st.text}30` }}>
                    {st.label}
                  </span>
                </div>

                {/* Water level */}
                <div className="mb-3">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs text-slate-500">Water Level</span>
                    <span className="text-lg font-black" style={{ color: st.text }}>{wl}%</span>
                  </div>
                  <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500 relative overflow-hidden"
                      style={{ width: `${wl}%`, background: st.text }}>
                      <div className="absolute inset-0 bg-white/20 animate-pulse" />
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600 mt-1">
                    <span>0%</span>
                    <span className="text-slate-500">Capacity: {sensor.capacity}%</span>
                    <span>100%</span>
                  </div>
                </div>

                {/* Mini trend chart */}
                <div className="mb-3">
                  <MiniChart data={sensor.history} color={st.text} />
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t border-white/5">
                  <span className="flex items-center gap-1">
                    <MapPin size={9} />
                    {sensor.lat.toFixed(3)}°N, {sensor.lon.toFixed(3)}°E
                  </span>
                  <span>{sensor.lastUpdated}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

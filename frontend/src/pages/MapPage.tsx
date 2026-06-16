import React, { useState } from 'react'
import { Map, Layers } from 'lucide-react'
import type { City, GridCell, Sensor } from '../types'
import { RISK_COLORS, RISK_LABELS } from '../data/constants'
import { FloodMap } from '../components/FloodMap'
import { SectionHeader, EmptyState, RiskBadge } from '../components/ui'

interface MapPageProps { city: City | null; gridCells: GridCell[]; sensors: Sensor[] }

export const MapPage: React.FC<MapPageProps> = ({ city, gridCells, sensors }) => {
  if (!city) {
    return <EmptyState icon={Map} title="No city selected" desc="Select any Indian city to view the interactive flood risk map." />
  }

  const riskCounts = (['low','moderate','high','very_high'] as const).map(level => ({
    level,
    count: gridCells.filter(c => c.level === level).length,
    pct:   gridCells.length ? Math.round(gridCells.filter(c => c.level === level).length / gridCells.length * 100) : 0,
  }))

  const criticalSensors = sensors.filter(s => s.status === 'critical')
  const avgRisk = gridCells.length ? Math.round(gridCells.reduce((a,c) => a+c.score, 0) / gridCells.length) : 0

  return (
    <div className="space-y-4 pb-4">
      <SectionHeader
        title="Real-Time Flood Map"
        subtitle={`${city.name}, ${city.state} — Interactive risk visualization`}
        action={
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Layers size={12} /> {gridCells.length} zones · {sensors.length} sensors
          </div>
        }
      />

      {/* Map */}
      <FloodMap city={city} gridCells={gridCells} sensors={sensors} height={520} />

      {/* Summary row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {riskCounts.map(({ level, count, pct }) => (
          <div key={level} className="rounded-xl border border-white/5 bg-white/[0.02] p-4"
            style={{ borderColor: `${RISK_COLORS[level]}20` }}>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-sm" style={{ background: RISK_COLORS[level] }} />
              <span className="text-xs text-slate-400">{RISK_LABELS[level]}</span>
            </div>
            <div className="text-2xl font-black text-white">{count}</div>
            <div className="text-xs text-slate-600">{pct}% of zones</div>
            <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: RISK_COLORS[level] }} />
            </div>
          </div>
        ))}
      </div>

      {/* Zone table */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
        <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between">
          <h3 className="font-semibold text-white text-sm">Zone Risk Details</h3>
          <div className="text-xs text-slate-500">Avg risk score: <span className="text-white font-bold">{avgRisk}/100</span></div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-white/5">
                {['Zone ID','Risk Score','Level','Rainfall','Drainage','Built-up','NDVI','NDWI'].map(h => (
                  <th key={h} className="px-4 py-2.5 text-left text-slate-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {gridCells.slice(0, 15).map((cell, i) => (
                <tr key={cell.id} className={`border-b border-white/3 hover:bg-white/5 transition-colors ${i % 2 === 0 ? '' : 'bg-white/[0.01]'}`}>
                  <td className="px-4 py-2.5 font-mono text-white font-semibold">{cell.id}</td>
                  <td className="px-4 py-2.5">
                    <span className="font-bold" style={{ color: cell.color }}>{cell.score}</span>
                    <span className="text-slate-600">/100</span>
                  </td>
                  <td className="px-4 py-2.5"><RiskBadge level={cell.level} /></td>
                  <td className="px-4 py-2.5 text-slate-300">{cell.rainfall} mm/h</td>
                  <td className="px-4 py-2.5 text-slate-300">{cell.drainage}%</td>
                  <td className="px-4 py-2.5 text-slate-300">{cell.builtup}%</td>
                  <td className="px-4 py-2.5 text-slate-300">{cell.ndvi.toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-slate-300">{cell.ndwi.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {gridCells.length > 15 && (
          <div className="px-5 py-3 text-xs text-slate-600 text-center border-t border-white/5">
            Showing 15 of {gridCells.length} zones. Click zones on the map for details.
          </div>
        )}
      </div>

      {/* Critical sensor alerts */}
      {criticalSensors.length > 0 && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-4">
          <h3 className="font-semibold text-red-400 text-sm mb-3">⚠ Critical Sensor Alerts ({criticalSensors.length})</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {criticalSensors.map(s => (
              <div key={s.id} className="bg-white/[0.02] border border-red-500/20 rounded-xl p-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white text-sm">{s.id}</span>
                  <span className="text-red-400 font-black">{Math.round(s.waterLevel)}%</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5 truncate">{s.name}</div>
                <div className="mt-2 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-red-500" style={{ width: `${s.waterLevel}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

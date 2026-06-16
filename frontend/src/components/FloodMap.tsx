import React, { useEffect, useRef, useState } from 'react'
import type { City, GridCell, Sensor } from '../types'
import { RISK_COLORS, RISK_LABELS } from '../data/constants'
import { RiskBadge } from './ui'

declare global {
  interface Window { L: typeof import('leaflet') }
}

interface FloodMapProps {
  city: City | null
  gridCells: GridCell[]
  sensors: Sensor[]
  height?: number
}

export const FloodMap: React.FC<FloodMapProps> = ({ city, gridCells, sensors, height = 500 }) => {
  const mapRef    = useRef<HTMLDivElement>(null)
  const leafletRef= useRef<any>(null)
  const layersRef = useRef<{ cells: any[]; sensors: any[]; heatLayer: any | null }>({ cells: [], sensors: [], heatLayer: null })
  const [activeLayer, setActiveLayer] = useState<'risk' | 'heatmap' | 'sensors'>('risk')
  const [selectedCell, setSelectedCell] = useState<GridCell | null>(null)

  // Load leaflet dynamically
  useEffect(() => {
    if (typeof window === 'undefined') return
    const script = document.createElement('script')
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    script.onload = initMap
    if (window.L) { initMap(); return }
    document.head.appendChild(script)
    return () => { document.head.removeChild(script) }
  }, [])

  function initMap() {
    if (!mapRef.current || leafletRef.current) return
    const L = window.L
    const map = L.map(mapRef.current, {
      center: [20.5937, 78.9629],
      zoom: 5,
      zoomControl: true,
      attributionControl: true,
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map)
    leafletRef.current = map
  }

  // Update map when city changes
  useEffect(() => {
    const map = leafletRef.current
    const L   = window.L
    if (!map || !L || !city) return
    map.flyTo([city.lat, city.lon], 13, { duration: 1.2 })
    clearLayers()
    drawGridCells()
    drawSensors()
    // City marker
    const cityIcon = L.divIcon({
      className: '',
      html: `<div style="
        background:#1d4ed8;border:2px solid #60a5fa;border-radius:50%;
        width:16px;height:16px;box-shadow:0 0 0 4px rgba(59,130,246,0.3)
      "></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    })
    L.marker([city.lat, city.lon], { icon: cityIcon })
      .addTo(map)
      .bindPopup(`<strong>${city.name}</strong><br/>${city.state}`)
  }, [city, gridCells, sensors])

  function clearLayers() {
    const map = leafletRef.current
    layersRef.current.cells.forEach(l => map.removeLayer(l))
    layersRef.current.sensors.forEach(l => map.removeLayer(l))
    layersRef.current.cells = []
    layersRef.current.sensors = []
  }

  function drawGridCells() {
    const map = leafletRef.current
    const L   = window.L
    if (!map || !L) return
    const spread = 0.01

    gridCells.forEach(cell => {
      const poly = L.rectangle([
        [cell.lat - spread / 2, cell.lon - spread / 2],
        [cell.lat + spread / 2, cell.lon + spread / 2],
      ], {
        color: cell.color,
        weight: 1,
        fillColor: cell.color,
        fillOpacity: activeLayer === 'heatmap' ? 0.7 : 0.45,
        opacity: 0.8,
      }).addTo(map)

      poly.bindPopup(`
        <div style="font-family:Inter,sans-serif;min-width:200px">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
            <strong style="color:#f1f5f9">${cell.id}</strong>
            <span style="background:${cell.color}22;color:${cell.color};border:1px solid ${cell.color}44;
              padding:2px 8px;border-radius:20px;font-size:11px;font-weight:700">${RISK_LABELS[cell.level]}</span>
          </div>
          <table style="width:100%;font-size:12px;border-collapse:collapse">
            ${[
              ['Risk Score', `${cell.score}/100`],
              ['Rainfall', `${cell.rainfall} mm/h`],
              ['Drainage Risk', `${cell.drainage}%`],
              ['Built-up', `${cell.builtup}%`],
              ['NDVI', cell.ndvi.toFixed(2)],
              ['NDWI', cell.ndwi.toFixed(2)],
            ].map(([k, v]) => `
              <tr>
                <td style="color:#64748b;padding:2px 0">${k}</td>
                <td style="color:#e2e8f0;text-align:right;font-weight:600">${v}</td>
              </tr>
            `).join('')}
          </table>
          <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,0.08);
            font-size:11px;color:#94a3b8;line-height:1.4">${cell.recommendation}</div>
        </div>
      `, { maxWidth: 220 })

      poly.on('click', () => setSelectedCell(cell))
      layersRef.current.cells.push(poly)
    })
  }

  function drawSensors() {
    const map = leafletRef.current
    const L   = window.L
    if (!map || !L || activeLayer !== 'sensors') return

    sensors.forEach(sensor => {
      const c = sensor.status === 'critical' ? '#ef4444' : sensor.status === 'warning' ? '#f97316' : '#22c55e'
      const icon = L.divIcon({
        className: '',
        html: `<div style="position:relative">
          <div style="width:12px;height:12px;background:${c};border-radius:50%;
            box-shadow:0 0 0 3px ${c}44;border:2px solid ${c}"></div>
          <div style="position:absolute;top:-4px;left:-4px;width:20px;height:20px;
            border-radius:50%;border:1px solid ${c};opacity:0.4;animation:ripple 1.5s ease-out infinite"></div>
        </div>`,
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      })
      const m = L.marker([sensor.lat, sensor.lon], { icon }).addTo(map)
      m.bindPopup(`
        <div style="font-family:Inter,sans-serif">
          <strong style="color:#f1f5f9">${sensor.id}</strong><br/>
          <span style="color:#94a3b8;font-size:11px">${sensor.name}</span><br/>
          <div style="margin-top:6px;font-size:12px">
            <span style="color:${c};font-weight:700">${Math.round(sensor.waterLevel)}%</span>
            <span style="color:#64748b"> water level</span>
          </div>
        </div>
      `)
      layersRef.current.sensors.push(m)
    })
  }

  // Layer switching
  useEffect(() => {
    if (!leafletRef.current || !window.L) return
    clearLayers()
    drawGridCells()
    if (activeLayer === 'sensors') drawSensors()
  }, [activeLayer, gridCells, sensors])

  const layerButtons: { id: typeof activeLayer; label: string }[] = [
    { id: 'risk',    label: 'Risk Grid' },
    { id: 'heatmap', label: 'Heatmap'   },
    { id: 'sensors', label: 'Sensors'   },
  ]

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-white/10" style={{ height }}>
      {/* Controls */}
      <div className="absolute top-3 left-3 z-[1000] flex gap-1.5">
        {layerButtons.map(l => (
          <button key={l.id} onClick={() => setActiveLayer(l.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium backdrop-blur-sm border transition-all ${
              activeLayer === l.id
                ? 'bg-blue-600/90 text-white border-blue-500/50'
                : 'bg-slate-900/80 text-slate-300 border-white/10 hover:bg-slate-800/80'
            }`}>
            {l.label}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="absolute bottom-8 left-3 z-[1000] bg-slate-900/85 backdrop-blur-sm rounded-xl border border-white/10 p-3">
        <div className="text-xs text-slate-500 mb-2 font-medium">Flood Risk</div>
        {(['low', 'moderate', 'high', 'very_high'] as const).map(l => (
          <div key={l} className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 rounded-sm" style={{ background: RISK_COLORS[l] }} />
            <span className="text-xs text-slate-400">{RISK_LABELS[l]}</span>
          </div>
        ))}
      </div>

      {/* Stats overlay */}
      <div className="absolute top-3 right-3 z-[1000] bg-slate-900/85 backdrop-blur-sm rounded-xl border border-white/10 p-3">
        <div className="text-xs text-slate-500 mb-1.5">{city?.name || 'No city'}</div>
        {(['very_high', 'high', 'moderate', 'low'] as const).map(l => {
          const cnt = gridCells.filter(c => c.level === l).length
          return (
            <div key={l} className="flex items-center justify-between gap-4 mb-1">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: RISK_COLORS[l] }} />
                <span className="text-xs text-slate-500">{RISK_LABELS[l]}</span>
              </div>
              <span className="text-xs font-bold text-white">{cnt}</span>
            </div>
          )
        })}
      </div>

      <div ref={mapRef} className="w-full h-full" />
    </div>
  )
}

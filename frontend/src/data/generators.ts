import type { City, CityData, GridCell, Sensor, ForecastPoint, RainfallDataPoint, Alert, RiskLevel, AnalyticsData } from '../types'
import { RISK_COLORS, RISK_LABELS } from './constants'

// ─── Seeded pseudo-random (deterministic per city) ───────────────────────────
function seededRng(seed: number) {
  let s = seed
  return (min: number, max: number, offset = 0) => {
    s = (s * 1664525 + 1013904223 + offset * 31337) & 0xffffffff
    const v = ((s >>> 0) / 0xffffffff) * (max - min) + min
    return v
  }
}

// ─── Risk Level from Score ────────────────────────────────────────────────────
export function getRiskLevel(score: number): RiskLevel {
  if (score <= 25) return 'low'
  if (score <= 50) return 'moderate'
  if (score <= 75) return 'high'
  return 'very_high'
}

// ─── Generate City Dashboard Data ────────────────────────────────────────────
export function generateCityData(city: City): CityData {
  const rng = seededRng(city.name.charCodeAt(0) * 137 + Math.floor(city.lat * 100))
  const baseScores: Record<RiskLevel, number> = { low: 18, moderate: 40, high: 64, very_high: 84 }
  const base = baseScores[city.risk]
  const noise = rng(-10, 10, 1)
  const riskScore = Math.min(97, Math.max(5, Math.round(base + noise)))

  return {
    riskScore,
    riskLevel:        getRiskLevel(riskScore),
    rainfall:         Math.round(rng(5, 130, 2) * 10) / 10,
    temperature:      Math.round(rng(22, 40, 3)),
    humidity:         Math.round(rng(50, 98, 4)),
    windSpeed:        Math.round(rng(4, 50, 5)),
    elevation:        Math.round(rng(5, 150, 6)),
    highRiskZones:    Math.round(rng(2, 20, 7)),
    veryHighRiskZones:Math.round(rng(0, 9, 8)),
    activeAlerts:     Math.round(rng(0, 6, 9)),
    sensors:          Math.round(rng(8, 28, 10)),
    ndvi:             Math.round(rng(10, 65, 11)) / 100,
    ndbi:             Math.round(rng(20, 72, 12)) / 100,
    ndwi:             Math.round(rng(5, 48, 13)) / 100,
    drainageRisk:     Math.round(rng(18, 90, 14)),
    builtupRisk:      Math.round(rng(25, 92, 15)),
    elevationRisk:    Math.round(rng(12, 78, 16)),
    lastUpdated:      new Date().toISOString(),
  }
}

// ─── Generate Grid Cells ──────────────────────────────────────────────────────
export function generateGridCells(city: City, rows = 5, cols = 5): GridCell[] {
  const spread = 0.10
  const cells: GridCell[] = []
  const baseScores: Record<RiskLevel, number> = { low: 18, moderate: 40, high: 63, very_high: 84 }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seed = r * cols * 173 + c * 97 + city.name.charCodeAt(0) * 31
      const rng = seededRng(seed)
      const base = baseScores[city.risk]
      const score = Math.min(99, Math.max(3, Math.round(base + rng(-18, 18, 1))))
      const level = getRiskLevel(score)
      const lat = city.lat - spread / 2 + (r / (rows - 1)) * spread
      const lon = city.lon - spread / 2 + (c / (cols - 1)) * spread

      cells.push({
        id:             `G${String(r * cols + c + 1).padStart(3, '0')}`,
        lat, lon,
        score,
        level,
        color:          RISK_COLORS[level],
        rainfall:       Math.round(rng(8, 110, 2)),
        elevation:      Math.round(rng(3, 90, 3)),
        drainage:       Math.round(rng(15, 95, 4)),
        builtup:        Math.round(rng(25, 98, 5)),
        ndvi:           Math.round(rng(8, 65, 6)) / 100,
        ndwi:           Math.round(rng(4, 45, 7)) / 100,
        recommendation: {
          low:       'Normal conditions. Continue monitoring.',
          moderate:  'Monitor rainfall. Avoid waterlogging roads.',
          high:      'Avoid low-lying roads. Inspect drainage now.',
          very_high: 'EMERGENCY: Avoid travel. Move to high ground.',
        }[level],
      })
    }
  }
  return cells
}

// ─── Generate Sensors ─────────────────────────────────────────────────────────
export function generateSensors(city: City, count = 14): Sensor[] {
  return Array.from({ length: count }, (_, i) => {
    const rng = seededRng(i * 251 + city.name.charCodeAt(0) * 37)
    const angle = (i / count) * Math.PI * 2
    const radius = 0.02 + rng(0, 0.03, 1)
    const waterLevel = Math.round(rng(10, 98, 2))
    const status = waterLevel > 82 ? 'critical' : waterLevel > 62 ? 'warning' : 'normal'
    return {
      id:          `SNS-${String(i + 1).padStart(3, '0')}`,
      name:        `${city.name} Ward-${i + 1} Monitor`,
      lat:         city.lat + Math.sin(angle) * radius,
      lon:         city.lon + Math.cos(angle) * radius,
      waterLevel,
      capacity:    100,
      status,
      lastUpdated: new Date(Date.now() - Math.round(rng(60, 900, 3)) * 1000).toLocaleTimeString(),
      history:     Array.from({ length: 24 }, (_, h) =>
        Math.max(0, Math.min(100, waterLevel + Math.sin((h + i) * 0.7) * 18 + rng(-5, 5, h)))
      ),
    }
  })
}

// ─── Generate Rainfall Trend ──────────────────────────────────────────────────
export function generateRainfallTrend(hours = 24, baseRainfall = 30): RainfallDataPoint[] {
  return Array.from({ length: hours + 1 }, (_, i) => {
    const h = new Date(Date.now() - (hours - i) * 3600000)
    const hour = h.getHours()
    const base = (hour >= 14 && hour <= 20) ? baseRainfall * 1.8 : baseRainfall * 0.6
    const v = Math.max(0, base + Math.sin(i * 0.9) * 18 + Math.sin(i * 0.3) * 10)
    return {
      time:     `${String(hour).padStart(2, '0')}:00`,
      rainfall: Math.round(v * 10) / 10,
      risk:     Math.round(Math.min(98, v * 1.3 + 20)),
    }
  })
}

// ─── Generate Forecast ────────────────────────────────────────────────────────
export function generateForecast(baseScore: number, baseRainfall: number): ForecastPoint[] {
  const horizons = [0, 1, 3, 6, 12, 24]
  return horizons.map((h, i) => {
    const rf = Math.max(0, baseRainfall + i * 8 + Math.sin(i * 1.2) * 12)
    const score = Math.min(98, Math.max(5, baseScore + i * 4 + Math.sin(i) * 6))
    const level = getRiskLevel(score)
    return {
      label:     h === 0 ? 'Now' : `+${h}h`,
      hours:     h,
      rainfall:  Math.round(rf),
      riskScore: Math.round(score),
      riskLevel: level,
      warning: score > 75
        ? `🔴 Very High risk in ${h}h — Emergency protocols recommended.`
        : score > 50
        ? `🟠 High risk in ${h}h — Authorities should prepare.`
        : score > 25
        ? `🟡 Moderate risk in ${h}h — Continue monitoring.`
        : `🟢 Low risk in ${h}h — Conditions stable.`,
    }
  })
}

// ─── Generate Alerts ─────────────────────────────────────────────────────────
export function generateAlerts(city: City, data: CityData): Alert[] {
  const alerts: Alert[] = []
  if (data.rainfall > 60) alerts.push({ id: 'A001', type: 'danger', title: 'Heavy Rainfall Alert', message: `Rainfall at ${data.rainfall} mm/h exceeds critical threshold in ${city.name}.`, timestamp: new Date().toISOString(), active: true })
  if (data.veryHighRiskZones > 0) alerts.push({ id: 'A002', type: 'danger', title: `${data.veryHighRiskZones} Zones: Very High Risk`, message: 'Immediate inspection and evacuation advisory for marked zones.', timestamp: new Date(Date.now() - 300000).toISOString(), active: true })
  if (data.drainageRisk > 70) alerts.push({ id: 'A003', type: 'warning', title: 'Drainage Capacity Warning', message: `Drainage risk at ${data.drainageRisk}% — overflow imminent in low-lying areas.`, timestamp: new Date(Date.now() - 600000).toISOString(), active: true })
  if (data.riskLevel === 'moderate' || data.riskLevel === 'low') alerts.push({ id: 'A004', type: 'info', title: 'Monitoring Active', message: 'All sensor networks operational. Risk within manageable parameters.', timestamp: new Date(Date.now() - 900000).toISOString(), active: true })
  return alerts
}

// ─── Generate Full Analytics Dataset ─────────────────────────────────────────
export function generateAnalyticsData(city: City, gridCells: GridCell[]): AnalyticsData {
  const dist: Record<string, number> = { low: 0, moderate: 0, high: 0, very_high: 0 }
  gridCells.forEach(c => dist[c.level]++)

  return {
    riskDistribution: [
      { name: 'Low',       value: dist.low,       color: RISK_COLORS.low },
      { name: 'Moderate',  value: dist.moderate,  color: RISK_COLORS.moderate },
      { name: 'High',      value: dist.high,       color: RISK_COLORS.high },
      { name: 'Very High', value: dist.very_high,  color: RISK_COLORS.very_high },
    ],
    rainfallTrend: generateRainfallTrend(24, 35),
    zonalRisk: gridCells.slice(0, 15).map(c => ({ id: c.id, score: c.score, fill: c.color, rainfall: c.rainfall })),
    featureImportance: [
      { feature: 'Rainfall',  importance: 30, color: '#3b82f6' },
      { feature: 'Drainage',  importance: 22, color: '#f97316' },
      { feature: 'Elevation', importance: 18, color: '#06b6d4' },
      { feature: 'Built-up',  importance: 14, color: '#8b5cf6' },
      { feature: 'NDVI',      importance: 8,  color: '#22c55e' },
      { feature: 'NDBI',      importance: 5,  color: '#eab308' },
      { feature: 'Slope',     importance: 3,  color: '#ec4899' },
    ],
    scatterData: gridCells.map(c => ({ x: c.rainfall, y: c.score, level: c.level })),
    alertHistory: Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i))
      return { date: d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }), count: Math.round(Math.random() * 5 + 1), severity: ['low','moderate','high','very_high'][Math.floor(Math.random() * 4)] }
    }),
  }
}

import type { City, RiskLevel } from '../types'

// ─── Indian Cities Database ────────────────────────────────────────────────────
export const INDIAN_CITIES: City[] = [
  { name: 'Mumbai',       lat: 19.076,  lon: 72.877,  state: 'Maharashtra',  risk: 'high'      },
  { name: 'Delhi',        lat: 28.613,  lon: 77.209,  state: 'Delhi',        risk: 'moderate'  },
  { name: 'Bengaluru',    lat: 12.971,  lon: 77.594,  state: 'Karnataka',    risk: 'moderate'  },
  { name: 'Chennai',      lat: 13.082,  lon: 80.270,  state: 'Tamil Nadu',   risk: 'high'      },
  { name: 'Hyderabad',    lat: 17.385,  lon: 78.487,  state: 'Telangana',    risk: 'moderate'  },
  { name: 'Kolkata',      lat: 22.572,  lon: 88.363,  state: 'West Bengal',  risk: 'very_high' },
  { name: 'Pune',         lat: 18.520,  lon: 73.856,  state: 'Maharashtra',  risk: 'moderate'  },
  { name: 'Ahmedabad',    lat: 23.022,  lon: 72.571,  state: 'Gujarat',      risk: 'low'       },
  { name: 'Patna',        lat: 25.594,  lon: 85.137,  state: 'Bihar',        risk: 'very_high' },
  { name: 'Guwahati',     lat: 26.144,  lon: 91.736,  state: 'Assam',        risk: 'very_high' },
  { name: 'Bhubaneswar',  lat: 20.296,  lon: 85.824,  state: 'Odisha',       risk: 'high'      },
  { name: 'Kochi',        lat: 9.931,   lon: 76.267,  state: 'Kerala',       risk: 'high'      },
  { name: 'Belgaum',      lat: 15.849,  lon: 74.497,  state: 'Karnataka',    risk: 'moderate'  },
  { name: 'Belagavi',     lat: 15.848,  lon: 74.497,  state: 'Karnataka',    risk: 'moderate'  },
  { name: 'Hubballi',     lat: 15.364,  lon: 75.124,  state: 'Karnataka',    risk: 'low'       },
  { name: 'Surat',        lat: 21.170,  lon: 72.830,  state: 'Gujarat',      risk: 'high'      },
  { name: 'Varanasi',     lat: 25.317,  lon: 83.005,  state: 'Uttar Pradesh',risk: 'high'      },
  { name: 'Nagpur',       lat: 21.145,  lon: 79.088,  state: 'Maharashtra',  risk: 'moderate'  },
  { name: 'Jaipur',       lat: 26.912,  lon: 75.787,  state: 'Rajasthan',    risk: 'low'       },
  { name: 'Lucknow',      lat: 26.846,  lon: 80.946,  state: 'Uttar Pradesh',risk: 'moderate'  },
  { name: 'Indore',       lat: 22.719,  lon: 75.857,  state: 'Madhya Pradesh',risk:'low'       },
  { name: 'Ranchi',       lat: 23.344,  lon: 85.309,  state: 'Jharkhand',    risk: 'moderate'  },
  { name: 'Agra',         lat: 27.176,  lon: 78.008,  state: 'Uttar Pradesh',risk: 'moderate'  },
  { name: 'Vishakhapatnam',lat:17.686,  lon: 83.218,  state: 'Andhra Pradesh',risk:'high'      },
  { name: 'Coimbatore',   lat: 11.016,  lon: 76.955,  state: 'Tamil Nadu',   risk: 'moderate'  },
  { name: 'Thiruvananthapuram', lat:8.524, lon:76.936, state:'Kerala',        risk: 'high'      },
]

// ─── Risk Colours ─────────────────────────────────────────────────────────────
export const RISK_COLORS: Record<RiskLevel, string> = {
  low:       '#22c55e',
  moderate:  '#eab308',
  high:      '#f97316',
  very_high: '#ef4444',
}

export const RISK_LABELS: Record<RiskLevel, string> = {
  low:       'Low',
  moderate:  'Moderate',
  high:      'High',
  very_high: 'Very High',
}

export const RISK_BG: Record<RiskLevel, string> = {
  low:       'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  moderate:  'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  high:      'bg-orange-500/20 text-orange-400 border-orange-500/30',
  very_high: 'bg-red-500/20 text-red-400 border-red-500/30',
}

// ─── Chart Palette ────────────────────────────────────────────────────────────
export const CHART_COLORS = {
  blue:   '#3b82f6',
  cyan:   '#06b6d4',
  purple: '#8b5cf6',
  green:  '#22c55e',
  yellow: '#eab308',
  orange: '#f97316',
  red:    '#ef4444',
  pink:   '#ec4899',
  slate:  '#94a3b8',
}

// ─── API Endpoints ────────────────────────────────────────────────────────────
export const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'

export const ENDPOINTS = {
  searchLocation: `${API_BASE}/api/location/search`,
  currentWeather: `${API_BASE}/api/weather/current`,
  forecastWeather:`${API_BASE}/api/weather/forecast`,
  riskCurrent:    `${API_BASE}/api/risk/current`,
  riskZones:      `${API_BASE}/api/risk/zones`,
  sensors:        `${API_BASE}/api/sensors`,
  analytics:      `${API_BASE}/api/analytics`,
  predict:        `${API_BASE}/api/predict`,
  aiExplain:      `${API_BASE}/api/ai/explain`,
  generateReport: `${API_BASE}/api/report/generate`,
  alerts:         `${API_BASE}/api/alerts`,
}

// ─── Recommendation Templates ─────────────────────────────────────────────────
export const RECOMMENDATIONS: Record<RiskLevel, string[]> = {
  low: [
    'Normal conditions. Continue standard monitoring.',
    'Drainage systems are operating within capacity.',
    'No immediate action required from authorities.',
  ],
  moderate: [
    'Monitor rainfall intensity closely.',
    'Avoid known waterlogging-prone roads.',
    'Citizens near drains should remain alert.',
    'Authorities should verify drain capacity.',
  ],
  high: [
    'Avoid low-lying roads and underpasses.',
    'Keep emergency contacts readily available.',
    'Authorities must inspect drainage systems immediately.',
    'Alert emergency response teams for standby.',
    'Restrict traffic in flood-prone areas.',
  ],
  very_high: [
    'EMERGENCY: Avoid all travel immediately.',
    'Move away from low-lying and riverside areas.',
    'Emergency response must be fully activated.',
    'Mandatory evacuation of highest-risk zones.',
    'Coordinate with NDRF and SDRF for deployment.',
    'Open relief camps in elevated areas.',
  ],
}

// ─── Remote Sensing Descriptions ─────────────────────────────────────────────
export const RS_INDEX_INFO = {
  ndvi: {
    label: 'NDVI',
    name: 'Normalized Difference Vegetation Index',
    formula: '(NIR - Red) / (NIR + Red)',
    range: [-1, 1],
    riskThreshold: 0.25,
    description: 'Measures vegetation density. Low NDVI indicates sparse vegetation and poor natural water absorption.',
  },
  ndbi: {
    label: 'NDBI',
    name: 'Normalized Difference Built-up Index',
    formula: '(SWIR - NIR) / (SWIR + NIR)',
    range: [-1, 1],
    riskThreshold: 0.45,
    description: 'Identifies built-up surfaces. High NDBI indicates impervious surfaces that increase runoff.',
  },
  ndwi: {
    label: 'NDWI',
    name: 'Normalized Difference Water Index',
    formula: '(Green - NIR) / (Green + NIR)',
    range: [-1, 1],
    riskThreshold: 0.30,
    description: 'Detects surface water bodies. High NDWI indicates waterlogged or flooded areas.',
  },
}

import React from 'react'
import { Database, Satellite, Brain, FlaskConical, Globe, Layers, ArrowRight, ChevronRight, Activity } from 'lucide-react'
import { SectionHeader } from '../components/ui'
import { RISK_COLORS, RISK_LABELS } from '../data/constants'

const SECTIONS = [
  {
    title: 'Data Sources', icon: Database, color: '#3b82f6',
    items: [
      'OpenWeatherMap API — real-time rainfall, temperature, humidity & wind',
      'WeatherAPI.com — hourly forecast and precipitation data',
      'NASA POWER API — climate and solar data',
      'OpenStreetMap — base mapping and road network data',
      'Simulated DEM / elevation for non-SRTM-covered areas',
      'Synthetic Indian urban flood dataset (ML training)',
      'IMD historical flood occurrence records (reference only)',
    ],
  },
  {
    title: 'Remote Sensing Indices', icon: Satellite, color: '#10b981',
    items: [
      'NDVI (NIR−Red)/(NIR+Red) — Vegetation density, absorption capacity',
      'NDBI (SWIR−NIR)/(SWIR+NIR) — Built-up surface detection',
      'NDWI (Green−NIR)/(Green+NIR) — Water body identification',
      'LULC — Land Use / Land Cover classification (simulated)',
      'DEM — Digital Elevation Model for flood inundation depth',
      'Slope analysis — terrain gradient and runoff velocity',
      'Drainage density — watershed connectivity index',
    ],
  },
  {
    title: 'Machine Learning Model', icon: Brain, color: '#8b5cf6',
    items: [
      'Algorithm: Random Forest Classifier (scikit-learn)',
      'Training set: 50,000 synthetic Indian urban flood records',
      'Feature count: 12 input variables per prediction',
      'Cross-validated accuracy: 87.4% (5-fold CV)',
      'Optional: XGBoost for ensemble boosting',
      'Model persistence: joblib serialization',
      'Fallback: Weighted rule-based hybrid engine',
    ],
  },
  {
    title: 'GIS Processing', icon: Layers, color: '#f97316',
    items: [
      'Grid generation: 5×5 to 10×10 zone cells per city',
      'Coordinate system: WGS84 (EPSG:4326)',
      'Base map: OpenStreetMap via Leaflet',
      'GeoJSON output for zone polygons',
      'GeoPandas for spatial operations (backend)',
      'Rasterio for raster data processing (optional)',
      'Dynamic grid radius: 5–10 km around city center',
    ],
  },
  {
    title: 'IoT Sensor Network', icon: Activity, color: '#ec4899',
    items: [
      'Simulated IoT water-level sensors at ward boundaries',
      'Real-time WebSocket updates (3-second intervals)',
      'Status thresholds: Normal <60%, Warning 60–80%, Critical >80%',
      'Sensor placement: circular distribution around city center',
      'History buffer: 24-hour rolling water level data',
      'Alert trigger: automatic when critical threshold crossed',
      'Future: Hardware integration with Raspberry Pi / Arduino',
    ],
  },
  {
    title: 'Tech Stack', icon: Globe, color: '#06b6d4',
    items: [
      'Frontend: React 18 + TypeScript + Tailwind CSS',
      'Charts: Recharts + custom SVG visualizations',
      'Maps: Leaflet.js + OpenStreetMap tiles',
      'Backend: Python FastAPI + MongoDB / PostgreSQL+PostGIS',
      'ML: scikit-learn, pandas, numpy, joblib',
      'AI: Claude API (Anthropic) for natural language analysis',
      'PDF: html2canvas + jsPDF for report generation',
    ],
  },
]

const FLOW_STEPS = [
  { label: 'City Search',     sub: 'User query',      color: '#3b82f6' },
  { label: 'Geocoding',       sub: 'Lat/Lon lookup',  color: '#06b6d4' },
  { label: 'Weather API',     sub: 'Live data fetch',  color: '#8b5cf6' },
  { label: 'Grid Generate',   sub: 'GeoJSON zones',   color: '#10b981' },
  { label: 'RS Indices',      sub: 'NDVI/NDBI/NDWI',  color: '#f97316' },
  { label: 'ML Inference',    sub: 'Risk prediction',  color: '#ec4899' },
  { label: 'Score Engine',    sub: '0–100 scoring',    color: '#eab308' },
  { label: 'Dashboard',       sub: 'Visualization',   color: '#22c55e' },
]

const FORMULA_WEIGHTS = [
  { label: 'Rainfall Score',         weight: 30, color: '#3b82f6' },
  { label: 'Base GIS Susceptibility',weight: 20, color: '#8b5cf6' },
  { label: 'Drainage Risk Index',    weight: 15, color: '#f97316' },
  { label: 'Elevation Risk',         weight: 10, color: '#06b6d4' },
  { label: 'Built-up Density Risk',  weight: 10, color: '#ec4899' },
  { label: 'Vegetation Index Risk',  weight:  5, color: '#22c55e' },
  { label: 'Forecast Rainfall Risk', weight:  5, color: '#eab308' },
  { label: 'IoT Sensor Level Risk',  weight:  5, color: '#ef4444' },
]

export const MethodologyPage: React.FC = () => (
  <div className="space-y-8 pb-4">
    <SectionHeader
      title="Methodology & Architecture"
      subtitle="Scientific foundation, data sources, and system design"
    />

    {/* Info sections */}
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {SECTIONS.map(({ title, icon: Icon, color, items }) => (
        <div key={title} className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
              <Icon size={17} style={{ color }} />
            </div>
            <h3 className="font-semibold text-white text-sm">{title}</h3>
          </div>
          <div className="space-y-2">
            {items.map((item, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-slate-400 leading-relaxed">
                <div className="w-1 h-1 rounded-full mt-1.5 shrink-0" style={{ background: color }} />
                {item}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>

    {/* System flow */}
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
      <h3 className="font-semibold text-white mb-5">System Architecture Flow</h3>
      <div className="flex items-center gap-2 overflow-x-auto pb-3">
        {FLOW_STEPS.map(({ label, sub, color }, i) => (
          <React.Fragment key={label}>
            <div className="shrink-0 text-center" style={{ minWidth: 80 }}>
              <div className="w-14 h-14 rounded-2xl mx-auto flex flex-col items-center justify-center border mb-2"
                style={{ background: `${color}15`, borderColor: `${color}30` }}>
                <div className="w-2 h-2 rounded-full" style={{ background: color }} />
              </div>
              <div className="text-xs font-semibold text-white">{label}</div>
              <div className="text-xs text-slate-600">{sub}</div>
            </div>
            {i < FLOW_STEPS.length - 1 && (
              <ArrowRight size={14} className="text-slate-700 shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>

    {/* Risk formula */}
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
      <h3 className="font-semibold text-white mb-2">Flood Risk Score Formula</h3>
      <p className="text-xs text-slate-500 mb-5">Weighted composite of static GIS and dynamic real-time risk factors</p>
      <div className="bg-black/20 rounded-xl p-4 font-mono text-xs text-slate-300 mb-5 leading-loose">
        <div className="text-blue-400 mb-2">// FloodSense Risk Engine v2.0</div>
        <div><span className="text-green-400">FloodRiskScore</span> = (</div>
        {FORMULA_WEIGHTS.map(({ label, weight, color }, i) => (
          <div key={label} className="ml-8" style={{ color }}>
            {weight / 100} × {label.toLowerCase().replace(/ /g,'_')}
            {i < FORMULA_WEIGHTS.length - 1 ? ' +' : ''}
          </div>
        ))}
        <div>) × 100</div>
        <div className="text-slate-500 mt-2">// Normalize to 0–100</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {FORMULA_WEIGHTS.map(({ label, weight, color }) => (
          <div key={label}>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-500 truncate">{label}</span>
              <span className="font-bold ml-2" style={{ color }}>{weight}%</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${weight * 3.33}%`, background: color }} />
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Risk classification */}
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-6">
      <h3 className="font-semibold text-white mb-5">Risk Classification Matrix</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['low','moderate','high','very_high'] as const).map((level, i) => {
          const ranges = ['0 – 25', '26 – 50', '51 – 75', '76 – 100']
          const actions = ['Normal monitoring', 'Enhanced monitoring', 'Alert & mobilise', 'Emergency response']
          const protocols = [
            'Standard protocols, no immediate action',
            'Monitor rainfall, inspect key drains',
            'Alert authorities, restrict prone roads',
            'Activate NDRF/SDRF, mandatory evacuation',
          ]
          return (
            <div key={level} className="rounded-xl p-5" style={{ background: `${RISK_COLORS[level]}10`, border: `1px solid ${RISK_COLORS[level]}30` }}>
              <div className="text-3xl font-black mb-1" style={{ color: RISK_COLORS[level] }}>{ranges[i]}</div>
              <div className="font-bold text-white text-sm mb-1">{RISK_LABELS[level]}</div>
              <div className="text-xs text-slate-500 mb-3">{actions[i]}</div>
              <div className="text-xs text-slate-600 leading-relaxed">{protocols[i]}</div>
            </div>
          )
        })}
      </div>
    </div>

    {/* Limitations & Future scope */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="font-semibold text-white text-sm mb-4">Current Limitations</h3>
        <div className="space-y-2">
          {[
            'Satellite imagery uses simulated index values, not live Sentinel-2',
            'IoT sensor data is simulated — no physical hardware deployed',
            'ML model trained on synthetic data, not real observed flood events',
            'Weather API free tier limits high-frequency updates',
            'No hydrological coupling (HEC-RAS / SWMM) for depth modelling',
            'IMD real-time integration pending API access approval',
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500/60 mt-1 shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="font-semibold text-white text-sm mb-4">Future Scope</h3>
        <div className="space-y-2">
          {[
            'Real-time Sentinel-2 satellite data via Google Earth Engine API',
            'LSTM deep learning for temporal sequence flood prediction',
            'Physical IoT hardware deployment in 50 Indian cities',
            'SMS / WhatsApp alert integration for citizens (Twilio)',
            'Hydrological model coupling for inundation depth maps',
            'Mobile app for field emergency responders',
            'Integration with IMD Nowcast and numerical weather models',
            'Multi-hazard assessment: cyclone, landslide, drought',
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
              <ChevronRight size={10} className="text-blue-400 mt-0.5 shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
)

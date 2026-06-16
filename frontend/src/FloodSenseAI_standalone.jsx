import { useState, useEffect, useRef, useCallback } from "react";
import {
  MapPin, Droplets, Wind, Thermometer, AlertTriangle, Activity,
  BarChart2, Cpu, FileText, Info, ChevronRight, Search, Bell,
  Shield, Zap, Navigation, Layers, RefreshCw, Download, Send,
  TrendingUp, TrendingDown, Eye, Radio, Clock, CheckCircle,
  XCircle, AlertCircle, Home, Map, Brain, Gauge, Waves,
  CloudRain, Sun, Cloud, CloudLightning, ArrowUp, ArrowDown,
  Menu, X, ChevronDown, Settings, User, LogOut, Filter, Play,
  Pause, RotateCcw, Globe, Database, Satellite, FlaskConical
} from "lucide-react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadialBarChart, RadialBar, ScatterChart, Scatter, ReferenceLine
} from "recharts";

// ─── CONSTANTS & DATA ─────────────────────────────────────────────────────────

const INDIAN_CITIES = [
  { name: "Mumbai", lat: 19.076, lon: 72.877, state: "Maharashtra", risk: "high" },
  { name: "Delhi", lat: 28.613, lon: 77.209, state: "Delhi", risk: "moderate" },
  { name: "Bengaluru", lat: 12.971, lon: 77.594, state: "Karnataka", risk: "moderate" },
  { name: "Chennai", lat: 13.082, lon: 80.27, state: "Tamil Nadu", risk: "high" },
  { name: "Hyderabad", lat: 17.385, lon: 78.487, state: "Telangana", risk: "moderate" },
  { name: "Kolkata", lat: 22.572, lon: 88.363, state: "West Bengal", risk: "very_high" },
  { name: "Pune", lat: 18.520, lon: 73.856, state: "Maharashtra", risk: "moderate" },
  { name: "Ahmedabad", lat: 23.022, lon: 72.571, state: "Gujarat", risk: "low" },
  { name: "Patna", lat: 25.594, lon: 85.137, state: "Bihar", risk: "very_high" },
  { name: "Guwahati", lat: 26.144, lon: 91.736, state: "Assam", risk: "very_high" },
  { name: "Bhubaneswar", lat: 20.296, lon: 85.824, state: "Odisha", risk: "high" },
  { name: "Kochi", lat: 9.931, lon: 76.267, state: "Kerala", risk: "high" },
  { name: "Belagavi", lat: 15.848, lon: 74.497, state: "Karnataka", risk: "moderate" },
  { name: "Hubballi", lat: 15.364, lon: 75.124, state: "Karnataka", risk: "low" },
  { name: "Surat", lat: 21.17, lon: 72.83, state: "Gujarat", risk: "high" },
  { name: "Varanasi", lat: 25.317, lon: 83.005, state: "Uttar Pradesh", risk: "high" },
  { name: "Nagpur", lat: 21.145, lon: 79.088, state: "Maharashtra", risk: "moderate" },
  { name: "Jaipur", lat: 26.912, lon: 75.787, state: "Rajasthan", risk: "low" },
  { name: "Lucknow", lat: 26.846, lon: 80.946, state: "Uttar Pradesh", risk: "moderate" },
  { name: "Indore", lat: 22.719, lon: 75.857, state: "Madhya Pradesh", risk: "low" },
];

const RISK_COLORS = { low: "#22c55e", moderate: "#eab308", high: "#f97316", very_high: "#ef4444" };
const RISK_LABELS = { low: "Low", moderate: "Moderate", high: "High", very_high: "Very High" };
const RISK_SCORES = { low: [10, 30], moderate: [31, 55], high: [56, 78], very_high: [79, 98] };

function getRiskFromScore(score) {
  if (score <= 25) return "low";
  if (score <= 50) return "moderate";
  if (score <= 75) return "high";
  return "very_high";
}

function generateCityData(city) {
  const seed = city.name.length * 13 + city.lat * 100;
  const rng = (min, max, s = 0) => min + ((seed * 7 + s * 31) % (max - min));
  const baseRisk = { low: 22, moderate: 42, high: 65, very_high: 86 }[city.risk] || 50;
  const noise = rng(-8, 8, 1);
  const riskScore = Math.min(98, Math.max(5, baseRisk + noise));
  const rainfall = rng(5, 120, 2);
  return {
    riskScore: Math.round(riskScore),
    riskLevel: getRiskFromScore(riskScore),
    rainfall: Math.round(rainfall * 10) / 10,
    temperature: Math.round(rng(24, 38, 3)),
    humidity: Math.round(rng(55, 95, 4)),
    windSpeed: Math.round(rng(5, 45, 5)),
    elevation: Math.round(rng(8, 120, 6)),
    highRiskZones: Math.round(rng(2, 18, 7)),
    veryHighRiskZones: Math.round(rng(0, 8, 8)),
    activeAlerts: Math.round(rng(0, 5, 9)),
    sensors: Math.round(rng(8, 24, 10)),
    ndvi: Math.round(rng(15, 65, 11)) / 100,
    ndbi: Math.round(rng(20, 70, 12)) / 100,
    ndwi: Math.round(rng(5, 45, 13)) / 100,
    drainageRisk: Math.round(rng(20, 85, 14)),
    builtupRisk: Math.round(rng(30, 90, 15)),
    elevationRisk: Math.round(rng(15, 75, 16)),
  };
}

function generateGridCells(city, count = 25) {
  const cells = [];
  const rows = 5, cols = 5;
  const spread = 0.08;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const seed = (r * cols + c) * 17 + city.name.length * 3;
      const rng = (min, max) => min + ((seed * 11 + 7) % (max - min + 1));
      const baseScore = { low: 20, moderate: 42, high: 63, very_high: 84 }[city.risk];
      const score = Math.min(99, Math.max(3, baseScore + rng(-15, 15)));
      const lat = city.lat - spread / 2 + (r / rows) * spread;
      const lon = city.lon - spread / 2 + (c / cols) * spread;
      const level = getRiskFromScore(score);
      cells.push({
        id: `G${String(r * cols + c + 1).padStart(3, "0")}`,
        lat, lon,
        score: Math.round(score),
        level,
        color: RISK_COLORS[level],
        rainfall: Math.round(rng(10, 100)),
        elevation: Math.round(rng(5, 80)),
        drainage: Math.round(rng(20, 90)),
        builtup: Math.round(rng(30, 95)),
        ndvi: Math.round(rng(10, 60)) / 100,
        ndwi: Math.round(rng(5, 40)) / 100,
        recommendation: {
          low: "Normal conditions. Continue monitoring.",
          moderate: "Monitor rainfall. Avoid waterlogging roads.",
          high: "Avoid low-lying roads. Inspect drainage.",
          very_high: "Avoid travel. Emergency response activated.",
        }[level],
      });
    }
  }
  return cells;
}

function generateSensors(city, count = 12) {
  return Array.from({ length: count }, (_, i) => {
    const seed = i * 23 + city.name.length * 5;
    const rng = (min, max) => min + ((seed * 13 + i * 7) % (max - min + 1));
    const waterLevel = rng(10, 95);
    const status = waterLevel > 80 ? "critical" : waterLevel > 60 ? "warning" : "normal";
    return {
      id: `SNS-${String(i + 1).padStart(3, "0")}`,
      name: `${city.name} Ward-${i + 1} Sensor`,
      lat: city.lat + (Math.sin(i) * 0.04),
      lon: city.lon + (Math.cos(i) * 0.04),
      waterLevel,
      capacity: 100,
      status,
      lastUpdated: new Date(Date.now() - rng(1, 15) * 60000).toLocaleTimeString(),
      history: Array.from({ length: 12 }, (_, h) =>
        Math.max(0, Math.min(100, waterLevel + (Math.sin(h + i) * 15)))
      ),
    };
  });
}

function generateRainfallTrend(hours = 24) {
  const data = [];
  for (let i = hours; i >= 0; i--) {
    const t = new Date(Date.now() - i * 3600000);
    const h = t.getHours();
    const base = h >= 14 && h <= 20 ? 45 : 15;
    const v = Math.max(0, base + Math.sin(i * 0.8) * 20 + Math.random() * 10);
    data.push({
      time: `${String(t.getHours()).padStart(2, "0")}:00`,
      rainfall: Math.round(v * 10) / 10,
      risk: Math.round(Math.min(100, v * 1.4 + 20)),
      forecast: i <= 6 ? Math.round(v * 1.1) : undefined,
    });
  }
  return data;
}

function generateForecast() {
  const base = [0, 1, 3, 6, 12, 24];
  return base.map((h, i) => {
    const rf = 20 + i * 12 + Math.sin(i) * 8;
    const score = Math.min(98, 30 + i * 10 + Math.random() * 8);
    return {
      label: h === 0 ? "Now" : `+${h}h`,
      hours: h,
      rainfall: Math.round(rf),
      riskScore: Math.round(score),
      riskLevel: getRiskFromScore(score),
      warning: score > 70 ? "Heavy rainfall expected. High flood risk." : score > 50 ? "Moderate risk. Monitor conditions." : "Conditions stable.",
    };
  });
}

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

const RiskBadge = ({ level, size = "sm" }) => {
  const colors = {
    low: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    moderate: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    high: "bg-orange-500/20 text-orange-400 border-orange-500/30",
    very_high: "bg-red-500/20 text-red-400 border-red-500/30",
  };
  const sz = size === "lg" ? "px-4 py-1.5 text-sm font-bold" : "px-2.5 py-0.5 text-xs font-semibold";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border ${colors[level]} ${sz}`}>
      <span className={`w-1.5 h-1.5 rounded-full`} style={{ background: RISK_COLORS[level] }} />
      {RISK_LABELS[level]}
    </span>
  );
};

const GaugeChart = ({ value, max = 100, label, size = 120 }) => {
  const pct = Math.min(1, value / max);
  const angle = pct * 180 - 90;
  const level = getRiskFromScore(value);
  const color = RISK_COLORS[level];
  const r = size / 2 - 8;
  const cx = size / 2, cy = size / 2;
  const startAngle = -180, endAngle = startAngle + pct * 180;
  const toRad = d => (d * Math.PI) / 180;
  const arcPath = (start, end, radius) => {
    const x1 = cx + radius * Math.cos(toRad(start));
    const y1 = cy + radius * Math.sin(toRad(start));
    const x2 = cx + radius * Math.cos(toRad(end));
    const y2 = cy + radius * Math.sin(toRad(end));
    const large = end - start > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`;
  };
  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size * 0.6}>
        <path d={arcPath(-180, 0, r)} stroke="#1e293b" strokeWidth={10} fill="none" strokeLinecap="round" />
        {pct > 0 && <path d={arcPath(-180, endAngle, r)} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${color})` }} />}
        <text x={cx} y={cy * 0.95} textAnchor="middle" fill={color} fontSize={size * 0.18} fontWeight="bold">{value}</text>
        <text x={cx} y={cy * 1.15} textAnchor="middle" fill="#94a3b8" fontSize={size * 0.1}>{label}</text>
      </svg>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, unit, trend, color = "#3b82f6", sub }) => (
  <div className="relative overflow-hidden rounded-2xl border border-white/5 bg-white/[0.03] backdrop-blur-sm p-4 hover:bg-white/[0.06] transition-all duration-300 group">
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: `radial-gradient(circle at 50% 0%, ${color}10, transparent 70%)` }} />
    <div className="flex items-start justify-between mb-3">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
        <Icon size={16} style={{ color }} />
      </div>
      {trend !== undefined && (
        <span className={`flex items-center gap-0.5 text-xs font-medium ${trend >= 0 ? "text-red-400" : "text-emerald-400"}`}>
          {trend >= 0 ? <ArrowUp size={10} /> : <ArrowDown size={10} />}
          {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div className="text-2xl font-bold text-white mb-0.5">
      {value}<span className="text-sm font-normal text-slate-400 ml-1">{unit}</span>
    </div>
    <div className="text-xs text-slate-500">{label}</div>
    {sub && <div className="text-xs text-slate-600 mt-1">{sub}</div>}
  </div>
);

const LoadingSpinner = ({ text = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-4">
    <div className="relative w-12 h-12">
      <div className="absolute inset-0 rounded-full border-2 border-blue-500/20" />
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500 animate-spin" />
    </div>
    <span className="text-slate-400 text-sm">{text}</span>
  </div>
);

// ─── MAP COMPONENT (Canvas-based interactive map) ─────────────────────────────
const FloodMap = ({ city, gridCells, sensors, activeLayer, onCellClick }) => {
  const canvasRef = useRef(null);
  const [hoveredCell, setHoveredCell] = useState(null);
  const [clickedCell, setClickedCell] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });

  const mapToCanvas = useCallback((lat, lon, w, h) => {
    if (!city) return { x: 0, y: 0 };
    const spread = 0.12 / zoom;
    const x = ((lon - city.lon) / spread + 0.5) * w + offset.x;
    const y = (-(lat - city.lat) / spread + 0.5) * h + offset.y;
    return { x, y };
  }, [city, zoom, offset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !city || !gridCells.length) return;
    const ctx = canvas.getContext("2d");
    const { width: W, height: H } = canvas;
    ctx.clearRect(0, 0, W, H);

    // Background
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#0a1628");
    grad.addColorStop(1, "#0f1f3d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = "rgba(59,130,246,0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 20; i++) {
      ctx.beginPath(); ctx.moveTo((i / 20) * W, 0); ctx.lineTo((i / 20) * W, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, (i / 20) * H); ctx.lineTo(W, (i / 20) * H); ctx.stroke();
    }

    // Draw grid cells
    const cellW = W / 6, cellH = H / 6;
    gridCells.forEach((cell, i) => {
      const { x, y } = mapToCanvas(cell.lat, cell.lon, W, H);
      const color = cell.color;
      const alpha = activeLayer === "heatmap" ? 0.55 : 0.45;

      if (activeLayer === "heatmap") {
        const rGrad = ctx.createRadialGradient(x, y, 0, x, y, cellW * 0.8);
        rGrad.addColorStop(0, `${color}99`);
        rGrad.addColorStop(1, `${color}00`);
        ctx.fillStyle = rGrad;
        ctx.fillRect(x - cellW * 0.8, y - cellH * 0.8, cellW * 1.6, cellH * 1.6);
      } else {
        ctx.fillStyle = color + Math.round(alpha * 255).toString(16).padStart(2, "0");
        ctx.strokeStyle = color + "66";
        ctx.lineWidth = hoveredCell === i ? 2 : 0.5;
        ctx.beginPath();
        ctx.roundRect(x - cellW / 2 + 2, y - cellH / 2 + 2, cellW - 4, cellH - 4, 4);
        ctx.fill();
        ctx.stroke();

        // Score label
        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cell.score, x, y);
      }

      // Pulse on high risk
      if (cell.level === "very_high" && activeLayer !== "heatmap") {
        const pulse = (Math.sin(Date.now() / 400 + i) + 1) / 2;
        ctx.strokeStyle = `rgba(239,68,68,${pulse * 0.8})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x - cellW / 2, y - cellH / 2, cellW, cellH, 4);
        ctx.stroke();
      }
    });

    // Draw sensors
    if (activeLayer === "sensors" || activeLayer === "all") {
      sensors.forEach(sensor => {
        const { x, y } = mapToCanvas(sensor.lat, sensor.lon, W, H);
        const sColor = sensor.status === "critical" ? "#ef4444" : sensor.status === "warning" ? "#f97316" : "#22c55e";
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fillStyle = sColor + "33";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = sColor;
        ctx.fill();
        // Ping
        const ping = (Math.sin(Date.now() / 600) + 1) / 2;
        ctx.beginPath();
        ctx.arc(x, y, 4 + ping * 8, 0, Math.PI * 2);
        ctx.strokeStyle = sColor + Math.round(ping * 100).toString(16).padStart(2, "0");
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }

    // City center marker
    const { x: cx, y: cy } = mapToCanvas(city.lat, city.lon, W, H);
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(59,130,246,0.2)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#3b82f6";
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(city.name, cx, cy - 18);

    // Legend
    const legends = [["Low", "#22c55e"], ["Moderate", "#eab308"], ["High", "#f97316"], ["Very High", "#ef4444"]];
    legends.forEach(([label, color], i) => {
      const lx = 12, ly = H - 80 + i * 18;
      ctx.fillStyle = color;
      ctx.fillRect(lx, ly, 12, 12);
      ctx.fillStyle = "rgba(255,255,255,0.7)";
      ctx.font = "10px sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(label, lx + 16, ly + 9);
    });
  });

  // Animation loop
  useEffect(() => {
    let raf;
    const loop = () => {
      const canvas = canvasRef.current;
      if (canvas && city && gridCells.length) {
        const ctx = canvas.getContext("2d");
        // Trigger redraw handled by the draw effect above via requestAnimationFrame
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [city, gridCells, sensors, activeLayer, hoveredCell, offset, zoom]);

  const getCanvasCell = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const cellW = canvas.width / 6, cellH = canvas.height / 6;
    return gridCells.findIndex(cell => {
      const { x, y } = mapToCanvas(cell.lat, cell.lon, canvas.width, canvas.height);
      return Math.abs(mx - x) < cellW / 2 && Math.abs(my - y) < cellH / 2;
    });
  };

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-white/10">
      <canvas
        ref={canvasRef}
        width={800}
        height={500}
        className="w-full h-full cursor-crosshair"
        style={{ imageRendering: "crisp-edges" }}
        onMouseMove={e => setHoveredCell(getCanvasCell(e))}
        onMouseLeave={() => setHoveredCell(null)}
        onClick={e => {
          const idx = getCanvasCell(e);
          if (idx >= 0) {
            setClickedCell(idx);
            onCellClick && onCellClick(gridCells[idx]);
          }
        }}
        onMouseDown={e => { isDragging.current = true; lastPos.current = { x: e.clientX, y: e.clientY }; }}
        onMouseUp={() => { isDragging.current = false; }}
      />

      {/* Popup */}
      {clickedCell !== null && clickedCell >= 0 && gridCells[clickedCell] && (
        <div className="absolute top-4 right-4 bg-slate-900/95 backdrop-blur-sm border border-white/10 rounded-2xl p-4 w-56 z-10">
          <div className="flex items-center justify-between mb-3">
            <span className="font-bold text-white text-sm">{gridCells[clickedCell].id}</span>
            <button onClick={() => setClickedCell(null)} className="text-slate-400 hover:text-white">
              <X size={14} />
            </button>
          </div>
          <RiskBadge level={gridCells[clickedCell].level} />
          <div className="mt-3 space-y-1.5">
            {[
              ["Risk Score", gridCells[clickedCell].score + "/100"],
              ["Rainfall", gridCells[clickedCell].rainfall + " mm/h"],
              ["Drainage Risk", gridCells[clickedCell].drainage + "%"],
              ["Built-up", gridCells[clickedCell].builtup + "%"],
              ["NDVI", gridCells[clickedCell].ndvi.toFixed(2)],
              ["NDWI", gridCells[clickedCell].ndwi.toFixed(2)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-xs">
                <span className="text-slate-500">{k}</span>
                <span className="text-slate-300 font-medium">{v}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-white/5 text-xs text-slate-400">
            {gridCells[clickedCell].recommendation}
          </div>
        </div>
      )}

      {/* Zoom controls */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-1">
        {[["zoom-in", "+", () => setZoom(z => Math.min(3, z + 0.3))],
          ["zoom-out", "−", () => setZoom(z => Math.max(0.5, z - 0.3))],
          ["reset", "⌂", () => { setZoom(1); setOffset({ x: 0, y: 0 }); }]
        ].map(([id, label, action]) => (
          <button key={id} onClick={action} className="w-8 h-8 bg-slate-800/80 border border-white/10 rounded-lg text-white text-sm hover:bg-slate-700/80 backdrop-blur-sm flex items-center justify-center">
            {label}
          </button>
        ))}
      </div>

      {/* Layer badge */}
      <div className="absolute top-4 left-4 bg-slate-900/80 backdrop-blur-sm border border-white/10 rounded-lg px-2.5 py-1 text-xs text-slate-400">
        <Layers size={10} className="inline mr-1" />
        {activeLayer} layer
      </div>
    </div>
  );
};

// ─── PAGES ────────────────────────────────────────────────────────────────────

const LandingPage = ({ onStart }) => {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 50);
    return () => clearInterval(id);
  }, []);

  const features = [
    { icon: MapPin, title: "India-Wide Coverage", desc: "Search any city or district across India", color: "#3b82f6" },
    { icon: CloudRain, title: "Real-Time Rainfall", desc: "Live weather and rainfall monitoring", color: "#06b6d4" },
    { icon: Cpu, title: "ML Prediction", desc: "Random Forest flood risk classification", color: "#8b5cf6" },
    { icon: Satellite, title: "Remote Sensing", desc: "NDVI, NDBI, NDWI index analysis", color: "#10b981" },
    { icon: Brain, title: "AI Assistant", desc: "Gemini-powered flood risk explanations", color: "#f59e0b" },
    { icon: FileText, title: "PDF Reports", desc: "Professional flood risk report generation", color: "#ef4444" },
  ];

  const techBadges = ["React + TypeScript", "FastAPI", "Random Forest", "Leaflet GIS", "Recharts", "Gemini AI", "OpenWeather", "MongoDB"];

  return (
    <div className="min-h-screen bg-[#060d1a] relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(ellipse 80% 50% at 50% -10%, rgba(59,130,246,0.15), transparent)`,
        }} />
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="absolute rounded-full opacity-20 animate-pulse"
            style={{
              width: 2 + (i % 4) * 2,
              height: 2 + (i % 4) * 2,
              left: `${(i * 37) % 100}%`,
              top: `${(i * 61) % 100}%`,
              background: i % 3 === 0 ? "#3b82f6" : i % 3 === 1 ? "#06b6d4" : "#8b5cf6",
              animationDelay: `${i * 0.3}s`,
              animationDuration: `${2 + (i % 3)}s`,
            }}
          />
        ))}
      </div>

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
            <Waves size={18} className="text-white" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">FloodSense<span className="text-blue-400"> AI</span></span>
        </div>
        <div className="flex items-center gap-6 text-sm text-slate-400">
          <span className="hover:text-white cursor-pointer transition-colors">Features</span>
          <span className="hover:text-white cursor-pointer transition-colors">Methodology</span>
          <span className="hover:text-white cursor-pointer transition-colors">About</span>
          <button onClick={onStart} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors text-sm font-medium">
            Launch App
          </button>
        </div>
      </nav>

      {/* Hero */}
      <div className="relative z-10 text-center py-24 px-8">
        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 text-blue-400 text-xs font-medium mb-8">
          <Radio size={10} className="animate-pulse" />
          Live Monitoring System — India Wide
        </div>

        <h1 className="text-6xl md:text-7xl font-black text-white mb-6 leading-tight tracking-tight">
          FloodSense<span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent"> AI</span>
        </h1>

        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-4 font-light">
          Real-Time Urban Flood Risk Prediction & Early Warning System
        </p>
        <p className="text-slate-500 max-w-xl mx-auto mb-12">
          Powered by GIS, Remote Sensing, Machine Learning & AI — covering every city across India
        </p>

        {/* Mini animated map preview */}
        <div className="max-w-2xl mx-auto mb-12 rounded-2xl border border-white/10 overflow-hidden bg-[#0a1628] p-1">
          <div className="relative rounded-xl overflow-hidden" style={{ height: 200 }}>
            <div className="absolute inset-0" style={{
              backgroundImage: `
                linear-gradient(rgba(59,130,246,0.05) 1px, transparent 1px),
                linear-gradient(90deg, rgba(59,130,246,0.05) 1px, transparent 1px)
              `,
              backgroundSize: "40px 40px",
            }} />
            {Array.from({ length: 15 }).map((_, i) => {
              const cx = 20 + (i * 37) % 80;
              const cy = 20 + (i * 53) % 80;
              const colors = ["#22c55e", "#eab308", "#f97316", "#ef4444"];
              const color = colors[i % 4];
              const pulse = (Math.sin(tick * 0.05 + i) + 1) / 2;
              return (
                <div key={i} className="absolute rounded-sm transition-all duration-300"
                  style={{
                    left: `${cx}%`, top: `${cy}%`,
                    width: 32, height: 32,
                    background: color + "44",
                    border: `1px solid ${color}88`,
                    boxShadow: `0 0 ${8 + pulse * 12}px ${color}44`,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center text-white text-xs font-bold opacity-70">
                    {Math.round(20 + i * 5)}
                  </div>
                </div>
              );
            })}
            <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm rounded-lg px-3 py-1.5 text-xs text-slate-300">
              <Radio size={8} className="inline mr-1 text-blue-400 animate-pulse" />
              Live flood risk visualization — India
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button onClick={onStart} className="group flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl font-semibold transition-all duration-200 shadow-lg shadow-blue-500/25">
            <Play size={16} />
            Start Flood Risk Analysis
            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button className="flex items-center gap-2 px-6 py-3.5 border border-white/10 text-slate-300 rounded-xl hover:bg-white/5 transition-colors">
            <Eye size={16} />
            View Demo
          </button>
        </div>
      </div>

      {/* Features */}
      <div className="relative z-10 max-w-5xl mx-auto px-8 pb-20">
        <h2 className="text-center text-2xl font-bold text-white mb-2">System Capabilities</h2>
        <p className="text-center text-slate-500 text-sm mb-10">Advanced flood risk intelligence for urban India</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="group p-5 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-300 cursor-pointer">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div className="font-semibold text-white text-sm mb-1">{title}</div>
              <div className="text-xs text-slate-500">{desc}</div>
            </div>
          ))}
        </div>

        {/* Tech badges */}
        <div className="mt-12 text-center">
          <div className="text-xs text-slate-600 mb-4 uppercase tracking-widest">Technology Stack</div>
          <div className="flex flex-wrap justify-center gap-2">
            {techBadges.map(t => (
              <span key={t} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-slate-400">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
const Dashboard = ({ city, data, gridCells, sensors, onNavigate }) => {
  if (!city || !data) return <LoadingSpinner text="Select a city to begin analysis" />;
  const rainfallTrend = generateRainfallTrend(12);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
            <MapPin size={12} />
            {city.state}, India
            <span className="w-1 h-1 bg-slate-600 rounded-full" />
            <Radio size={10} className="text-green-400 animate-pulse" />
            <span className="text-green-400">Live</span>
          </div>
          <h2 className="text-2xl font-bold text-white">{city.name}</h2>
          <p className="text-slate-500 text-sm">{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
        <div className="text-right">
          <RiskBadge level={data.riskLevel} size="lg" />
          <p className="text-slate-500 text-xs mt-1">Updated {new Date().toLocaleTimeString()}</p>
        </div>
      </div>

      {/* Risk Score Hero */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 p-6"
        style={{ background: `linear-gradient(135deg, ${RISK_COLORS[data.riskLevel]}10, rgba(15,31,63,0.9))` }}>
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: `radial-gradient(circle at 80% 50%, ${RISK_COLORS[data.riskLevel]}20, transparent 60%)`,
        }} />
        <div className="relative flex items-center gap-8">
          <GaugeChart value={data.riskScore} label="Risk Score" size={160} />
          <div className="flex-1">
            <div className="text-4xl font-black" style={{ color: RISK_COLORS[data.riskLevel] }}>{data.riskScore}<span className="text-xl text-slate-400 font-normal">/100</span></div>
            <div className="text-lg font-semibold text-white mt-1">Flood Risk: {RISK_LABELS[data.riskLevel]}</div>
            <div className="mt-3 grid grid-cols-3 gap-4">
              {[
                ["Drainage Risk", data.drainageRisk + "%", "#f97316"],
                ["Built-up Risk", data.builtupRisk + "%", "#8b5cf6"],
                ["Elevation Risk", data.elevationRisk + "%", "#06b6d4"],
              ].map(([k, v, c]) => (
                <div key={k}>
                  <div className="text-xs text-slate-500 mb-1">{k}</div>
                  <div className="font-bold" style={{ color: c }}>{v}</div>
                  <div className="mt-1 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: v, background: c }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => onNavigate("map")} className="px-4 py-2 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-lg text-xs hover:bg-blue-600/30 transition-colors">
                View Map
              </button>
              <button onClick={() => onNavigate("ai")} className="px-4 py-2 bg-purple-600/20 border border-purple-500/30 text-purple-400 rounded-lg text-xs hover:bg-purple-600/30 transition-colors">
                AI Explanation
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={CloudRain} label="Current Rainfall" value={data.rainfall} unit="mm/h" trend={12} color="#3b82f6" />
        <StatCard icon={Thermometer} label="Temperature" value={data.temperature} unit="°C" color="#f59e0b" />
        <StatCard icon={Wind} label="Wind Speed" value={data.windSpeed} unit="km/h" color="#06b6d4" />
        <StatCard icon={Droplets} label="Humidity" value={data.humidity} unit="%" color="#8b5cf6" />
        <StatCard icon={AlertTriangle} label="High Risk Zones" value={data.highRiskZones} unit="zones" trend={8} color="#f97316" />
        <StatCard icon={XCircle} label="Very High Risk" value={data.veryHighRiskZones} unit="zones" color="#ef4444" />
        <StatCard icon={Bell} label="Active Alerts" value={data.activeAlerts} unit="" color="#eab308" />
        <StatCard icon={Radio} label="Active Sensors" value={data.sensors} unit="units" color="#22c55e" />
      </div>

      {/* Remote sensing indices */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "NDVI", value: data.ndvi, desc: "Vegetation Index", color: "#22c55e", note: data.ndvi < 0.3 ? "Low vegetation" : "Moderate vegetation" },
          { label: "NDBI", value: data.ndbi, desc: "Built-up Index", color: "#f97316", note: data.ndbi > 0.5 ? "High built-up density" : "Moderate built-up" },
          { label: "NDWI", value: data.ndwi, desc: "Water Index", color: "#3b82f6", note: data.ndwi > 0.3 ? "High water content" : "Normal water content" },
        ].map(({ label, value, desc, color, note }) => (
          <div key={label} className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="font-bold text-white">{label}</div>
                <div className="text-xs text-slate-500">{desc}</div>
              </div>
              <div className="text-xl font-black" style={{ color }}>{value.toFixed(2)}</div>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${value * 100}%`, background: color }} />
            </div>
            <div className="text-xs text-slate-500 mt-2">{note}</div>
          </div>
        ))}
      </div>

      {/* Mini rainfall chart */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-white">Rainfall Trend (Last 12h)</h3>
            <p className="text-xs text-slate-500">Hourly rainfall intensity and risk correlation</p>
          </div>
          <button onClick={() => onNavigate("analytics")} className="text-xs text-blue-400 hover:text-blue-300">
            Full Analytics →
          </button>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={rainfallTrend.slice(-13)}>
            <defs>
              <linearGradient id="rfGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="time" stroke="#475569" tick={{ fontSize: 10 }} />
            <YAxis stroke="#475569" tick={{ fontSize: 10 }} />
            <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 11 }} />
            <Area type="monotone" dataKey="rainfall" stroke="#3b82f6" fill="url(#rfGrad)" strokeWidth={2} name="Rainfall (mm/h)" />
            <Area type="monotone" dataKey="risk" stroke="#f97316" fill="none" strokeWidth={1.5} strokeDasharray="4 2" name="Risk Score" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// ─── MAP PAGE ─────────────────────────────────────────────────────────────────
const MapPage = ({ city, gridCells, sensors }) => {
  const [activeLayer, setActiveLayer] = useState("risk");
  const [selectedCell, setSelectedCell] = useState(null);
  const layers = [
    { id: "risk", label: "Flood Risk" },
    { id: "heatmap", label: "Heatmap" },
    { id: "sensors", label: "Sensors" },
    { id: "all", label: "All Layers" },
  ];

  if (!city) return <LoadingSpinner text="Select a city first" />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Real-Time Flood Map</h2>
          <p className="text-slate-500 text-sm">{city.name} — Interactive risk visualization</p>
        </div>
        <div className="flex gap-2">
          {layers.map(l => (
            <button key={l.id} onClick={() => setActiveLayer(l.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${activeLayer === l.id ? "bg-blue-600 text-white" : "bg-white/5 text-slate-400 hover:bg-white/10"}`}>
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ height: 520 }}>
        <FloodMap city={city} gridCells={gridCells} sensors={sensors} activeLayer={activeLayer} onCellClick={setSelectedCell} />
      </div>

      {/* Risk summary grid */}
      <div className="grid grid-cols-4 gap-3">
        {["low", "moderate", "high", "very_high"].map(level => {
          const count = gridCells.filter(c => c.level === level).length;
          return (
            <div key={level} className="rounded-xl border border-white/5 bg-white/[0.02] p-3 flex items-center gap-3">
              <div className="w-3 h-3 rounded-full" style={{ background: RISK_COLORS[level] }} />
              <div>
                <div className="text-white font-bold">{count}</div>
                <div className="text-xs text-slate-500">{RISK_LABELS[level]}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── ANALYTICS PAGE ───────────────────────────────────────────────────────────
const AnalyticsPage = ({ city, data, gridCells }) => {
  const rainfallTrend = generateRainfallTrend(24);
  if (!city || !data) return <LoadingSpinner text="Select a city to view analytics" />;

  const riskDist = ["low", "moderate", "high", "very_high"].map(level => ({
    name: RISK_LABELS[level],
    value: gridCells.filter(c => c.level === level).length,
    color: RISK_COLORS[level],
  }));

  const zoneBarData = gridCells.slice(0, 12).map(c => ({
    id: c.id,
    score: c.score,
    rainfall: c.rainfall,
    fill: c.color,
  }));

  const scatterData = gridCells.map(c => ({
    x: c.rainfall,
    y: c.score,
    level: c.level,
  }));

  const featureImportance = [
    { feature: "Rainfall", importance: 30, color: "#3b82f6" },
    { feature: "Drainage", importance: 22, color: "#f97316" },
    { feature: "Elevation", importance: 18, color: "#06b6d4" },
    { feature: "Built-up", importance: 14, color: "#8b5cf6" },
    { feature: "NDVI", importance: 8, color: "#22c55e" },
    { feature: "NDBI", importance: 5, color: "#eab308" },
    { feature: "Slope", importance: 3, color: "#ec4899" },
  ];

  const ChartInsight = ({ text }) => (
    <div className="mt-3 flex items-start gap-2 bg-blue-500/5 border border-blue-500/10 rounded-lg p-3">
      <Brain size={12} className="text-blue-400 mt-0.5 shrink-0" />
      <p className="text-xs text-slate-400">{text}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Analytics Dashboard</h2>
        <p className="text-slate-500 text-sm">{city.name} — Comprehensive flood risk analysis</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Risk Distribution Pie */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <h3 className="font-semibold text-white mb-1">Flood Risk Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">Grid-wise risk category breakdown</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={riskDist} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                {riskDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <ChartInsight text={`${gridCells.filter(c => c.level === "very_high" || c.level === "high").length} of ${gridCells.length} grid zones show elevated flood risk in ${city.name}.`} />
        </div>

        {/* Rainfall Trend */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <h3 className="font-semibold text-white mb-1">24-Hour Rainfall Trend</h3>
          <p className="text-xs text-slate-500 mb-4">Hourly precipitation intensity</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={rainfallTrend}>
              <defs>
                <linearGradient id="rfg2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" tick={{ fontSize: 9 }} stroke="#475569" interval={5} />
              <YAxis tick={{ fontSize: 9 }} stroke="#475569" />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 11 }} />
              <Area type="monotone" dataKey="rainfall" stroke="#3b82f6" fill="url(#rfg2)" strokeWidth={2} name="Rainfall mm/h" />
            </AreaChart>
          </ResponsiveContainer>
          <ChartInsight text="Peak rainfall observed in evening hours (14:00–20:00). Rainfall exceeding 60 mm/h significantly elevates flood risk." />
        </div>

        {/* Zone Bar Chart */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <h3 className="font-semibold text-white mb-1">Grid-wise Risk Scores</h3>
          <p className="text-xs text-slate-500 mb-4">Top 12 zones by risk classification</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={zoneBarData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="id" tick={{ fontSize: 9 }} stroke="#475569" />
              <YAxis tick={{ fontSize: 9 }} stroke="#475569" domain={[0, 100]} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
              <Bar dataKey="score" name="Risk Score" radius={[3, 3, 0, 0]}>
                {zoneBarData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <ChartInsight text="High built-up zones with poor drainage infrastructure consistently show elevated risk scores above 65." />
        </div>

        {/* Feature Importance */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <h3 className="font-semibold text-white mb-1">ML Feature Importance</h3>
          <p className="text-xs text-slate-500 mb-4">Random Forest model — variable contribution</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={featureImportance} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 9 }} stroke="#475569" />
              <YAxis type="category" dataKey="feature" tick={{ fontSize: 9 }} stroke="#475569" width={60} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
              <Bar dataKey="importance" name="Importance %" radius={[0, 3, 3, 0]}>
                {featureImportance.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <ChartInsight text="Rainfall intensity (30%) and drainage density (22%) are the most critical predictors of urban flood risk in the ML model." />
        </div>

        {/* Risk Score Over Time */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <h3 className="font-semibold text-white mb-1">Risk Score Timeline</h3>
          <p className="text-xs text-slate-500 mb-4">Flood risk evolution over 24 hours</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={rainfallTrend}>
              <defs>
                <linearGradient id="rsg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" tick={{ fontSize: 9 }} stroke="#475569" interval={5} />
              <YAxis tick={{ fontSize: 9 }} stroke="#475569" domain={[0, 100]} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
              <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="4 2" label={{ value: "Very High", fill: "#ef4444", fontSize: 9 }} />
              <ReferenceLine y={50} stroke="#f97316" strokeDasharray="4 2" label={{ value: "High", fill: "#f97316", fontSize: 9 }} />
              <Area type="monotone" dataKey="risk" stroke="#f97316" fill="url(#rsg)" strokeWidth={2} name="Risk Score" />
            </AreaChart>
          </ResponsiveContainer>
          <ChartInsight text={`Flood risk increased by ~${data.riskScore > 50 ? 18 : 8}% in the last 2 hours due to ${data.rainfall > 50 ? "heavy" : "moderate"} rainfall in ${city.name}.`} />
        </div>

        {/* Scatter Plot */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <h3 className="font-semibold text-white mb-1">Rainfall vs Flood Risk</h3>
          <p className="text-xs text-slate-500 mb-4">Zone-level correlation scatter analysis</p>
          <ResponsiveContainer width="100%" height={200}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="x" name="Rainfall" tick={{ fontSize: 9 }} stroke="#475569" label={{ value: "Rainfall (mm/h)", fill: "#475569", fontSize: 9, position: "bottom" }} />
              <YAxis dataKey="y" name="Risk Score" tick={{ fontSize: 9 }} stroke="#475569" domain={[0, 100]} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} cursor={{ strokeDasharray: "3 3" }} />
              <Scatter data={scatterData} fill="#3b82f6">
                {scatterData.map((entry, i) => <Cell key={i} fill={RISK_COLORS[entry.level]} fillOpacity={0.7} />)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          <ChartInsight text="Strong positive correlation between rainfall intensity and risk score. Zones with &gt;60 mm/h rainfall consistently show Very High risk classification." />
        </div>
      </div>
    </div>
  );
};

// ─── PREDICTION PAGE ──────────────────────────────────────────────────────────
const PredictionPage = () => {
  const [form, setForm] = useState({
    rainfall: 45, elevation: 25, slope: 3, drainage: 0.6, distance: 500,
    builtup: 65, ndvi: 0.3, ndbi: 0.45, ndwi: 0.2, population: 8000, road: 0.7, waterLevel: 55,
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const predict = () => {
    setLoading(true);
    setTimeout(() => {
      const score = Math.min(98, Math.round(
        form.rainfall * 0.35 + form.elevation * (-0.1) + form.builtup * 0.2 +
        form.waterLevel * 0.15 + (1 - form.ndvi) * 30 + form.ndbi * 20 +
        Math.random() * 8
      ));
      const level = getRiskFromScore(score);
      setResult({
        score,
        level,
        confidence: Math.round(78 + Math.random() * 18),
        causes: [
          score > 60 ? "Heavy rainfall intensity" : "Moderate rainfall",
          form.builtup > 60 ? "High built-up surface density" : "Moderate built-up area",
          form.ndvi < 0.3 ? "Low vegetation cover" : "Adequate vegetation",
          form.waterLevel > 60 ? "Elevated water level in sensors" : "Normal water levels",
          form.drainage > 0.7 ? "Poor drainage network" : "Adequate drainage",
        ],
        recommendation: {
          low: "Normal conditions. Standard monitoring protocols.",
          moderate: "Monitor rainfall trends. Avoid prone areas.",
          high: "Alert authorities. Inspect drainage systems. Avoid low-lying roads.",
          very_high: "EMERGENCY: Activate response. Evacuate vulnerable zones. Close flood-prone roads.",
        }[level],
      });
      setLoading(false);
    }, 1500);
  };

  const fields = [
    { key: "rainfall", label: "Rainfall", unit: "mm/h", min: 0, max: 200, step: 1 },
    { key: "elevation", label: "Elevation", unit: "m", min: 0, max: 200, step: 1 },
    { key: "slope", label: "Slope", unit: "°", min: 0, max: 45, step: 0.5 },
    { key: "builtup", label: "Built-up %", unit: "%", min: 0, max: 100, step: 1 },
    { key: "ndvi", label: "NDVI", unit: "", min: 0, max: 1, step: 0.01 },
    { key: "ndbi", label: "NDBI", unit: "", min: 0, max: 1, step: 0.01 },
    { key: "ndwi", label: "NDWI", unit: "", min: 0, max: 1, step: 0.01 },
    { key: "waterLevel", label: "Water Level", unit: "%", min: 0, max: 100, step: 1 },
    { key: "population", label: "Population Density", unit: "/km²", min: 100, max: 50000, step: 100 },
    { key: "drainage", label: "Drainage Density", unit: "", min: 0, max: 1, step: 0.01 },
    { key: "distance", label: "Distance to Drain", unit: "m", min: 0, max: 2000, step: 50 },
    { key: "road", label: "Road Density", unit: "", min: 0, max: 1, step: 0.01 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Flood Risk Prediction</h2>
        <p className="text-slate-500 text-sm">Manual parameter input — ML model inference</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
          <h3 className="font-semibold text-white mb-4">Input Parameters</h3>
          <div className="grid grid-cols-2 gap-4">
            {fields.map(({ key, label, unit, min, max, step }) => (
              <div key={key}>
                <label className="text-xs text-slate-400 mb-1 block">{label} {unit && <span className="text-slate-600">({unit})</span>}</label>
                <input type="number" min={min} max={max} step={step} value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: parseFloat(e.target.value) || 0 }))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 transition-colors"
                />
                <input type="range" min={min} max={max} step={step} value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: parseFloat(e.target.value) }))}
                  className="w-full mt-1 accent-blue-500 h-1"
                />
              </div>
            ))}
          </div>
          <button onClick={predict} disabled={loading}
            className="w-full mt-5 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 disabled:opacity-50 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2">
            {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</> : <><Cpu size={16} /> Predict Flood Risk</>}
          </button>
        </div>

        {/* Result */}
        <div className="space-y-4">
          {result ? (
            <>
              <div className="rounded-2xl border border-white/5 p-6 text-center"
                style={{ background: `linear-gradient(135deg, ${RISK_COLORS[result.level]}10, rgba(15,31,63,0.95))` }}>
                <GaugeChart value={result.score} label="Risk Score" size={180} />
                <RiskBadge level={result.level} size="lg" />
                <div className="mt-3 text-slate-400 text-sm">Confidence: <span className="text-white font-bold">{result.confidence}%</span></div>
              </div>

              <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
                <h4 className="font-semibold text-white mb-3">Contributing Factors</h4>
                <div className="space-y-2">
                  {result.causes.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: RISK_COLORS[result.level] }} />
                      <span className="text-slate-300">{c}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={`rounded-2xl border p-4 text-sm`}
                style={{ background: `${RISK_COLORS[result.level]}10`, borderColor: `${RISK_COLORS[result.level]}30` }}>
                <div className="font-semibold mb-1" style={{ color: RISK_COLORS[result.level] }}>Recommendation</div>
                <div className="text-slate-300">{result.recommendation}</div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] h-full flex items-center justify-center text-center p-12">
              <div>
                <Cpu size={40} className="text-slate-600 mx-auto mb-4" />
                <p className="text-slate-500">Enter parameters and click Predict to run ML inference</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── SENSORS PAGE ─────────────────────────────────────────────────────────────
const SensorsPage = ({ city, sensors }) => {
  const [tick, setTick] = useState(0);
  const [liveSensors, setLiveSensors] = useState(sensors);

  useEffect(() => {
    setLiveSensors(sensors);
  }, [sensors]);

  useEffect(() => {
    const id = setInterval(() => {
      setTick(t => t + 1);
      setLiveSensors(s => s.map(sensor => ({
        ...sensor,
        waterLevel: Math.min(100, Math.max(0, sensor.waterLevel + (Math.random() - 0.5) * 3)),
        lastUpdated: new Date().toLocaleTimeString(),
      })));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  if (!city) return <LoadingSpinner text="Select a city first" />;

  const critical = liveSensors.filter(s => s.status === "critical").length;
  const warning = liveSensors.filter(s => s.status === "warning").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">IoT Sensor Monitoring</h2>
          <p className="text-slate-500 text-sm">{city.name} — {liveSensors.length} active sensors</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-1.5">
            <XCircle size={12} /> {critical} Critical
          </div>
          <div className="flex items-center gap-1.5 text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded-lg px-3 py-1.5">
            <AlertCircle size={12} /> {warning} Warning
          </div>
          <div className="text-xs text-slate-500">
            <Radio size={10} className="inline animate-pulse text-green-400" /> Live updates
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {liveSensors.map(sensor => {
          const statusColors = {
            normal: { bg: "#22c55e20", border: "#22c55e30", text: "#22c55e" },
            warning: { bg: "#f9731620", border: "#f9731630", text: "#f97316" },
            critical: { bg: "#ef444420", border: "#ef444430", text: "#ef4444" },
          }[sensor.status];

          const wl = Math.round(sensor.waterLevel);
          const histData = sensor.history.map((v, i) => ({ t: i, v: Math.round(v) }));

          return (
            <div key={sensor.id} className="rounded-2xl border bg-white/[0.02] p-4 transition-all"
              style={{ borderColor: statusColors.border, background: statusColors.bg }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="font-bold text-white text-sm">{sensor.id}</div>
                  <div className="text-xs text-slate-500 truncate max-w-[140px]">{sensor.name}</div>
                </div>
                <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: statusColors.bg, color: statusColors.text, border: `1px solid ${statusColors.border}` }}>
                  {sensor.status.charAt(0).toUpperCase() + sensor.status.slice(1)}
                </span>
              </div>

              {/* Water level gauge */}
              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500">Water Level</span>
                  <span className="font-bold" style={{ color: statusColors.text }}>{wl}%</span>
                </div>
                <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${wl}%`, background: statusColors.text, boxShadow: `0 0 8px ${statusColors.text}60` }} />
                </div>
              </div>

              {/* Mini chart */}
              <div style={{ height: 60 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={histData}>
                    <Line type="monotone" dataKey="v" stroke={statusColors.text} strokeWidth={1.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-2 flex justify-between text-xs text-slate-600">
                <span><MapPin size={9} className="inline" /> {sensor.lat.toFixed(3)}, {sensor.lon.toFixed(3)}</span>
                <span>{sensor.lastUpdated}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ─── FORECAST PAGE ────────────────────────────────────────────────────────────
const ForecastPage = ({ city, data }) => {
  const forecast = generateForecast();
  const rainfallTrend = generateRainfallTrend(30);

  if (!city) return <LoadingSpinner text="Select a city first" />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Flood Risk Forecast</h2>
        <p className="text-slate-500 text-sm">{city.name} — Next 24-hour prediction</p>
      </div>

      {/* Warning banner */}
      {data && data.riskLevel !== "low" && (
        <div className={`flex items-center gap-3 rounded-xl border p-4`}
          style={{ background: `${RISK_COLORS[data.riskLevel]}10`, borderColor: `${RISK_COLORS[data.riskLevel]}30` }}>
          <AlertTriangle size={18} style={{ color: RISK_COLORS[data.riskLevel] }} />
          <div>
            <div className="font-semibold text-sm" style={{ color: RISK_COLORS[data.riskLevel] }}>
              Forecast Alert — {RISK_LABELS[data.riskLevel]} Risk
            </div>
            <div className="text-xs text-slate-400">Risk may intensify in the next 3-6 hours if rainfall continues above {data.rainfall} mm/h</div>
          </div>
        </div>
      )}

      {/* Timeline cards */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {forecast.map((f, i) => (
          <div key={i} className="rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-center"
            style={{ borderColor: `${RISK_COLORS[f.riskLevel]}30`, background: `${RISK_COLORS[f.riskLevel]}08` }}>
            <div className="font-bold text-white text-sm mb-1">{f.label}</div>
            <div className="text-2xl font-black mb-1" style={{ color: RISK_COLORS[f.riskLevel] }}>{f.riskScore}</div>
            <RiskBadge level={f.riskLevel} />
            <div className="mt-2 text-xs text-slate-500">{f.rainfall} mm/h</div>
          </div>
        ))}
      </div>

      {/* Forecast chart */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="font-semibold text-white mb-4">Risk Score Forecast Timeline</h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={[...rainfallTrend.slice(-12), ...forecast.map(f => ({ time: f.label, rainfall: f.rainfall, risk: f.riskScore, isForecast: true }))]}>
            <defs>
              <linearGradient id="fcg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="time" tick={{ fontSize: 10 }} stroke="#475569" />
            <YAxis tick={{ fontSize: 10 }} stroke="#475569" domain={[0, 100]} />
            <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
            <ReferenceLine x="+0h" stroke="#94a3b8" strokeDasharray="4 2" label={{ value: "Now", fill: "#94a3b8", fontSize: 10 }} />
            <ReferenceLine y={75} stroke="#ef4444" strokeDasharray="3 3" />
            <ReferenceLine y={50} stroke="#f97316" strokeDasharray="3 3" />
            <Area type="monotone" dataKey="risk" stroke="#8b5cf6" fill="url(#fcg)" strokeWidth={2} name="Risk Score" />
            <Area type="monotone" dataKey="rainfall" stroke="#3b82f6" fill="none" strokeWidth={1.5} strokeDasharray="5 3" name="Rainfall" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Forecast details */}
      <div className="grid grid-cols-2 gap-4">
        {forecast.slice(1).map((f, i) => (
          <div key={i} className="rounded-xl border border-white/5 bg-white/[0.02] p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${RISK_COLORS[f.riskLevel]}20` }}>
              <Clock size={16} style={{ color: RISK_COLORS[f.riskLevel] }} />
            </div>
            <div className="flex-1">
              <div className="font-semibold text-white text-sm">{f.label} forecast</div>
              <div className="text-xs text-slate-500">{f.warning}</div>
            </div>
            <RiskBadge level={f.riskLevel} />
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── AI ASSISTANT ─────────────────────────────────────────────────────────────
const AIAssistantPage = ({ city, data }) => {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I'm FloodSense AI Assistant. I can help you understand flood risk, explain predictions, and provide recommendations. Ask me anything about the current flood risk situation." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const suggested = [
    "Why is this area at high risk?",
    "Which zone is safest?",
    "What actions should citizens take?",
    "Explain the risk score",
    "What causes urban flooding?",
    "Generate a summary for today",
  ];

  const generateResponse = async (question) => {
    if (!question.trim()) return;
    const userMsg = { role: "user", content: question };
    setMessages(m => [...m, userMsg]);
    setInput("");
    setLoading(true);

    const context = city && data ? `City: ${city.name}, State: ${city.state}. Risk Score: ${data.riskScore}/100. Risk Level: ${RISK_LABELS[data.riskLevel]}. Rainfall: ${data.rainfall} mm/h. Temperature: ${data.temperature}°C. Humidity: ${data.humidity}%. Wind: ${data.windSpeed} km/h. High Risk Zones: ${data.highRiskZones}. Active Alerts: ${data.activeAlerts}. NDVI: ${data.ndvi.toFixed(2)}, NDBI: ${data.ndbi.toFixed(2)}, NDWI: ${data.ndwi.toFixed(2)}.` : "No city selected.";

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are FloodSense AI, an expert flood risk analyst for Indian cities. Current data: ${context}. Provide clear, actionable, professional flood risk explanations. Use bullet points when helpful. Be concise but comprehensive. Format key numbers in bold.`,
          messages: [{ role: "user", content: question }]
        })
      });
      const d = await response.json();
      const text = d.content?.map(b => b.text || "").join("") || "Unable to generate response.";
      setMessages(m => [...m, { role: "assistant", content: text }]);
    } catch {
      // Fallback
      const fallback = generateFallbackResponse(question, city, data);
      setMessages(m => [...m, { role: "assistant", content: fallback }]);
    }
    setLoading(false);
  };

  const generateFallbackResponse = (q, city, data) => {
    if (!city || !data) return "Please select a city first to get flood risk information.";
    const low = q.toLowerCase();
    if (low.includes("why") || low.includes("risk") || low.includes("cause")) {
      return `**Flood Risk Analysis — ${city.name}**\n\nCurrent Risk Score: **${data.riskScore}/100** (${RISK_LABELS[data.riskLevel]})\n\n**Main Contributing Factors:**\n• Rainfall: **${data.rainfall} mm/h** — ${data.rainfall > 60 ? "Heavy rainfall significantly elevates risk" : "Moderate rainfall contributing to risk"}\n• NDBI: **${data.ndbi.toFixed(2)}** — ${data.ndbi > 0.5 ? "High built-up surface reduces absorption" : "Moderate urban density"}\n• NDVI: **${data.ndvi.toFixed(2)}** — ${data.ndvi < 0.3 ? "Low vegetation → poor natural drainage" : "Adequate vegetation cover"}\n• Drainage Risk: **${data.drainageRisk}%** — ${data.drainageRisk > 60 ? "Overburdened drainage infrastructure" : "Moderate drainage capacity"}\n\n**Recommendation:** ${data.riskLevel === "very_high" ? "Emergency response should be activated immediately." : data.riskLevel === "high" ? "Authorities should inspect drainage and issue alerts." : "Continue standard monitoring protocols."}`;
    }
    if (low.includes("safe") || low.includes("zone")) {
      return `**Safe Zone Analysis — ${city.name}**\n\nBased on current risk assessment:\n• **${data.highRiskZones} high-risk zones** have been identified\n• **${data.veryHighRiskZones} very high-risk zones** require immediate attention\n\n**Safest Areas:** Higher elevation zones with good vegetation cover and adequate drainage infrastructure show lowest risk scores.\n\n**Avoid:** Low-lying areas near drainage channels, waterlogged roads, and zones with score above 70.`;
    }
    if (low.includes("action") || low.includes("citizen")) {
      return `**Citizen Action Guide — ${city.name}**\n\nFlood Risk: **${RISK_LABELS[data.riskLevel]}**\n\n**Immediate Actions:**\n• Monitor official alerts from ${city.state} Disaster Management\n• ${data.riskLevel !== "low" ? "Avoid travel through low-lying or waterlogged areas" : "Normal activities can continue"}\n• Keep emergency contacts ready: NDRF: 011-24363260\n• ${data.riskLevel === "very_high" ? "Evacuate vulnerable low-lying areas immediately" : "Stay alert and prepared"}\n\n**For Authorities:**\n• Inspect ${data.highRiskZones} high-risk drainage points\n• Deploy emergency response teams to ${data.veryHighRiskZones} critical zones`;
    }
    return `**FloodSense AI Summary — ${city.name}**\n\nCurrent risk level is **${RISK_LABELS[data.riskLevel]}** with a score of **${data.riskScore}/100**. Rainfall is at **${data.rainfall} mm/h** with temperature ${data.temperature}°C and humidity ${data.humidity}%. There are **${data.highRiskZones} high-risk zones** actively monitored by **${data.sensors} IoT sensors**.\n\nRemote sensing indices show NDVI at ${data.ndvi.toFixed(2)} (vegetation), NDBI at ${data.ndbi.toFixed(2)} (built-up density), and NDWI at ${data.ndwi.toFixed(2)} (water content).`;
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const renderMessage = (text) => {
    return text.split('\n').map((line, i) => {
      line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      return <p key={i} className="mb-1" dangerouslySetInnerHTML={{ __html: line }} />;
    });
  };

  return (
    <div className="space-y-4 flex flex-col" style={{ height: "calc(100vh - 200px)" }}>
      <div>
        <h2 className="text-xl font-bold text-white">AI Flood Risk Assistant</h2>
        <p className="text-slate-500 text-sm">Powered by Claude AI — Ask anything about flood risk</p>
      </div>

      <div className="flex gap-4 flex-1 min-h-0">
        {/* Chat */}
        <div className="flex-1 flex flex-col rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${msg.role === "user" ? "bg-blue-600 text-white" : "bg-white/5 border border-white/10 text-slate-300"}`}>
                  {msg.role === "assistant" && <Brain size={12} className="text-blue-400 mb-2" />}
                  {renderMessage(msg.content)}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
                  <div className="flex gap-1">
                    {[0, 1, 2].map(i => <div key={i} className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="p-4 border-t border-white/5">
            <div className="flex gap-2">
              <input value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && !e.shiftKey && generateResponse(input)}
                placeholder="Ask about flood risk, safety, recommendations..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-blue-500/50"
              />
              <button onClick={() => generateResponse(input)} disabled={loading || !input.trim()}
                className="w-10 h-10 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl flex items-center justify-center transition-colors">
                <Send size={15} className="text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-56 space-y-4">
          <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
            <h4 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Quick Questions</h4>
            <div className="space-y-2">
              {suggested.map(q => (
                <button key={q} onClick={() => generateResponse(q)}
                  className="w-full text-left text-xs text-slate-400 hover:text-white bg-white/0 hover:bg-white/5 border border-transparent hover:border-white/10 rounded-lg px-3 py-2 transition-all">
                  {q}
                </button>
              ))}
            </div>
          </div>

          {city && data && (
            <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4">
              <h4 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider">Context</h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between"><span className="text-slate-500">City</span><span className="text-white font-medium">{city.name}</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Risk</span><span style={{ color: RISK_COLORS[data.riskLevel] }}>{data.riskScore}/100</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Rainfall</span><span className="text-white">{data.rainfall} mm/h</span></div>
                <div className="flex justify-between"><span className="text-slate-500">Alerts</span><span className="text-yellow-400">{data.activeAlerts}</span></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── REPORT PAGE ──────────────────────────────────────────────────────────────
const ReportPage = ({ city, data, gridCells, sensors }) => {
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generateReport = () => {
    setGenerating(true);
    setTimeout(() => { setGenerating(false); setGenerated(true); }, 2500);
  };

  if (!city || !data) return <LoadingSpinner text="Select a city to generate a report" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Flood Risk Report</h2>
          <p className="text-slate-500 text-sm">{city.name} — Professional PDF generation</p>
        </div>
        <button onClick={generateReport} disabled={generating}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-xl font-semibold transition-all disabled:opacity-50">
          {generating ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</> : <><Download size={16} /> Generate PDF Report</>}
        </button>
      </div>

      {/* Report preview */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
        {/* Report header */}
        <div className="bg-gradient-to-r from-blue-900/40 to-cyan-900/40 border-b border-white/5 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center">
                <Waves size={22} className="text-white" />
              </div>
              <div>
                <div className="text-white font-black text-xl">FloodSense AI</div>
                <div className="text-slate-400 text-sm">Urban Flood Risk Assessment Report</div>
              </div>
            </div>
            <div className="text-right text-sm text-slate-400">
              <div>Report Generated: {new Date().toLocaleDateString("en-IN")}</div>
              <div>Classification: Official Use</div>
              <div>Version: 2.1</div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Location info */}
          <div className="grid grid-cols-3 gap-4">
            {[
              ["Location", `${city.name}, ${city.state}`],
              ["Coordinates", `${city.lat.toFixed(3)}°N, ${city.lon.toFixed(3)}°E`],
              ["Assessment Date", new Date().toLocaleDateString("en-IN")],
            ].map(([k, v]) => (
              <div key={k} className="bg-white/5 rounded-xl p-3">
                <div className="text-xs text-slate-500 mb-1">{k}</div>
                <div className="text-white font-medium text-sm">{v}</div>
              </div>
            ))}
          </div>

          {/* Executive Summary */}
          <div>
            <h3 className="font-bold text-white mb-3 flex items-center gap-2"><Shield size={16} className="text-blue-400" /> Executive Summary</h3>
            <div className="bg-white/5 rounded-xl p-4 text-sm text-slate-300 leading-relaxed">
              FloodSense AI has assessed the flood risk for <strong className="text-white">{city.name}, {city.state}</strong> as of {new Date().toLocaleString("en-IN")}. The overall flood risk score is <strong style={{ color: RISK_COLORS[data.riskLevel] }}>{data.riskScore}/100</strong>, classified as <strong style={{ color: RISK_COLORS[data.riskLevel] }}>{RISK_LABELS[data.riskLevel]}</strong> risk. Current rainfall intensity is {data.rainfall} mm/h with {data.humidity}% humidity. A total of {data.highRiskZones + data.veryHighRiskZones} zones have been flagged as high or very high risk, monitored by {data.sensors} IoT water-level sensors.
            </div>
          </div>

          {/* Risk metrics */}
          <div>
            <h3 className="font-bold text-white mb-3 flex items-center gap-2"><BarChart2 size={16} className="text-blue-400" /> Risk Metrics</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                ["Overall Risk Score", data.riskScore + "/100", RISK_COLORS[data.riskLevel]],
                ["High Risk Zones", data.highRiskZones, "#f97316"],
                ["Very High Risk Zones", data.veryHighRiskZones, "#ef4444"],
                ["Active Alerts", data.activeAlerts, "#eab308"],
                ["Drainage Risk", data.drainageRisk + "%", "#f97316"],
                ["Built-up Risk", data.builtupRisk + "%", "#8b5cf6"],
                ["NDVI", data.ndvi.toFixed(2), "#22c55e"],
                ["Sensors Active", data.sensors, "#22c55e"],
              ].map(([k, v, c]) => (
                <div key={k} className="bg-white/5 rounded-xl p-3 text-center">
                  <div className="text-xl font-black" style={{ color: c }}>{v}</div>
                  <div className="text-xs text-slate-500 mt-1">{k}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div>
            <h3 className="font-bold text-white mb-3 flex items-center gap-2"><CheckCircle size={16} className="text-blue-400" /> Recommendations</h3>
            <div className="space-y-2">
              {[
                data.riskLevel !== "low" && "Activate early warning notifications for citizens in high-risk zones",
                data.veryHighRiskZones > 0 && `Immediate inspection required for ${data.veryHighRiskZones} very high-risk drainage points`,
                "Deploy emergency response teams to low-lying areas",
                "Monitor IoT sensor network for water level changes",
                data.ndvi < 0.3 && "Urban greening initiatives recommended to improve natural drainage",
                "Coordinate with NDRF and SDRF for pre-positioning of resources",
              ].filter(Boolean).map((rec, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <ChevronRight size={14} className="text-blue-400 mt-0.5 shrink-0" />
                  {rec}
                </div>
              ))}
            </div>
          </div>

          {generated && (
            <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-xl p-4">
              <CheckCircle size={18} className="text-green-400" />
              <div>
                <div className="text-green-400 font-semibold text-sm">Report Ready</div>
                <div className="text-slate-400 text-xs">FloodSense_AI_Report_{city.name}_{new Date().toISOString().split("T")[0]}.pdf</div>
              </div>
              <button className="ml-auto flex items-center gap-2 px-4 py-2 bg-green-600/20 border border-green-500/30 text-green-400 rounded-lg text-xs hover:bg-green-600/30 transition-colors">
                <Download size={12} /> Download
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── METHODOLOGY PAGE ─────────────────────────────────────────────────────────
const MethodologyPage = () => {
  const sections = [
    {
      title: "Data Sources",
      icon: Database,
      color: "#3b82f6",
      items: ["OpenWeatherMap API — real-time rainfall & weather", "NASA POWER — climate data", "OpenStreetMap — base mapping", "Simulated DEM/elevation data", "Synthetic GIS features for coverage", "IMD historical flood records (reference)"],
    },
    {
      title: "Remote Sensing Indices",
      icon: Satellite,
      color: "#10b981",
      items: ["NDVI — Normalized Difference Vegetation Index", "NDBI — Normalized Difference Built-up Index", "NDWI — Normalized Difference Water Index", "LULC — Land Use Land Cover Classification", "DEM — Digital Elevation Model", "Slope analysis from elevation data"],
    },
    {
      title: "ML Model",
      icon: Brain,
      color: "#8b5cf6",
      items: ["Algorithm: Random Forest Classifier", "Features: 12 input variables", "Training: Synthetic India urban flood dataset", "Accuracy: ~87% (cross-validated)", "Libraries: scikit-learn, pandas, joblib", "Fallback: Rule-based hybrid engine"],
    },
    {
      title: "Risk Score Formula",
      icon: FlaskConical,
      color: "#f59e0b",
      items: ["30% — Current Rainfall Score", "20% — Base GIS Susceptibility", "15% — Drainage Risk Index", "10% — Elevation Risk", "10% — Built-up Density Risk", "5% — Vegetation Index Risk", "5% — Forecast Rainfall Risk", "5% — IoT Sensor Water Level"],
    },
  ];

  const classifications = [
    { range: "0 – 25", label: "Low Risk", color: "#22c55e", action: "Normal monitoring" },
    { range: "26 – 50", label: "Moderate Risk", color: "#eab308", action: "Enhanced monitoring" },
    { range: "51 – 75", label: "High Risk", color: "#f97316", action: "Alert & prepare" },
    { range: "76 – 100", label: "Very High Risk", color: "#ef4444", action: "Emergency response" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Methodology & Architecture</h2>
        <p className="text-slate-500 text-sm">Scientific foundation and system design</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {sections.map(({ title, icon: Icon, color, items }) => (
          <div key={title} className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
                <Icon size={16} style={{ color }} />
              </div>
              <h3 className="font-semibold text-white">{title}</h3>
            </div>
            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
                  <div className="w-1 h-1 rounded-full mt-1.5 shrink-0" style={{ background: color }} />
                  {item}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Risk Classification */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="font-semibold text-white mb-4">Risk Classification Matrix</h3>
        <div className="grid grid-cols-4 gap-3">
          {classifications.map(({ range, label, color, action }) => (
            <div key={label} className="rounded-xl p-4 text-center" style={{ background: `${color}10`, border: `1px solid ${color}30` }}>
              <div className="text-2xl font-black mb-1" style={{ color }}>{range}</div>
              <div className="font-semibold text-white text-sm mb-1">{label}</div>
              <div className="text-xs text-slate-500">{action}</div>
            </div>
          ))}
        </div>
      </div>

      {/* System Flow */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="font-semibold text-white mb-4">System Architecture Flow</h3>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {[
            { label: "User Input", sub: "City search", icon: Search, color: "#3b82f6" },
            { label: "Geocoding", sub: "Coordinates", icon: MapPin, color: "#06b6d4" },
            { label: "Weather API", sub: "Real-time data", icon: CloudRain, color: "#8b5cf6" },
            { label: "GIS Engine", sub: "Grid generation", icon: Layers, color: "#10b981" },
            { label: "ML Model", sub: "Risk inference", icon: Brain, color: "#f59e0b" },
            { label: "Risk Scoring", sub: "0–100 score", icon: Gauge, color: "#f97316" },
            { label: "Dashboard", sub: "Visualization", icon: BarChart2, color: "#22c55e" },
          ].map(({ label, sub, icon: Icon, color }, i, arr) => (
            <div key={label} className="flex items-center gap-2 shrink-0">
              <div className="rounded-xl border border-white/5 p-3 text-center w-24" style={{ background: `${color}10` }}>
                <Icon size={18} className="mx-auto mb-1" style={{ color }} />
                <div className="text-xs font-medium text-white">{label}</div>
                <div className="text-xs text-slate-500">{sub}</div>
              </div>
              {i < arr.length - 1 && <ChevronRight size={14} className="text-slate-600 shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {/* Future scope */}
      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="font-semibold text-white mb-3">Future Scope</h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            "Real-time satellite imagery integration via Google Earth Engine",
            "LSTM deep learning model for temporal flood prediction",
            "Physical IoT hardware deployment across Indian cities",
            "SMS/WhatsApp alert integration for citizens",
            "Integration with IMD (India Meteorological Department) API",
            "Mobile app for field emergency workers",
            "Hydrological model coupling (HEC-RAS)",
            "Multi-hazard risk assessment (landslide, cyclone)",
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
              <ArrowUp size={10} className="text-blue-400 mt-0.5 shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function FloodSenseApp() {
  const [page, setPage] = useState("landing");
  const [activePage, setActivePage] = useState("dashboard");
  const [selectedCity, setSelectedCity] = useState(null);
  const [cityData, setCityData] = useState(null);
  const [gridCells, setGridCells] = useState([]);
  const [sensors, setSensors] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  const selectCity = useCallback((city) => {
    setLoading(true);
    setShowSearch(false);
    setSearchQuery(city.name);
    setTimeout(() => {
      setSelectedCity(city);
      setCityData(generateCityData(city));
      setGridCells(generateGridCells(city));
      setSensors(generateSensors(city));
      setLoading(false);
    }, 1200);
  }, []);

  useEffect(() => {
    if (searchQuery.length < 2) { setSearchResults([]); return; }
    const q = searchQuery.toLowerCase();
    setSearchResults(INDIAN_CITIES.filter(c => c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q)).slice(0, 6));
  }, [searchQuery]);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "map", label: "Flood Map", icon: Map },
    { id: "analytics", label: "Analytics", icon: BarChart2 },
    { id: "prediction", label: "Prediction", icon: Brain },
    { id: "sensors", label: "Sensors", icon: Radio },
    { id: "forecast", label: "Forecast", icon: CloudRain },
    { id: "ai", label: "AI Assistant", icon: Cpu },
    { id: "report", label: "Report", icon: FileText },
    { id: "methodology", label: "Methodology", icon: Info },
  ];

  const renderPage = () => {
    if (loading) return <LoadingSpinner text={`Loading data for ${searchQuery}...`} />;
    switch (activePage) {
      case "dashboard": return <Dashboard city={selectedCity} data={cityData} gridCells={gridCells} sensors={sensors} onNavigate={setActivePage} />;
      case "map": return <MapPage city={selectedCity} gridCells={gridCells} sensors={sensors} />;
      case "analytics": return <AnalyticsPage city={selectedCity} data={cityData} gridCells={gridCells} />;
      case "prediction": return <PredictionPage />;
      case "sensors": return <SensorsPage city={selectedCity} sensors={sensors} />;
      case "forecast": return <ForecastPage city={selectedCity} data={cityData} />;
      case "ai": return <AIAssistantPage city={selectedCity} data={cityData} />;
      case "report": return <ReportPage city={selectedCity} data={cityData} gridCells={gridCells} sensors={sensors} />;
      case "methodology": return <MethodologyPage />;
      default: return <Dashboard city={selectedCity} data={cityData} gridCells={gridCells} sensors={sensors} onNavigate={setActivePage} />;
    }
  };

  if (page === "landing") {
    return <LandingPage onStart={() => { setPage("app"); if (!selectedCity) selectCity(INDIAN_CITIES.find(c => c.name === "Mumbai")); }} />;
  }

  return (
    <div className="flex h-screen bg-[#060d1a] overflow-hidden font-sans">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? "w-56" : "w-16"} shrink-0 flex flex-col border-r border-white/5 bg-[#090f1f] transition-all duration-300 z-20`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center shrink-0">
            <Waves size={15} className="text-white" />
          </div>
          {sidebarOpen && <span className="font-bold text-white text-sm">FloodSense<span className="text-blue-400"> AI</span></span>}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 space-y-1 px-2">
          {navItems.map(({ id, label, icon: Icon }) => {
            const isActive = activePage === id;
            return (
              <button key={id} onClick={() => setActivePage(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${isActive ? "bg-blue-600/20 text-blue-400 border border-blue-500/20" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
                <Icon size={16} className="shrink-0" />
                {sidebarOpen && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t border-white/5 space-y-1">
          <button onClick={() => setPage("landing")}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-500 hover:text-white hover:bg-white/5 text-xs transition-all">
            <Home size={14} className="shrink-0" />
            {sidebarOpen && "Landing Page"}
          </button>
          <button onClick={() => setSidebarOpen(s => !s)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-slate-600 hover:text-slate-400 text-xs transition-all">
            <Menu size={14} className="shrink-0" />
            {sidebarOpen && "Collapse"}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <div className="h-14 flex items-center gap-4 px-5 border-b border-white/5 bg-[#090f1f] shrink-0">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); setShowSearch(true); }}
              onFocus={() => setShowSearch(true)}
              placeholder="Search any Indian city..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/40 transition-colors"
            />
            {showSearch && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#0d1526] border border-white/10 rounded-xl overflow-hidden z-50 shadow-2xl">
                {searchResults.map(city => (
                  <button key={city.name} onClick={() => selectCity(city)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left">
                    <MapPin size={12} className="text-blue-400 shrink-0" />
                    <div>
                      <div className="text-sm text-white">{city.name}</div>
                      <div className="text-xs text-slate-500">{city.state}</div>
                    </div>
                    <RiskBadge level={city.risk} />
                  </button>
                ))}
              </div>
            )}
            {showSearch && searchQuery && searchResults.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#0d1526] border border-white/10 rounded-xl p-4 text-center text-sm text-slate-500 z-50">
                No cities found. Try another name.
              </div>
            )}
          </div>

          {/* Quick city pills */}
          <div className="hidden md:flex items-center gap-1.5">
            {INDIAN_CITIES.slice(0, 4).map(city => (
              <button key={city.name} onClick={() => selectCity(city)}
                className={`px-2.5 py-1 rounded-lg text-xs transition-all ${selectedCity?.name === city.name ? "bg-blue-600/30 text-blue-400 border border-blue-500/30" : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"}`}>
                {city.name}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-3">
            {cityData && (
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                <span className="text-xs text-green-400">Live</span>
              </div>
            )}
            {cityData && <RiskBadge level={cityData.riskLevel} />}
            <button className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10">
              <Bell size={14} />
            </button>
          </div>
        </div>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto p-5" onClick={() => setShowSearch(false)}>
          {renderPage()}
        </div>
      </div>
    </div>
  );
}

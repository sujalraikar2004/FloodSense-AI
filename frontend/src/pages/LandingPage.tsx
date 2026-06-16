import React, { useEffect, useState } from 'react'
import {
  Waves, Play, ChevronRight, CloudRain, MapPin, Cpu, Satellite,
  Brain, FileText, Radio, Shield, Globe, BarChart2, Eye, ArrowRight,
  Database, Zap
} from 'lucide-react'
import { motion } from 'framer-motion'

interface LandingPageProps { onStart: () => void }

const FEATURES = [
  { icon: MapPin,     title: 'India-Wide Coverage',     desc: 'Search any city, district or town across all Indian states', color: '#3b82f6' },
  { icon: CloudRain,  title: 'Real-Time Rainfall',      desc: 'Live weather data, hourly precipitation and forecasts',       color: '#06b6d4' },
  { icon: Cpu,        title: 'ML Prediction',           desc: 'Random Forest classifier trained on urban flood scenarios',   color: '#8b5cf6' },
  { icon: Satellite,  title: 'Remote Sensing',          desc: 'NDVI, NDBI, NDWI indices from satellite analysis',           color: '#10b981' },
  { icon: Brain,      title: 'AI Assistant',            desc: 'Claude AI-powered contextual flood risk explanations',       color: '#f59e0b' },
  { icon: FileText,   title: 'PDF Reports',             desc: 'Professional disaster management reports on demand',         color: '#ef4444' },
  { icon: Radio,      title: 'IoT Sensors',             desc: '24/7 water-level sensor network with live alerts',           color: '#ec4899' },
  { icon: BarChart2,  title: 'Advanced Analytics',      desc: 'Interactive dashboards with Recharts visualizations',        color: '#f97316' },
]

const TECH_BADGES = [
  'React 18 + TypeScript', 'FastAPI / Python', 'Random Forest ML',
  'Leaflet GIS', 'Recharts', 'Claude AI', 'OpenWeather API',
  'MongoDB / PostGIS', 'scikit-learn', 'Docker',
]

const STATS = [
  { value: '25+', label: 'Indian Cities',   icon: Globe   },
  { value: '87%', label: 'ML Accuracy',     icon: Cpu     },
  { value: '12',  label: 'Risk Indicators', icon: Shield  },
  { value: '24/7',label: 'Live Monitoring', icon: Radio   },
]

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 80)
    return () => clearInterval(id)
  }, [])

  // Animated risk grid preview
  const gridPreview = Array.from({ length: 20 }, (_, i) => {
    const colors = ['#22c55e', '#eab308', '#f97316', '#ef4444']
    const color  = colors[i % 4]
    const pulse  = (Math.sin(tick * 0.04 + i * 0.6) + 1) / 2
    return { color, pulse, x: (i % 5) * 20 + 10, y: Math.floor(i / 5) * 25 + 10 }
  })

  return (
    <div className="min-h-screen bg-[#060d1a] relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-0 w-80 h-80 bg-cyan-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-96 h-64 bg-purple-600/8 rounded-full blur-3xl" />
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(ellipse 90% 55% at 50% -5%, rgba(59,130,246,0.12), transparent)',
        }} />
        {/* Particle dots */}
        {Array.from({ length: 30 }).map((_, i) => (
          <div key={i} className="absolute rounded-full opacity-30 animate-pulse"
            style={{
              width: 1 + (i % 3),
              height: 1 + (i % 3),
              left: `${(i * 41) % 100}%`,
              top:  `${(i * 67) % 100}%`,
              background: i % 3 === 0 ? '#3b82f6' : i % 3 === 1 ? '#06b6d4' : '#8b5cf6',
              animationDelay: `${i * 0.2}s`,
              animationDuration: `${2 + (i % 4)}s`,
            }}
          />
        ))}
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Waves size={18} className="text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-base">FloodSense</span>
            <span className="text-blue-400 font-bold text-base"> AI</span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
          <span className="hover:text-white cursor-pointer transition-colors">Features</span>
          <span className="hover:text-white cursor-pointer transition-colors">Methodology</span>
          <span className="hover:text-white cursor-pointer transition-colors">About</span>
        </div>
        <button onClick={onStart}
          className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-500/25">
          Launch App <ArrowRight size={14} />
        </button>
      </nav>

      {/* Hero */}
      <div className="relative z-10 text-center pt-20 pb-16 px-8">
        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 rounded-full px-4 py-1.5 text-blue-400 text-xs font-medium mb-8">
          <Radio size={10} className="animate-pulse" />
          Live Flood Monitoring System — All India Coverage
          <span className="bg-blue-500/20 px-1.5 py-0.5 rounded-full text-blue-300 text-[10px]">v2.0</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight tracking-tight">
          Flood<span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-600 bg-clip-text text-transparent">Sense</span>
          {' '}AI
        </h1>

        <p className="text-xl md:text-2xl text-slate-400 max-w-2xl mx-auto mb-4 font-light">
          Real-Time Urban Flood Risk Prediction &<br className="hidden md:block" /> Early Warning System
        </p>
        <p className="text-slate-500 max-w-xl mx-auto mb-12 leading-relaxed">
          Combining GIS, Remote Sensing, Machine Learning & AI to protect Indian cities from flood disasters. Search any location — get instant risk assessment.
        </p>

        {/* Animated preview */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="rounded-2xl border border-white/10 bg-[#0a1628]/80 backdrop-blur-sm overflow-hidden shadow-2xl shadow-black/40">
            {/* Preview topbar */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                <div className="w-3 h-3 rounded-full bg-green-500/60" />
              </div>
              <div className="flex-1 mx-4 bg-white/5 rounded-lg px-3 py-1 text-xs text-slate-500 text-left">
                floodsense.ai/dashboard — Mumbai, Maharashtra
              </div>
              <div className="flex items-center gap-1 text-xs text-green-400">
                <Radio size={8} className="animate-pulse" /> Live
              </div>
            </div>

            {/* Grid visualization */}
            <div className="relative p-4" style={{ height: 220 }}>
              <div className="absolute inset-0 opacity-20" style={{
                backgroundImage: 'linear-gradient(rgba(59,130,246,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.3) 1px, transparent 1px)',
                backgroundSize: '30px 30px',
              }} />
              <svg width="100%" height="100%" viewBox="0 0 500 190" preserveAspectRatio="xMidYMid slice">
                {gridPreview.map((cell, i) => (
                  <g key={i} transform={`translate(${cell.x * 5}, ${cell.y * 5.8})`}>
                    <rect width="85" height="38"
                      fill={cell.color + '44'}
                      stroke={cell.color + '99'}
                      strokeWidth="1"
                      rx="4"
                      style={{ filter: `drop-shadow(0 0 ${4 + cell.pulse * 8}px ${cell.color}66)` }}
                    />
                    <text x="42" y="22" textAnchor="middle" fill="white" fontSize="11" fontWeight="700" opacity="0.8">
                      {20 + Math.round(i * 3.8)}
                    </text>
                  </g>
                ))}
              </svg>
              <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm rounded-lg px-3 py-1.5">
                <div className="flex items-center gap-1.5 text-xs text-slate-300">
                  <Radio size={8} className="text-blue-400 animate-pulse" />
                  Mumbai, Maharashtra — 25 zones monitored
                </div>
              </div>
              <div className="absolute top-3 right-3 flex flex-col gap-1">
                {[['Low','#22c55e'],['Moderate','#eab308'],['High','#f97316'],['Very High','#ef4444']].map(([l,c]) => (
                  <div key={l} className="flex items-center gap-1.5 text-xs text-slate-400">
                    <div className="w-2.5 h-2.5 rounded-sm" style={{ background: c as string }} />
                    {l}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button onClick={onStart}
            className="group flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-2xl font-bold text-lg transition-all shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-105">
            <Play size={18} />
            Start Flood Risk Analysis
            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </button>
          <button className="flex items-center gap-2 px-6 py-4 border border-white/10 text-slate-300 rounded-2xl hover:bg-white/5 transition-all">
            <Eye size={16} />
            View Methodology
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="relative z-10 max-w-4xl mx-auto px-8 mb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center rounded-2xl border border-white/5 bg-white/[0.02] p-5">
              <div className="text-3xl font-black text-white mb-1">{value}</div>
              <div className="text-sm text-slate-500">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="relative z-10 max-w-5xl mx-auto px-8 pb-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-white mb-2">System Capabilities</h2>
          <p className="text-slate-500 text-sm">Comprehensive flood intelligence for urban India</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc, color }) => (
            <div key={title}
              className="group p-5 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.05] transition-all duration-300 cursor-pointer hover:border-white/10">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{ background: `${color}20`, border: `1px solid ${color}30` }}>
                <Icon size={18} style={{ color }} />
              </div>
              <div className="font-semibold text-white text-sm mb-1.5">{title}</div>
              <div className="text-xs text-slate-500 leading-relaxed">{desc}</div>
            </div>
          ))}
        </div>

        {/* Tech stack */}
        <div className="mt-16 text-center">
          <div className="text-xs text-slate-600 uppercase tracking-widest mb-4">Powered By</div>
          <div className="flex flex-wrap justify-center gap-2">
            {TECH_BADGES.map(t => (
              <span key={t} className="px-3 py-1.5 bg-white/5 border border-white/8 rounded-full text-xs text-slate-400 hover:text-white hover:border-white/20 transition-colors cursor-default">
                {t}
              </span>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="mt-16 text-center">
          <button onClick={onStart}
            className="inline-flex items-center gap-3 px-10 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-2xl font-bold transition-all shadow-2xl shadow-blue-500/25">
            <Waves size={18} />
            Launch FloodSense AI Dashboard
            <ArrowRight size={16} />
          </button>
          <p className="text-slate-600 text-xs mt-4">No login required · Works for any Indian city · Free to use</p>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 border-t border-white/5 px-8 py-6 text-center">
        <div className="flex items-center justify-center gap-2 text-slate-600 text-xs">
          <Waves size={12} className="text-blue-500" />
          FloodSense AI — Final Year Project · GIS + Remote Sensing + ML
          <span className="text-slate-700">|</span>
          Built for India
        </div>
      </div>
    </div>
  )
}

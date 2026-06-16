import React, { useState, useRef, useEffect } from 'react'
import { Search, Bell, RefreshCw, MapPin, Radio, ChevronDown, X } from 'lucide-react'
import type { City, CityData, Alert } from '../types'
import { INDIAN_CITIES } from '../data/constants'
import { useSearchFilter } from '../hooks/useCity'
import { RiskBadge } from './ui'
import { RISK_COLORS } from '../data/constants'

interface TopbarProps {
  selectedCity: City | null
  cityData: CityData | null
  alerts: Alert[]
  onCitySelect: (city: City) => void
  onRefresh: () => void
  loading: boolean
}

export const Topbar: React.FC<TopbarProps> = ({ selectedCity, cityData, alerts, onCitySelect, onRefresh, loading }) => {
  const [query, setQuery]         = useState(selectedCity?.name ?? '')
  const [showDropdown, setShow]   = useState(false)
  const [showAlerts, setShowAlerts] = useState(false)
  const results = useSearchFilter(INDIAN_CITIES, query)
  const inputRef = useRef<HTMLInputElement>(null)
  const dropRef  = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (selectedCity) setQuery(selectedCity.name)
  }, [selectedCity])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!dropRef.current?.contains(e.target as Node)) setShow(false)
      if (showAlerts && !document.getElementById('alert-panel')?.contains(e.target as Node)) setShowAlerts(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [showAlerts])

  const activeAlerts = alerts.filter(a => a.active)

  const handleSelect = (city: City) => {
    setQuery(city.name)
    setShow(false)
    onCitySelect(city)
  }

  return (
    <header className="h-14 flex items-center gap-4 px-5 border-b border-white/5 bg-[#090f1f] shrink-0 z-30">
      {/* Search */}
      <div className="relative flex-1 max-w-md" ref={dropRef}>
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 focus-within:border-blue-500/40 transition-colors">
          <Search size={13} className="text-slate-500 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setShow(true) }}
            onFocus={() => setShow(true)}
            placeholder="Search any Indian city or district..."
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none"
          />
          {query && (
            <button onClick={() => { setQuery(''); setShow(false); inputRef.current?.focus() }}>
              <X size={12} className="text-slate-500 hover:text-white" />
            </button>
          )}
          {loading && <div className="w-3.5 h-3.5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin shrink-0" />}
        </div>

        {showDropdown && results.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#0d1526] border border-white/10 rounded-2xl overflow-hidden shadow-2xl z-50">
            <div className="p-2 space-y-0.5">
              {results.map(city => (
                <button key={city.name} onClick={() => handleSelect(city)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-left group">
                  <div className="w-7 h-7 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                    <MapPin size={12} className="text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white font-medium group-hover:text-blue-300 transition-colors">{city.name}</div>
                    <div className="text-xs text-slate-500">{city.state}, India</div>
                  </div>
                  <RiskBadge level={city.risk} />
                </button>
              ))}
            </div>
            <div className="px-4 py-2 border-t border-white/5 text-xs text-slate-600">
              {results.length} of {INDIAN_CITIES.length} cities • Type to search more
            </div>
          </div>
        )}

        {showDropdown && query.length >= 2 && results.length === 0 && (
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#0d1526] border border-white/10 rounded-2xl p-4 text-center shadow-2xl z-50">
            <p className="text-sm text-slate-500">No city found for "<span className="text-white">{query}</span>"</p>
            <p className="text-xs text-slate-600 mt-1">Try a different spelling or browse the list</p>
          </div>
        )}
      </div>

      {/* Quick city selector */}
      <div className="hidden lg:flex items-center gap-1.5">
        {INDIAN_CITIES.slice(0, 5).map(c => (
          <button key={c.name} onClick={() => handleSelect(c)}
            className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
              selectedCity?.name === c.name
                ? 'bg-blue-600/30 text-blue-400 border border-blue-500/30'
                : 'text-slate-500 hover:text-white hover:bg-white/5'
            }`}>
            {c.name}
          </button>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Live indicator */}
      {cityData && (
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
          <Radio size={10} className="text-green-400 animate-pulse" />
          <span className="text-green-400">Live</span>
        </div>
      )}

      {/* Current risk badge */}
      {cityData && <RiskBadge level={cityData.riskLevel} size="md" />}

      {/* Refresh */}
      <button onClick={onRefresh} disabled={loading} title="Refresh data"
        className="w-8 h-8 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-all disabled:opacity-50">
        <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
      </button>

      {/* Alerts */}
      <div className="relative">
        <button onClick={() => setShowAlerts(s => !s)}
          className="relative w-8 h-8 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-all">
          <Bell size={13} />
          {activeAlerts.length > 0 && (
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-[9px] text-white font-bold">{activeAlerts.length}</span>
            </div>
          )}
        </button>

        {showAlerts && (
          <div id="alert-panel" className="absolute top-full right-0 mt-2 w-80 bg-[#0d1526] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between">
              <span className="font-semibold text-white text-sm">Active Alerts</span>
              <span className="text-xs text-slate-500">{activeAlerts.length} active</span>
            </div>
            <div className="max-h-72 overflow-y-auto">
              {activeAlerts.length === 0 ? (
                <div className="p-4 text-center text-sm text-slate-500">No active alerts</div>
              ) : activeAlerts.map(alert => {
                const c = alert.type === 'danger' ? '#ef4444' : alert.type === 'warning' ? '#eab308' : '#3b82f6'
                return (
                  <div key={alert.id} className="p-3 border-b border-white/5 last:border-0">
                    <div className="font-medium text-sm" style={{ color: c }}>{alert.title}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{alert.message}</div>
                    <div className="text-xs text-slate-600 mt-1">{new Date(alert.timestamp).toLocaleTimeString()}</div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

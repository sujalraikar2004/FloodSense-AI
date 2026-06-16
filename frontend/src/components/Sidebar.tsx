import React from 'react'
import {
  Home, Map, BarChart2, Brain, Radio, CloudRain,
  Cpu, FileText, Info, Waves, ChevronLeft, ChevronRight,
  Settings, Bell, AlertTriangle
} from 'lucide-react'
import type { City, CityData } from '../types'
import { RiskBadge } from './ui'
import { RISK_COLORS } from '../data/constants'

export type PageId = 'dashboard' | 'map' | 'analytics' | 'prediction' | 'sensors' | 'forecast' | 'ai' | 'report' | 'methodology'

interface SidebarProps {
  activePage: PageId
  onNavigate: (page: PageId) => void
  collapsed: boolean
  onToggle: () => void
  city?: City | null
  data?: CityData | null
  alertCount?: number
}

const NAV_ITEMS: { id: PageId; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'dashboard',   label: 'Dashboard',   icon: Home      },
  { id: 'map',         label: 'Flood Map',   icon: Map       },
  { id: 'analytics',   label: 'Analytics',   icon: BarChart2 },
  { id: 'prediction',  label: 'Prediction',  icon: Brain     },
  { id: 'sensors',     label: 'Sensors',     icon: Radio     },
  { id: 'forecast',    label: 'Forecast',    icon: CloudRain },
  { id: 'ai',          label: 'AI Assistant',icon: Cpu       },
  { id: 'report',      label: 'Report',      icon: FileText  },
  { id: 'methodology', label: 'Methodology', icon: Info      },
]

export const Sidebar: React.FC<SidebarProps> = ({ activePage, onNavigate, collapsed, onToggle, city, data, alertCount = 0 }) => {
  const w = collapsed ? 'w-[60px]' : 'w-[220px]'

  return (
    <aside className={`${w} shrink-0 flex flex-col border-r border-white/5 bg-[#090f1f] transition-all duration-300 z-20 relative`}>
      {/* Logo */}
      <div className={`flex items-center gap-3 px-3 py-4 border-b border-white/5 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center shrink-0">
          <Waves size={15} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-bold text-white text-sm leading-tight">FloodSense</div>
            <div className="text-blue-400 text-xs font-semibold">AI Platform</div>
          </div>
        )}
      </div>

      {/* City status */}
      {!collapsed && city && data && (
        <div className="mx-3 mt-3 rounded-xl p-3 border" style={{
          background: `${RISK_COLORS[data.riskLevel]}08`,
          borderColor: `${RISK_COLORS[data.riskLevel]}25`,
        }}>
          <div className="text-xs text-slate-500 mb-1">Active Location</div>
          <div className="font-semibold text-white text-sm truncate">{city.name}</div>
          <div className="flex items-center justify-between mt-1.5">
            <RiskBadge level={data.riskLevel} />
            <span className="text-xs font-bold" style={{ color: RISK_COLORS[data.riskLevel] }}>
              {data.riskScore}/100
            </span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activePage === id
          const hasBadge = id === 'sensors' && alertCount > 0
          return (
            <button key={id} onClick={() => onNavigate(id)}
              className={`sidebar-item ${isActive ? 'sidebar-item-active' : ''} ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? label : undefined}>
              <div className="relative shrink-0">
                <Icon size={16} />
                {hasBadge && (
                  <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-[8px] text-white font-bold">{alertCount}</span>
                  </div>
                )}
              </div>
              {!collapsed && <span className="truncate">{label}</span>}
              {!collapsed && isActive && <ChevronRight size={12} className="ml-auto text-blue-400" />}
            </button>
          )
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="p-2 border-t border-white/5">
        <button onClick={onToggle}
          className={`sidebar-item ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /><span>Collapse</span></>}
        </button>
      </div>
    </aside>
  )
}

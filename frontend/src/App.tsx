import React, { useState, useCallback } from 'react'
import { LandingPage }     from './pages/LandingPage'
import { DashboardPage }   from './pages/DashboardPage'
import { MapPage }         from './pages/MapPage'
import { AnalyticsPage }   from './pages/AnalyticsPage'
import { PredictionPage }  from './pages/PredictionPage'
import { SensorsPage }     from './pages/SensorsPage'
import { ForecastPage }    from './pages/ForecastPage'
import { AIAssistantPage } from './pages/AIAssistantPage'
import { ReportPage }      from './pages/ReportPage'
import { MethodologyPage } from './pages/MethodologyPage'
import { Sidebar }         from './components/Sidebar'
import { Topbar }          from './components/Topbar'
import type { PageId }     from './components/Sidebar'
import { useCity, useLiveSensors } from './hooks/useCity'
import { INDIAN_CITIES }   from './data/constants'

export default function App() {
  const [view, setView]         = useState<'landing' | 'app'>('landing')
  const [activePage, setActivePage] = useState<PageId>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  const {
    selectedCity, cityData, gridCells,
    sensors: baseSensors, alerts,
    loading, selectCity, refreshData,
  } = useCity()

  const liveSensors = useLiveSensors(baseSensors, 3000)

  const handleStart = useCallback(() => {
    setView('app')
    if (!selectedCity) selectCity(INDIAN_CITIES[0]) // default: Mumbai
  }, [selectedCity, selectCity])

  const handleNavigate = useCallback((page: string) => {
    setActivePage(page as PageId)
  }, [])

  if (view === 'landing') {
    return <LandingPage onStart={handleStart} />
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':   return <DashboardPage  city={selectedCity} data={cityData} gridCells={gridCells} alerts={alerts} onNavigate={handleNavigate} />
      case 'map':         return <MapPage         city={selectedCity} gridCells={gridCells} sensors={liveSensors} />
      case 'analytics':   return <AnalyticsPage   city={selectedCity} data={cityData} gridCells={gridCells} />
      case 'prediction':  return <PredictionPage  />
      case 'sensors':     return <SensorsPage     city={selectedCity} sensors={liveSensors} />
      case 'forecast':    return <ForecastPage    city={selectedCity} data={cityData} />
      case 'ai':          return <AIAssistantPage city={selectedCity} data={cityData} />
      case 'report':      return <ReportPage      city={selectedCity} data={cityData} gridCells={gridCells} sensors={liveSensors} />
      case 'methodology': return <MethodologyPage />
      default:            return <DashboardPage  city={selectedCity} data={cityData} gridCells={gridCells} alerts={alerts} onNavigate={handleNavigate} />
    }
  }

  const criticalCount = liveSensors.filter(s => s.status === 'critical').length

  return (
    <div className="flex h-screen bg-navy-900 overflow-hidden font-sans">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(c => !c)}
        city={selectedCity}
        data={cityData}
        alertCount={criticalCount}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar
          selectedCity={selectedCity}
          cityData={cityData}
          alerts={alerts}
          onCitySelect={selectCity}
          onRefresh={refreshData}
          loading={loading}
        />

        <main className="flex-1 overflow-y-auto p-5 animated-bg">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-2 border-blue-500/10" />
                <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-blue-500 animate-spin" />
                <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-cyan-500 animate-spin"
                  style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
              </div>
              <div className="text-slate-400 text-sm">Loading {selectedCity?.name ?? 'city'} data...</div>
              <div className="text-slate-600 text-xs">Fetching weather · Generating risk grid · Initializing sensors</div>
            </div>
          ) : (
            renderPage()
          )}
        </main>
      </div>
    </div>
  )
}

import { useState, useEffect, useCallback, useRef } from 'react'
import type { City, CityData, GridCell, Sensor, Alert } from '../types'
import { generateCityData, generateGridCells, generateSensors, generateAlerts } from '../data/generators'

// ─── useCity hook ─────────────────────────────────────────────────────────────
export function useCity() {
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const [cityData, setCityData]         = useState<CityData | null>(null)
  const [gridCells, setGridCells]       = useState<GridCell[]>([])
  const [sensors, setSensors]           = useState<Sensor[]>([])
  const [alerts, setAlerts]             = useState<Alert[]>([])
  const [loading, setLoading]           = useState(false)
  const [error, setError]               = useState<string | null>(null)

  const selectCity = useCallback(async (city: City) => {
    setLoading(true)
    setError(null)
    try {
      await new Promise(r => setTimeout(r, 800)) // simulate API call
      const data  = generateCityData(city)
      const cells = generateGridCells(city)
      const sens  = generateSensors(city)
      const alts  = generateAlerts(city, data)
      setSelectedCity(city)
      setCityData(data)
      setGridCells(cells)
      setSensors(sens)
      setAlerts(alts)
    } catch (e) {
      setError('Failed to load city data. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  const refreshData = useCallback(() => {
    if (!selectedCity) return
    const data = generateCityData(selectedCity)
    setCityData(data)
    setAlerts(generateAlerts(selectedCity, data))
  }, [selectedCity])

  return { selectedCity, cityData, gridCells, sensors, alerts, loading, error, selectCity, refreshData }
}

// ─── useLiveSensors hook ──────────────────────────────────────────────────────
export function useLiveSensors(initialSensors: Sensor[], intervalMs = 3000) {
  const [liveSensors, setLiveSensors] = useState<Sensor[]>(initialSensors)

  useEffect(() => {
    setLiveSensors(initialSensors)
  }, [initialSensors])

  useEffect(() => {
    if (!initialSensors.length) return
    const id = setInterval(() => {
      setLiveSensors(prev => prev.map(s => {
        const delta = (Math.random() - 0.48) * 2.5
        const wl = Math.min(100, Math.max(0, s.waterLevel + delta))
        return {
          ...s,
          waterLevel:   Math.round(wl * 10) / 10,
          status:       wl > 82 ? 'critical' : wl > 62 ? 'warning' : 'normal',
          lastUpdated:  new Date().toLocaleTimeString(),
          history:      [...s.history.slice(1), Math.round(wl)],
        }
      }))
    }, intervalMs)
    return () => clearInterval(id)
  }, [initialSensors, intervalMs])

  return liveSensors
}

// ─── useRealTimeClock hook ────────────────────────────────────────────────────
export function useRealTimeClock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now
}

// ─── useAutoRefresh hook ──────────────────────────────────────────────────────
export function useAutoRefresh(callback: () => void, intervalMs = 120000) {
  const savedCallback = useRef(callback)
  useEffect(() => { savedCallback.current = callback }, [callback])
  useEffect(() => {
    const id = setInterval(() => savedCallback.current(), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
}

// ─── useSearchFilter hook ─────────────────────────────────────────────────────
export function useSearchFilter<T extends { name: string; state?: string }>(items: T[], query: string) {
  const [results, setResults] = useState<T[]>([])
  useEffect(() => {
    if (query.length < 2) { setResults([]); return }
    const q = query.toLowerCase()
    setResults(items.filter(i =>
      i.name.toLowerCase().includes(q) || i.state?.toLowerCase().includes(q)
    ).slice(0, 8))
  }, [query, items])
  return results
}

// ─── useLocalStorage hook ─────────────────────────────────────────────────────
export function useLocalStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : defaultValue
    } catch { return defaultValue }
  })
  const set = useCallback((v: T) => {
    setValue(v)
    try { window.localStorage.setItem(key, JSON.stringify(v)) } catch {}
  }, [key])
  return [value, set] as const
}

import axios from 'axios'
import type { PredictionInput, PredictionResult, ChatMessage } from '../types'
import { ENDPOINTS } from '../data/constants'

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000', timeout: 10000 })

// ─── Weather Service ──────────────────────────────────────────────────────────
export const weatherService = {
  getCurrent: async (lat: number, lon: number) => {
    try {
      const res = await api.get('/api/weather/current', { params: { lat, lon } })
      return res.data
    } catch {
      return null // fallback to simulated data
    }
  },
  getForecast: async (lat: number, lon: number) => {
    try {
      const res = await api.get('/api/weather/forecast', { params: { lat, lon } })
      return res.data
    } catch {
      return null
    }
  },
}

// ─── Risk Service ─────────────────────────────────────────────────────────────
export const riskService = {
  getCurrent: async (lat: number, lon: number) => {
    try {
      const res = await api.get('/api/risk/current', { params: { lat, lon } })
      return res.data
    } catch {
      return null
    }
  },
  getZones: async (lat: number, lon: number) => {
    try {
      const res = await api.get('/api/risk/zones', { params: { lat, lon } })
      return res.data
    } catch {
      return null
    }
  },
}

// ─── Sensor Service ───────────────────────────────────────────────────────────
export const sensorService = {
  getAll: async (lat: number, lon: number) => {
    try {
      const res = await api.get('/api/sensors', { params: { lat, lon } })
      return res.data
    } catch {
      return null
    }
  },
}

// ─── Prediction Service ───────────────────────────────────────────────────────
export const predictionService = {
  predict: async (input: PredictionInput): Promise<PredictionResult | null> => {
    try {
      const res = await api.post('/api/predict', input)
      return res.data
    } catch {
      return null
    }
  },
}

// ─── AI Service ───────────────────────────────────────────────────────────────
export const aiService = {
  explain: async (question: string, context: string): Promise<string> => {
    try {
      const res = await api.post('/api/ai/explain', { question, context })
      return res.data.explanation
    } catch {
      return generateLocalFallback(question, context)
    }
  },
}

function generateLocalFallback(question: string, context: string): string {
  return `**FloodSense AI Analysis**\n\n${context}\n\nI'm operating in offline mode. Based on the current data above, I can confirm the flood risk parameters are as indicated. For real-time AI explanations, please ensure the backend is running with a valid Gemini API key.\n\n*Ask me about specific risk factors, zone safety, or recommended actions.*`
}

// ─── Location Search ──────────────────────────────────────────────────────────
export const locationService = {
  search: async (query: string) => {
    try {
      const res = await api.get('/api/location/search', { params: { query } })
      return res.data
    } catch {
      return []
    }
  },
}

// ─── Analytics Service ────────────────────────────────────────────────────────
export const analyticsService = {
  get: async (lat: number, lon: number) => {
    try {
      const res = await api.get('/api/analytics', { params: { lat, lon } })
      return res.data
    } catch {
      return null
    }
  },
}

// ─── Alerts Service ───────────────────────────────────────────────────────────
export const alertsService = {
  getActive: async (lat: number, lon: number) => {
    try {
      const res = await api.get('/api/alerts', { params: { lat, lon } })
      return res.data
    } catch {
      return []
    }
  },
}

export default api

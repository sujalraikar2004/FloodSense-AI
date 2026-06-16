// ─── Core Types ───────────────────────────────────────────────────────────────

export type RiskLevel = 'low' | 'moderate' | 'high' | 'very_high';

export interface City {
  name: string;
  lat: number;
  lon: number;
  state: string;
  risk: RiskLevel;
}

export interface CityData {
  riskScore: number;
  riskLevel: RiskLevel;
  rainfall: number;
  temperature: number;
  humidity: number;
  windSpeed: number;
  elevation: number;
  highRiskZones: number;
  veryHighRiskZones: number;
  activeAlerts: number;
  sensors: number;
  ndvi: number;
  ndbi: number;
  ndwi: number;
  drainageRisk: number;
  builtupRisk: number;
  elevationRisk: number;
  lastUpdated?: string;
}

export interface GridCell {
  id: string;
  lat: number;
  lon: number;
  score: number;
  level: RiskLevel;
  color: string;
  rainfall: number;
  elevation: number;
  drainage: number;
  builtup: number;
  ndvi: number;
  ndwi: number;
  recommendation: string;
}

export interface Sensor {
  id: string;
  name: string;
  lat: number;
  lon: number;
  waterLevel: number;
  capacity: number;
  status: 'normal' | 'warning' | 'critical';
  lastUpdated: string;
  history: number[];
}

export interface ForecastPoint {
  label: string;
  hours: number;
  rainfall: number;
  riskScore: number;
  riskLevel: RiskLevel;
  warning: string;
}

export interface RainfallDataPoint {
  time: string;
  rainfall: number;
  risk: number;
  forecast?: number;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  rainfall: number;
  description: string;
  icon: string;
  feelsLike: number;
  pressure: number;
  visibility: number;
  uvIndex?: number;
}

export interface Alert {
  id: string;
  type: 'warning' | 'danger' | 'info';
  title: string;
  message: string;
  zone?: string;
  timestamp: string;
  active: boolean;
}

export interface PredictionInput {
  rainfall_mm: number;
  elevation: number;
  slope: number;
  drainage_density: number;
  distance_to_drain: number;
  builtup_percentage: number;
  ndvi: number;
  ndbi: number;
  ndwi: number;
  population_density: number;
  road_density: number;
  water_level: number;
}

export interface PredictionResult {
  score: number;
  level: RiskLevel;
  confidence: number;
  causes: string[];
  recommendation: string;
  featureContributions: Record<string, number>;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  badge?: string | number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
  color: string;
}

export interface AnalyticsData {
  riskDistribution: { name: string; value: number; color: string }[];
  rainfallTrend: RainfallDataPoint[];
  zonalRisk: { id: string; score: number; fill: string; rainfall: number }[];
  featureImportance: FeatureImportance[];
  scatterData: { x: number; y: number; level: RiskLevel }[];
  alertHistory: { date: string; count: number; severity: string }[];
}

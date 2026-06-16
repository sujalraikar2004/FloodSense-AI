from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum


class RiskLevel(str, Enum):
    low       = "low"
    moderate  = "moderate"
    high      = "high"
    very_high = "very_high"


class PredictionInput(BaseModel):
    rainfall_mm:        float = Field(..., ge=0,   le=500,   description="Current rainfall in mm/h")
    elevation:          float = Field(..., ge=0,   le=1000,  description="Elevation in metres")
    slope:              float = Field(..., ge=0,   le=90,    description="Slope in degrees")
    drainage_density:   float = Field(..., ge=0,   le=1,     description="Drainage network density 0-1")
    distance_to_drain:  float = Field(..., ge=0,   le=5000,  description="Distance to nearest drain in metres")
    builtup_percentage: float = Field(..., ge=0,   le=100,   description="Built-up land cover %")
    ndvi:               float = Field(..., ge=-1,  le=1,     description="Normalized Difference Vegetation Index")
    ndbi:               float = Field(..., ge=-1,  le=1,     description="Normalized Difference Built-up Index")
    ndwi:               float = Field(..., ge=-1,  le=1,     description="Normalized Difference Water Index")
    population_density: float = Field(..., ge=0,   le=100000,description="Population per km²")
    road_density:       float = Field(..., ge=0,   le=1,     description="Road network density 0-1")
    water_level:        float = Field(..., ge=0,   le=100,   description="Current sensor water level %")


class PredictionOutput(BaseModel):
    score:                  int
    level:                  RiskLevel
    confidence:             float
    causes:                 List[str]
    recommendation:         str
    feature_contributions:  dict


class AIExplainRequest(BaseModel):
    question: str
    context:  str


class AIExplainResponse(BaseModel):
    explanation: str
    source:      str  # "gemini" or "local"


class WeatherData(BaseModel):
    temperature:  float
    feels_like:   float
    humidity:     int
    wind_speed:   float
    rainfall:     float
    pressure:     int
    visibility:   int
    description:  str
    icon:         str
    uv_index:     Optional[float] = None


class SensorData(BaseModel):
    id:           str
    name:         str
    lat:          float
    lon:          float
    water_level:  float
    capacity:     int
    status:       str
    last_updated: str
    history:      List[float]


class GridCell(BaseModel):
    id:             str
    lat:            float
    lon:            float
    score:          int
    level:          RiskLevel
    color:          str
    rainfall:       float
    elevation:      float
    drainage:       float
    builtup:        float
    ndvi:           float
    ndwi:           float
    recommendation: str


class RiskResponse(BaseModel):
    risk_score:           int
    risk_level:           RiskLevel
    rainfall:             float
    drainage_risk:        int
    builtup_risk:         int
    elevation_risk:       int
    ndvi:                 float
    ndbi:                 float
    ndwi:                 float
    high_risk_zones:      int
    very_high_risk_zones: int
    active_alerts:        int
    sensors:              int
    last_updated:         str


class LocationResult(BaseModel):
    name:    str
    state:   str
    country: str
    lat:     float
    lon:     float
    risk:    Optional[RiskLevel] = None

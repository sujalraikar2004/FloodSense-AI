from fastapi import APIRouter, Query
from datetime import datetime
from app.services.risk_engine import (
    calculate_risk_score, generate_grid_cells, get_risk_level, RISK_COLORS
)
from app.services.weather_service import fetch_current_weather
import math

router = APIRouter()

CITY_RISK_MAP = {
    "mumbai":"high","delhi":"moderate","bengaluru":"moderate","chennai":"high",
    "hyderabad":"moderate","kolkata":"very_high","pune":"moderate","ahmedabad":"low",
    "patna":"very_high","guwahati":"very_high","bhubaneswar":"high","kochi":"high",
    "surat":"high","varanasi":"high","nagpur":"moderate","jaipur":"low",
    "lucknow":"moderate","indore":"low","ranchi":"moderate","visakhapatnam":"high",
}

def _infer_base_risk(lat: float, lon: float) -> str:
    # Simple heuristic based on proximity to flood-prone regions
    if lat < 15:   return "high"
    if lat > 27:   return "moderate"
    if lon < 74:   return "low"
    if lon > 88:   return "very_high"
    return "moderate"

@router.get("/current")
async def current_risk(lat: float = Query(...), lon: float = Query(...), city: str = Query(default="")):
    weather = await fetch_current_weather(lat, lon)
    seed    = int(abs(lat * 100 + lon * 10)) % 1000
    base    = CITY_RISK_MAP.get(city.lower().strip(), _infer_base_risk(lat, lon))
    base_scores = {"low": 18, "moderate": 40, "high": 63, "very_high": 84}
    noise       = (seed % 17) - 8
    risk_score  = min(97, max(5, base_scores[base] + noise))
    level       = get_risk_level(risk_score)

    return {
        "riskScore":          risk_score,
        "riskLevel":          level.value,
        "rainfall":           weather["rainfall"],
        "temperature":        weather["temperature"],
        "humidity":           weather["humidity"],
        "windSpeed":          weather["wind_speed"],
        "elevation":          abs(seed % 100) + 10,
        "highRiskZones":      abs(seed % 15) + 2,
        "veryHighRiskZones":  abs(seed % 7),
        "activeAlerts":       abs(seed % 5),
        "sensors":            abs(seed % 18) + 8,
        "ndvi":               round((abs(seed % 50) + 15) / 100, 2),
        "ndbi":               round((abs(seed % 55) + 20) / 100, 2),
        "ndwi":               round((abs(seed % 40) + 5) / 100, 2),
        "drainageRisk":       abs(seed % 70) + 20,
        "builtupRisk":        abs(seed % 65) + 25,
        "elevationRisk":      abs(seed % 60) + 15,
        "lastUpdated":        datetime.utcnow().isoformat(),
    }

@router.get("/zones")
async def risk_zones(lat: float = Query(...), lon: float = Query(...), city: str = Query(default="")):
    base = CITY_RISK_MAP.get(city.lower().strip(), _infer_base_risk(lat, lon))
    cells = generate_grid_cells(lat, lon, city or "Unknown", base, rows=5, cols=5)
    return {"zones": cells, "count": len(cells), "city": city}

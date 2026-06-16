"""
FloodSense AI — Risk Calculation Engine
Weighted composite risk scoring formula
"""

import math
import random
from typing import List, Dict, Any
from app.models.schemas import RiskLevel


RISK_COLORS = {
    "low":       "#22c55e",
    "moderate":  "#eab308",
    "high":      "#f97316",
    "very_high": "#ef4444",
}

RECOMMENDATIONS = {
    "low":       "Normal conditions. Continue standard monitoring.",
    "moderate":  "Monitor rainfall closely. Avoid waterlogging-prone roads.",
    "high":      "Avoid low-lying roads. Inspect drainage. Alert emergency teams.",
    "very_high": "EMERGENCY: Activate full response. Evacuate high-risk zones immediately.",
}


def get_risk_level(score: float) -> RiskLevel:
    if score <= 25: return RiskLevel.low
    if score <= 50: return RiskLevel.moderate
    if score <= 75: return RiskLevel.high
    return RiskLevel.very_high


def calculate_risk_score(
    rainfall_mm: float,
    elevation: float,
    drainage_density: float,
    builtup_pct: float,
    ndvi: float,
    ndbi: float,
    ndwi: float,
    water_level: float,
    forecast_rainfall: float = 0.0,
) -> Dict[str, Any]:
    """
    FloodSense Risk Formula v2.0
    Score = 0.30*rainfall + 0.15*drainage + 0.10*elevation + 0.10*builtup
          + 0.05*vegetation + 0.05*ndwi + 0.05*forecast + 0.05*sensor
          + 0.15*base_susceptibility
    Normalised to 0-100
    """
    # Individual component scores (0-100)
    rainfall_score   = min(100, (rainfall_mm / 120) * 100)
    drainage_score   = max(0, 100 - drainage_density * 100)
    elevation_score  = max(0, 100 - (elevation / 80) * 100)
    builtup_score    = builtup_pct
    veg_score        = max(0, (1 - ndvi) * 100)
    water_score      = max(0, ndwi * 200)
    forecast_score   = min(100, (forecast_rainfall / 100) * 100)
    sensor_score     = water_level
    base_score       = (builtup_score * 0.4 + veg_score * 0.3 + water_score * 0.3)

    composite = (
        0.30 * rainfall_score   +
        0.15 * drainage_score   +
        0.10 * elevation_score  +
        0.10 * builtup_score    +
        0.05 * veg_score        +
        0.05 * water_score      +
        0.05 * forecast_score   +
        0.05 * sensor_score     +
        0.15 * base_score
    )

    score = min(98, max(3, round(composite)))
    level = get_risk_level(score)

    return {
        "score":          score,
        "level":          level.value,
        "color":          RISK_COLORS[level.value],
        "components": {
            "rainfall":  round(rainfall_score),
            "drainage":  round(drainage_score),
            "elevation": round(elevation_score),
            "builtup":   round(builtup_score),
            "vegetation":round(veg_score),
            "water":     round(water_score),
            "sensor":    round(sensor_score),
        },
        "recommendation": RECOMMENDATIONS[level.value],
    }


def seeded_float(seed: int, min_v: float, max_v: float, offset: int = 0) -> float:
    """Deterministic pseudo-random float"""
    s = (seed * 1664525 + 1013904223 + offset * 31337) & 0xFFFFFFFF
    return min_v + ((abs(s) % 10000) / 10000.0) * (max_v - min_v)


def generate_grid_cells(lat: float, lon: float, city_name: str, base_risk: str, rows: int = 5, cols: int = 5):
    """Generate risk grid cells around a coordinate"""
    spread  = 0.10
    cells   = []
    base_scores = {"low": 18, "moderate": 40, "high": 63, "very_high": 84}
    base    = base_scores.get(base_risk, 40)

    for r in range(rows):
        for c in range(cols):
            seed   = r * cols * 173 + c * 97 + ord(city_name[0]) * 31 + r * c
            offset = abs(seed % 37) - 18
            score  = min(99, max(3, round(base + offset + (seed % 7) - 3)))
            level  = get_risk_level(score).value
            clat   = lat - spread / 2 + (r / max(rows-1,1)) * spread
            clon   = lon - spread / 2 + (c / max(cols-1,1)) * spread

            cells.append({
                "id":             f"G{r*cols+c+1:03d}",
                "lat":            round(clat, 5),
                "lon":            round(clon, 5),
                "score":          score,
                "level":          level,
                "color":          RISK_COLORS[level],
                "rainfall":       abs(seed % 100) + 10,
                "elevation":      abs(seed % 80) + 5,
                "drainage":       abs((seed * 7) % 80) + 15,
                "builtup":        abs((seed * 11) % 70) + 25,
                "ndvi":           round((abs(seed % 55) + 10) / 100, 2),
                "ndwi":           round((abs(seed % 40) + 5) / 100, 2),
                "recommendation": RECOMMENDATIONS[level],
            })
    return cells


def generate_sensors(lat: float, lon: float, city_name: str, count: int = 14):
    """Generate simulated IoT water-level sensors"""
    sensors = []
    for i in range(count):
        angle      = (i / count) * 2 * math.pi
        radius     = 0.02 + (i % 5) * 0.006
        seed       = i * 251 + ord(city_name[0]) * 37
        water_level= abs(seed % 88) + 10
        status     = "critical" if water_level > 82 else "warning" if water_level > 62 else "normal"
        history    = [
            max(0, min(100, water_level + math.sin((h + i) * 0.7) * 15 + (h % 7) - 3))
            for h in range(24)
        ]
        sensors.append({
            "id":          f"SNS-{i+1:03d}",
            "name":        f"{city_name} Ward-{i+1} Monitor",
            "lat":         round(lat + math.sin(angle) * radius, 5),
            "lon":         round(lon + math.cos(angle) * radius, 5),
            "waterLevel":  round(water_level, 1),
            "capacity":    100,
            "status":      status,
            "lastUpdated": "live",
            "history":     [round(v, 1) for v in history],
        })
    return sensors

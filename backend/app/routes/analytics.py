from fastapi import APIRouter, Query
from datetime import datetime, timedelta
import math

router = APIRouter()

@router.get("")
async def get_analytics(lat: float = Query(...), lon: float = Query(...)):
    seed = int(abs(lat * 100 + lon * 10)) % 1000

    rainfall_trend = []
    for i in range(25):
        h   = (datetime.now() - timedelta(hours=24-i)).hour
        base= 45 if 14 <= h <= 20 else 15
        rf  = max(0, base + math.sin(i*0.9)*20 + (seed % 15))
        rainfall_trend.append({
            "time":    f"{h:02d}:00",
            "rainfall": round(rf, 1),
            "risk":     round(min(98, rf*1.3+20)),
        })

    alert_history = []
    for i in range(7):
        d = (datetime.now() - timedelta(days=6-i)).strftime("%d %b")
        alert_history.append({
            "date":     d,
            "count":    abs(seed % 5) + i % 3,
            "severity": ["low","moderate","high","very_high"][i % 4],
        })

    return {
        "rainfallTrend":      rainfall_trend,
        "alertHistory":       alert_history,
        "featureImportance": [
            {"feature":"Rainfall",   "importance":30,"color":"#3b82f6"},
            {"feature":"Drainage",   "importance":22,"color":"#f97316"},
            {"feature":"Elevation",  "importance":18,"color":"#06b6d4"},
            {"feature":"Built-up",   "importance":14,"color":"#8b5cf6"},
            {"feature":"NDVI",       "importance": 8,"color":"#22c55e"},
            {"feature":"NDBI",       "importance": 5,"color":"#eab308"},
            {"feature":"Slope",      "importance": 3,"color":"#ec4899"},
        ],
    }

"""Weather data fetching with OpenWeatherMap fallback to simulation"""
import os, httpx, random, math
from datetime import datetime
from typing import Optional


OWM_KEY = os.getenv("OPENWEATHER_API_KEY", "")
OWM_BASE = "https://api.openweathermap.org/data/2.5"


async def fetch_current_weather(lat: float, lon: float) -> dict:
    """Fetch real weather; fall back to realistic simulation"""
    if OWM_KEY:
        try:
            async with httpx.AsyncClient(timeout=8) as client:
                r = await client.get(f"{OWM_BASE}/weather", params={
                    "lat": lat, "lon": lon, "appid": OWM_KEY, "units": "metric"
                })
                if r.status_code == 200:
                    d = r.json()
                    rain_1h = d.get("rain", {}).get("1h", 0)
                    return {
                        "temperature":  round(d["main"]["temp"], 1),
                        "feels_like":   round(d["main"]["feels_like"], 1),
                        "humidity":     d["main"]["humidity"],
                        "wind_speed":   round(d["wind"]["speed"] * 3.6, 1),
                        "rainfall":     round(rain_1h, 1),
                        "pressure":     d["main"]["pressure"],
                        "visibility":   d.get("visibility", 10000) // 1000,
                        "description":  d["weather"][0]["description"].title(),
                        "icon":         d["weather"][0]["icon"],
                        "source":       "openweathermap",
                    }
        except Exception:
            pass

    # Simulate realistic Indian weather
    seed     = int(abs(lat * 100 + lon * 10)) % 1000
    hour     = datetime.now().hour
    base_rf  = 30 if (14 <= hour <= 20) else 10
    return {
        "temperature":  round(28 + (seed % 12) - 2, 1),
        "feels_like":   round(31 + (seed % 8), 1),
        "humidity":     65 + seed % 30,
        "wind_speed":   round(10 + seed % 30, 1),
        "rainfall":     round(base_rf + (seed % 60), 1),
        "pressure":     1005 + seed % 20,
        "visibility":   6 + seed % 8,
        "description":  random.choice(["Moderate Rain", "Heavy Rain", "Overcast Clouds", "Light Rain"]),
        "icon":         "10d",
        "source":       "simulated",
    }


async def fetch_forecast(lat: float, lon: float) -> list:
    """Fetch 24h forecast; fall back to simulation"""
    if OWM_KEY:
        try:
            async with httpx.AsyncClient(timeout=8) as client:
                r = await client.get(f"{OWM_BASE}/forecast", params={
                    "lat": lat, "lon": lon, "appid": OWM_KEY, "units": "metric", "cnt": 8
                })
                if r.status_code == 200:
                    items = r.json()["list"]
                    return [
                        {
                            "dt":       item["dt"],
                            "rainfall": round(item.get("rain", {}).get("3h", 0) / 3, 1),
                            "temp":     round(item["main"]["temp"], 1),
                            "humidity": item["main"]["humidity"],
                        }
                        for item in items
                    ]
        except Exception:
            pass

    # Simulate forecast
    seed = int(abs(lat * 100 + lon * 10)) % 100
    return [
        {
            "dt":       int(datetime.now().timestamp()) + h * 3600,
            "rainfall": round(20 + seed % 60 + math.sin(h * 0.8) * 15, 1),
            "temp":     round(28 + math.sin(h * 0.3) * 4, 1),
            "humidity": 70 + h % 20,
        }
        for h in range(0, 25, 3)
    ]

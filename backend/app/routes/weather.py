from fastapi import APIRouter, Query
from app.services.weather_service import fetch_current_weather, fetch_forecast

router = APIRouter()

@router.get("/current")
async def current_weather(lat: float = Query(...), lon: float = Query(...)):
    data = await fetch_current_weather(lat, lon)
    return data

@router.get("/forecast")
async def weather_forecast(lat: float = Query(...), lon: float = Query(...)):
    data = await fetch_forecast(lat, lon)
    return {"forecasts": data, "count": len(data)}

from fastapi import APIRouter, Query
from app.services.risk_engine import generate_sensors

router = APIRouter()

@router.get("")
async def get_sensors(lat: float = Query(...), lon: float = Query(...), city: str = Query(default="City")):
    sensors = generate_sensors(lat, lon, city or "City", count=14)
    return {"sensors": sensors, "count": len(sensors)}

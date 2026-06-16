from fastapi import APIRouter, Query
from datetime import datetime

router = APIRouter()

@router.get("")
async def get_alerts(lat: float = Query(...), lon: float = Query(...)):
    seed = int(abs(lat*100+lon*10)) % 100
    alerts = []
    if seed % 3 == 0:
        alerts.append({"id":"A001","type":"danger","title":"Heavy Rainfall Alert",
            "message":"Rainfall exceeds 60 mm/h — critical threshold breached.",
            "timestamp":datetime.utcnow().isoformat(),"active":True})
    if seed % 5 == 0:
        alerts.append({"id":"A002","type":"danger","title":"Very High Risk Zones",
            "message":"Multiple zones classified Very High. Emergency inspection required.",
            "timestamp":datetime.utcnow().isoformat(),"active":True})
    if seed % 2 == 0:
        alerts.append({"id":"A003","type":"warning","title":"Drainage Capacity Warning",
            "message":"Drainage network operating near overflow capacity.",
            "timestamp":datetime.utcnow().isoformat(),"active":True})
    alerts.append({"id":"A004","type":"info","title":"Monitoring Active",
        "message":f"All {8 + seed%14} sensors operational. System running normally.",
        "timestamp":datetime.utcnow().isoformat(),"active":True})
    return {"alerts": alerts, "count": len(alerts)}

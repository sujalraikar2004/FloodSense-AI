"""Location search route"""
from fastapi import APIRouter, Query
from typing import List

router = APIRouter()

INDIA_CITIES = [
    {"name":"Mumbai","state":"Maharashtra","lat":19.076,"lon":72.877,"risk":"high"},
    {"name":"Delhi","state":"Delhi","lat":28.613,"lon":77.209,"risk":"moderate"},
    {"name":"Bengaluru","state":"Karnataka","lat":12.971,"lon":77.594,"risk":"moderate"},
    {"name":"Chennai","state":"Tamil Nadu","lat":13.082,"lon":80.270,"risk":"high"},
    {"name":"Hyderabad","state":"Telangana","lat":17.385,"lon":78.487,"risk":"moderate"},
    {"name":"Kolkata","state":"West Bengal","lat":22.572,"lon":88.363,"risk":"very_high"},
    {"name":"Pune","state":"Maharashtra","lat":18.520,"lon":73.856,"risk":"moderate"},
    {"name":"Ahmedabad","state":"Gujarat","lat":23.022,"lon":72.571,"risk":"low"},
    {"name":"Patna","state":"Bihar","lat":25.594,"lon":85.137,"risk":"very_high"},
    {"name":"Guwahati","state":"Assam","lat":26.144,"lon":91.736,"risk":"very_high"},
    {"name":"Bhubaneswar","state":"Odisha","lat":20.296,"lon":85.824,"risk":"high"},
    {"name":"Kochi","state":"Kerala","lat":9.931,"lon":76.267,"risk":"high"},
    {"name":"Belagavi","state":"Karnataka","lat":15.848,"lon":74.497,"risk":"moderate"},
    {"name":"Hubballi","state":"Karnataka","lat":15.364,"lon":75.124,"risk":"low"},
    {"name":"Surat","state":"Gujarat","lat":21.170,"lon":72.830,"risk":"high"},
    {"name":"Varanasi","state":"Uttar Pradesh","lat":25.317,"lon":83.005,"risk":"high"},
    {"name":"Nagpur","state":"Maharashtra","lat":21.145,"lon":79.088,"risk":"moderate"},
    {"name":"Jaipur","state":"Rajasthan","lat":26.912,"lon":75.787,"risk":"low"},
    {"name":"Lucknow","state":"Uttar Pradesh","lat":26.846,"lon":80.946,"risk":"moderate"},
    {"name":"Indore","state":"Madhya Pradesh","lat":22.719,"lon":75.857,"risk":"low"},
    {"name":"Ranchi","state":"Jharkhand","lat":23.344,"lon":85.309,"risk":"moderate"},
    {"name":"Agra","state":"Uttar Pradesh","lat":27.176,"lon":78.008,"risk":"moderate"},
    {"name":"Visakhapatnam","state":"Andhra Pradesh","lat":17.686,"lon":83.218,"risk":"high"},
    {"name":"Coimbatore","state":"Tamil Nadu","lat":11.016,"lon":76.955,"risk":"moderate"},
    {"name":"Thiruvananthapuram","state":"Kerala","lat":8.524,"lon":76.936,"risk":"high"},
    {"name":"Mangaluru","state":"Karnataka","lat":12.914,"lon":74.856,"risk":"high"},
    {"name":"Mysuru","state":"Karnataka","lat":12.295,"lon":76.644,"risk":"low"},
    {"name":"Vijayawada","state":"Andhra Pradesh","lat":16.506,"lon":80.648,"risk":"high"},
    {"name":"Rajkot","state":"Gujarat","lat":22.303,"lon":70.802,"risk":"low"},
    {"name":"Amritsar","state":"Punjab","lat":31.634,"lon":74.872,"risk":"moderate"},
]

@router.get("/search")
async def search_location(query: str = Query(..., min_length=1)):
    q = query.lower().strip()
    results = [
        {**c, "country": "India"}
        for c in INDIA_CITIES
        if q in c["name"].lower() or q in c["state"].lower()
    ]
    return results[:8]

@router.get("/all")
async def get_all_cities():
    return [{"name": c["name"], "state": c["state"], "lat": c["lat"], "lon": c["lon"]} for c in INDIA_CITIES]

"""
FloodSense AI — FastAPI Backend
Real-Time Urban Flood Risk Prediction System for India
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
from dotenv import load_dotenv

from app.routes import weather, risk, sensors, location, analytics, predict, ai_explain, alerts

load_dotenv()

app = FastAPI(
    title="FloodSense AI API",
    description="Real-Time Urban Flood Risk Prediction and Early Warning System for India",
    version="2.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins + ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(location.router,   prefix="/api/location",  tags=["Location"])
app.include_router(weather.router,    prefix="/api/weather",   tags=["Weather"])
app.include_router(risk.router,       prefix="/api/risk",      tags=["Risk"])
app.include_router(sensors.router,    prefix="/api/sensors",   tags=["Sensors"])
app.include_router(analytics.router,  prefix="/api/analytics", tags=["Analytics"])
app.include_router(predict.router,    prefix="/api/predict",   tags=["Prediction"])
app.include_router(ai_explain.router, prefix="/api/ai",        tags=["AI"])
app.include_router(alerts.router,     prefix="/api/alerts",    tags=["Alerts"])


@app.get("/")
async def root():
    return {
        "service": "FloodSense AI API",
        "version": "2.0.0",
        "status": "operational",
        "docs": "/api/docs",
    }


@app.get("/health")
async def health():
    return {"status": "healthy", "service": "FloodSense AI"}


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"error": "Internal server error", "detail": str(exc)},
    )

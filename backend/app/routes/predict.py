from fastapi import APIRouter
from app.models.schemas import PredictionInput
import os, joblib, numpy as np

router  = APIRouter()
MODEL_PATH = os.path.join(os.path.dirname(__file__), "../../ml/flood_model.joblib")
_model  = None

def _load_model():
    global _model
    if _model is None and os.path.exists(MODEL_PATH):
        try:
            _model = joblib.load(MODEL_PATH)
        except Exception:
            _model = None
    return _model

def _rule_based(inp: PredictionInput) -> dict:
    from app.services.risk_engine import get_risk_level, RECOMMENDATIONS
    rf   = min(1, inp.rainfall_mm/150)*30
    elv  = max(0, 1-inp.elevation/100)*10
    blt  = (inp.builtup_percentage/100)*14
    wl   = (inp.water_level/100)*12
    veg  = max(0, 1-inp.ndvi)*8
    ndbi = max(0, inp.ndbi)*8
    dr   = (1-inp.drainage_density)*10
    dist = max(0, 1-inp.distance_to_drain/1000)*8
    score= min(98, max(3, round(rf+elv+blt+wl+veg+ndbi+dr+dist)))
    level= get_risk_level(score)
    return {"score": score, "level": level.value, "confidence": 0.78}

@router.post("")
async def predict_risk(inp: PredictionInput):
    from app.services.risk_engine import get_risk_level, RECOMMENDATIONS

    model = _load_model()
    features = np.array([[
        inp.rainfall_mm, inp.elevation, inp.slope,
        inp.drainage_density, inp.distance_to_drain,
        inp.builtup_percentage, inp.ndvi, inp.ndbi, inp.ndwi,
        inp.population_density, inp.road_density, inp.water_level,
    ]])

    if model is not None:
        try:
            pred  = int(model.predict(features)[0])
            proba = model.predict_proba(features)[0]
            score = min(98, max(3, round(pred * 25 + 12)))
            conf  = float(max(proba))
            level = get_risk_level(score)
        except Exception:
            rb    = _rule_based(inp)
            score = rb["score"]; conf = rb["confidence"]; level = get_risk_level(score)
    else:
        rb    = _rule_based(inp)
        score = rb["score"]; conf = rb["confidence"]; level = get_risk_level(score)

    causes = []
    if inp.rainfall_mm > 60:          causes.append(f"Heavy rainfall ({inp.rainfall_mm} mm/h)")
    if inp.builtup_percentage > 60:   causes.append(f"High built-up surface ({inp.builtup_percentage}%)")
    if inp.water_level > 70:          causes.append(f"Critical sensor level ({inp.water_level}%)")
    if inp.ndvi < 0.25:               causes.append(f"Low vegetation NDVI={inp.ndvi:.2f}")
    if inp.drainage_density < 0.4:    causes.append(f"Poor drainage density ({inp.drainage_density:.2f})")
    if inp.elevation < 20:            causes.append(f"Low elevation zone ({inp.elevation}m)")
    if not causes:                    causes.append("Combination of moderate risk indicators")

    return {
        "score":       score,
        "level":       level.value,
        "confidence":  round(conf * 100, 1),
        "causes":      causes,
        "recommendation": RECOMMENDATIONS[level.value],
        "featureContributions": {
            "Rainfall":    round(min(1,inp.rainfall_mm/150)*30),
            "Built-up":    round((inp.builtup_percentage/100)*14),
            "Water Level": round((inp.water_level/100)*12),
            "Drainage":    round((1-inp.drainage_density)*10),
            "Vegetation":  round(max(0,1-inp.ndvi)*8),
            "Elevation":   round(max(0,1-inp.elevation/100)*10),
        },
        "modelSource": "random_forest" if model else "rule_based",
    }

from fastapi import APIRouter
from pydantic import BaseModel
import os, httpx

router = APIRouter()
GEMINI_KEY = os.getenv("GEMINI_API_KEY", "")

class ExplainRequest(BaseModel):
    question: str
    context:  str

def local_fallback(question: str, context: str) -> str:
    q = question.lower()
    if any(w in q for w in ["why","cause","reason"]):
        return f"**Flood Risk Analysis**\n\n{context}\n\nThe elevated risk is primarily driven by the rainfall intensity and built-up surface density reducing natural water absorption. High NDBI values indicate dense urban coverage, while low NDVI suggests minimal vegetation for natural drainage. The drainage network is operating near capacity under these conditions."
    if any(w in q for w in ["safe","zone","area"]):
        return f"**Safe Zone Assessment**\n\n{context}\n\nBased on current sensor and GIS data, higher elevation zones with adequate vegetation cover (NDVI>0.4) and functional drainage are classified as lower risk. Avoid areas near water channels and low-lying roads during active rainfall events."
    if any(w in q for w in ["action","citizen","do","should"]):
        return f"**Citizen Action Guide**\n\n{context}\n\nCitizens in high-risk zones should monitor official alerts, avoid flood-prone roads, and keep emergency contacts (NDRF: 011-24363260, State SDRF: 112) readily available. Move valuables to upper floors and follow evacuation orders immediately if issued."
    return f"**FloodSense AI Analysis**\n\n{context}\n\nBased on the current data, the flood risk assessment reflects real-time weather, GIS, and sensor readings. For more specific analysis, please refine your question about causes, zones, actions, or methodology."

@router.post("")
async def explain(req: ExplainRequest):
    if GEMINI_KEY:
        try:
            async with httpx.AsyncClient(timeout=15) as client:
                r = await client.post(
                    f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_KEY}",
                    json={
                        "contents": [{
                            "parts": [{"text": f"You are FloodSense AI, an expert flood risk analyst for Indian cities. Use **bold** for key values. Be concise and actionable.\n\nContext:\n{req.context}\n\nQuestion: {req.question}"}]
                        }],
                        "generationConfig": {"maxOutputTokens": 512, "temperature": 0.3},
                    }
                )
                if r.status_code == 200:
                    text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
                    return {"explanation": text, "source": "gemini"}
        except Exception:
            pass

    return {"explanation": local_fallback(req.question, req.context), "source": "local"}

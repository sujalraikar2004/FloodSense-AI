# FloodSense AI

<p align="center">
  <b>Real-time urban flood risk prediction and early warning for Indian cities.</b>
</p>

<p align="center">
  FloodSense AI combines weather intelligence, GIS-style risk grids, remote sensing indices, simulated IoT sensors, machine learning, and AI explanations into one full-stack disaster intelligence dashboard.
</p>

<p align="center">
  <a href="https://react.dev"><img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white"></a>
  <a href="https://vitejs.dev"><img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white"></a>
  <a href="https://fastapi.tiangolo.com"><img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-0.104-009688?logo=fastapi&logoColor=white"></a>
  <a href="https://scikit-learn.org"><img alt="scikit-learn" src="https://img.shields.io/badge/scikit--learn-1.3-F7931E?logo=scikitlearn&logoColor=white"></a>
  <a href="https://www.docker.com"><img alt="Docker" src="https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white"></a>
</p>

---

## Why FloodSense AI?

Urban flooding is rarely caused by rain alone. It is the result of rainfall intensity, drainage capacity, elevation, built-up density, vegetation loss, waterlogging patterns, and delayed decision-making. FloodSense AI turns those signals into an interactive risk intelligence platform that can help students, researchers, civic-tech builders, and disaster management teams explore how flood risk evolves across a city.

The project is designed as a polished open-source reference implementation: it runs locally, works even without paid API keys through deterministic simulation, and includes a trained ML model plus a reproducible dataset generation pipeline.

## Preview

| Dashboard | Flood Map | AI Assistant |
|---|---|---|
| Live city risk score, rainfall, alerts, and sensor status | 5x5 risk grid with water-level sensor overlays | Context-aware flood risk explanations with Gemini or local fallback |

> Add screenshots or a short demo GIF here after pushing to GitHub. Suggested paths: `docs/screenshots/dashboard.png`, `docs/screenshots/map.png`, `docs/screenshots/assistant.png`.

## Highlights

- India-focused city search with 25+ seeded urban locations.
- Real-time weather integration through OpenWeatherMap, with realistic simulation fallback.
- ML flood risk prediction using a Random Forest classifier trained on 50,000 synthetic urban flood records.
- 12-feature prediction form covering rainfall, elevation, slope, drainage, land cover, population density, road density, and water level.
- Remote sensing indicators: NDVI, NDBI, and NDWI.
- Interactive Leaflet map with a deterministic 5x5 risk grid.
- Simulated IoT water-level network with 14 sensors per city and live frontend updates.
- 24-hour rainfall and risk forecast visualizations.
- Analytics dashboard built with Recharts.
- AI explanation endpoint powered by Gemini when configured, with a local rules-based fallback.
- Professional flood risk report view with browser print/PDF export.
- Docker Compose setup for frontend, backend, and MongoDB.

## Product Tour

| Area | What it does |
|---|---|
| Landing | Animated introduction and project capability overview |
| Dashboard | City-level risk score, weather, alerts, remote sensing metrics, and quick navigation |
| Map | Leaflet-based flood risk grid and live sensor markers |
| Analytics | Risk distribution, rainfall trend, alert history, feature importance, and scatter analysis |
| Prediction | Manual 12-parameter ML inference workflow |
| Sensors | Simulated water-level sensor health and history |
| Forecast | Now, +1h, +3h, +6h, +12h, and +24h risk outlook |
| AI Assistant | Natural language flood risk questions using current city context |
| Report | Printable disaster-management style assessment report |
| Methodology | Explanation of formulas, model inputs, indices, and limitations |

## Architecture

```text
floodsense-ai/
├── frontend/
│   ├── src/
│   │   ├── components/        # Sidebar, topbar, map, and shared UI
│   │   ├── pages/             # Dashboard, map, analytics, prediction, report, etc.
│   │   ├── data/              # City constants and deterministic data generators
│   │   ├── hooks/             # City state and live sensor simulation
│   │   ├── services/          # Axios API client
│   │   └── types/             # TypeScript domain models
│   ├── Dockerfile
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── routes/            # Weather, risk, sensors, analytics, prediction, AI, alerts
│   │   ├── services/          # Risk engine and weather service
│   │   ├── models/            # Pydantic schemas
│   │   └── ml/                # Runtime model assets
│   ├── Dockerfile
│   └── requirements.txt
│
├── ml/
│   ├── generate_dataset.py    # Synthetic flood dataset generator
│   ├── train_model.py         # Model training and evaluation
│   ├── dataset.csv            # 50,000 generated samples
│   ├── flood_model.joblib     # Trained model artifact
│   └── model_metadata.json    # Accuracy, CV score, classes, and feature list
│
├── documentation/
│   └── methodology.md
│
└── docker-compose.yml
```

## Tech Stack

| Layer | Tools |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Leaflet, Recharts, Lucide React |
| Backend | FastAPI, Uvicorn, Pydantic v2, HTTPX, python-dotenv |
| Machine Learning | scikit-learn, XGBoost, pandas, NumPy, joblib |
| Data and GIS | OpenWeatherMap, OpenStreetMap tiles, GeoJSON-style grid generation, synthetic RS indices |
| AI | Google Gemini API with local fallback explanations |
| Reports | Browser print/PDF workflow, jsPDF/html2canvas dependencies |
| Deployment | Docker, Docker Compose, MongoDB service |

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- npm
- Docker and Docker Compose, optional

### Option 1: Run With Docker

```bash
docker compose up --build
```

Then open:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000`
- API docs: `http://localhost:8000/api/docs`

### Option 2: Run Locally

Start the backend:

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Start the frontend in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

The app can run without API keys because the backend and frontend include simulation fallbacks. For live integrations, create local `.env` files with placeholder values like these.

`frontend/.env`

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_OPENWEATHER_API_KEY=your_openweather_key
VITE_GEMINI_API_KEY=your_gemini_key
VITE_MAPBOX_TOKEN=your_mapbox_token
```

`backend/.env`

```env
OPENWEATHER_API_KEY=your_openweather_key
GEMINI_API_KEY=your_gemini_key
DATABASE_URL=mongodb://localhost:27017/floodsense
DEBUG=true
CORS_ORIGINS=http://localhost:5173
```

> Security note: before open-sourcing, remove real `.env` files from git history and publish only `.env.example` files with placeholder values.

## API Reference

FastAPI serves interactive documentation at `http://localhost:8000/api/docs`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service health check |
| `GET` | `/api/location/search?query=mumbai` | Search supported Indian cities |
| `GET` | `/api/location/all` | List all seeded cities |
| `GET` | `/api/weather/current?lat=&lon=` | Current weather and rainfall |
| `GET` | `/api/weather/forecast?lat=&lon=` | 24-hour forecast points |
| `GET` | `/api/risk/current?lat=&lon=&city=` | City risk score and contributing indicators |
| `GET` | `/api/risk/zones?lat=&lon=&city=` | 5x5 city risk grid |
| `GET` | `/api/sensors?lat=&lon=&city=` | Simulated IoT sensor network |
| `GET` | `/api/analytics?lat=&lon=` | Charts and analytical datasets |
| `GET` | `/api/alerts?lat=&lon=` | Active alert feed |
| `POST` | `/api/predict` | ML or rule-based flood risk prediction |
| `POST` | `/api/ai` | Gemini or local flood explanation |

## ML Model

FloodSense AI ships with a trained classifier and the scripts needed to regenerate it.

| Property | Value |
|---|---|
| Model | `RandomForestClassifier` |
| Training records | 40,000 |
| Test records | 10,000 |
| Total dataset | 50,000 synthetic samples |
| Features | 12 |
| Classes | Low, Moderate, High, Very High |
| Accuracy | 87.71% |
| 5-fold CV | 87.29% +/- 0.30 |
| Fallback | Weighted rule-based risk engine |

Input features:

```text
rainfall_mm, elevation, slope, drainage_density, distance_to_drain,
builtup_percentage, ndvi, ndbi, ndwi, population_density,
road_density, water_level
```

Retrain the model:

```bash
cd ml
python generate_dataset.py
python train_model.py
```

The trainer writes:

- `ml/dataset.csv`
- `ml/flood_model.joblib`
- `ml/model_metadata.json`

## Risk Methodology

The backend uses a weighted composite score that blends dynamic rainfall, drainage stress, terrain, built-up density, vegetation, water presence, forecast rainfall, sensor level, and base susceptibility.

```text
FloodRiskScore =
  0.30 * rainfall_score
+ 0.15 * drainage_score
+ 0.10 * elevation_score
+ 0.10 * builtup_score
+ 0.05 * vegetation_score
+ 0.05 * water_score
+ 0.05 * forecast_score
+ 0.05 * sensor_score
+ 0.15 * base_susceptibility
```

Risk classes:

| Score | Class |
|---|---|
| 0-25 | Low |
| 26-50 | Moderate |
| 51-75 | High |
| 76-100 | Very High |

Remote sensing indices:

| Index | Formula | Flood relevance |
|---|---|---|
| NDVI | `(NIR - Red) / (NIR + Red)` | Vegetation and natural absorption capacity |
| NDBI | `(SWIR - NIR) / (SWIR + NIR)` | Built-up impervious surface intensity |
| NDWI | `(Green - NIR) / (Green + NIR)` | Water body or waterlogging signal |

For deeper details, see [`documentation/methodology.md`](documentation/methodology.md).

## Example Prediction Request

```bash
curl -X POST http://localhost:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "rainfall_mm": 82,
    "elevation": 14,
    "slope": 2.5,
    "drainage_density": 0.32,
    "distance_to_drain": 180,
    "builtup_percentage": 76,
    "ndvi": 0.18,
    "ndbi": 0.61,
    "ndwi": 0.34,
    "population_density": 24500,
    "road_density": 0.72,
    "water_level": 84
  }'
```

## Development Scripts

Frontend:

```bash
cd frontend
npm run dev
npm run build
npm run preview
```

Backend:

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

ML:

```bash
cd ml
python generate_dataset.py
python train_model.py
```

## Open-Source Checklist

Before publishing this repository on GitHub:

- Remove committed `frontend/.env` and `backend/.env` files if they contain real credentials.
- Rotate any API keys or database passwords that were ever committed.
- Add `.env`, `venv/`, `node_modules/`, build outputs, and local database files to `.gitignore`.
- Add `.env.example` files with placeholder values.
- Add screenshots or a demo GIF to make the README instantly visual.
- Confirm the license you want to use. The badges and text assume an open-source license, but no `LICENSE` file is currently included.

## Roadmap

- Live Sentinel-2 or Google Earth Engine remote sensing integration.
- IMD forecast and rainfall data ingestion.
- Physical IoT sensor bridge for ultrasonic water-level sensors.
- SMS, WhatsApp, and email alert delivery.
- Historical event validation with real flood records.
- SWMM or HEC-RAS style hydrological coupling.
- Role-based dashboards for municipal teams, field responders, and citizens.

## Contributing

Contributions are welcome. A good first contribution could be adding screenshots, improving `.env.example` files, writing tests for the risk engine, adding more Indian cities, or connecting a real data source.

Suggested workflow:

```bash
git checkout -b feature/your-feature
# make changes
npm run build
# run backend checks or manual API verification
git commit -m "Add your feature"
```

## Disclaimer

FloodSense AI is a research and demonstration project. It uses simulated GIS, remote sensing, and IoT values unless connected to verified external data sources. Do not use it as the sole basis for emergency decisions, evacuation orders, or public safety directives.

## Author

Built as a full-stack AI, GIS, and disaster-management project for urban flood risk analysis in India.

If this project helps your research, portfolio, hackathon, or civic-tech idea, consider starring the repository and building on it.

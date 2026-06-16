# FloodSense AI — Methodology Documentation

## 1. System Overview

FloodSense AI is a hybrid flood risk assessment system combining:
- **Static GIS analysis** (elevation, drainage, built-up density, vegetation)
- **Dynamic real-time data** (rainfall, weather, sensor readings)
- **Machine learning inference** (Random Forest classifier)
- **Remote sensing indices** (NDVI, NDBI, NDWI)
- **AI explanation** (Claude / Gemini natural language analysis)

## 2. Risk Score Formula

```
FloodRiskScore =
    0.30 × rainfall_score          (dominant dynamic factor)
  + 0.20 × base_susceptibility     (composite GIS susceptibility)
  + 0.15 × drainage_risk           (network capacity deficit)
  + 0.10 × elevation_risk          (low-lying zone penalty)
  + 0.10 × builtup_risk            (impervious surface ratio)
  + 0.05 × vegetation_risk         (NDVI deficit)
  + 0.05 × forecast_rainfall_risk  (next 3h outlook)
  + 0.05 × sensor_water_level_risk (IoT sensor reading)
```

All components normalised to 0–100 before weighting.

## 3. Remote Sensing Indices

### NDVI — Normalized Difference Vegetation Index
- Formula: (NIR − Red) / (NIR + Red)
- Range: −1 to +1
- Flood relevance: Low NDVI (<0.25) indicates sparse vegetation, reducing natural water absorption and increasing surface runoff

### NDBI — Normalized Difference Built-up Index
- Formula: (SWIR − NIR) / (SWIR + NIR)
- Range: −1 to +1
- Flood relevance: High NDBI (>0.45) indicates dense impervious urban surfaces that prevent infiltration

### NDWI — Normalized Difference Water Index
- Formula: (Green − NIR) / (Green + NIR)
- Range: −1 to +1
- Flood relevance: High NDWI (>0.30) indicates surface water bodies or waterlogged areas

## 4. Machine Learning Model

### Dataset
- 50,000 synthetic records generated from physics-based Indian urban flood model
- 12 input features per record
- 4 output classes: Low (0), Moderate (1), High (2), Very High (3)
- Class-balanced generation using stratified sampling

### Feature Set
1. rainfall_mm — Precipitation intensity (mm/h)
2. elevation — Area elevation above sea level (m)
3. slope — Terrain gradient (degrees)
4. drainage_density — Drainage network density (0–1)
5. distance_to_drain — Distance to nearest water channel (m)
6. builtup_percentage — Impervious surface coverage (%)
7. ndvi — Vegetation index
8. ndbi — Built-up index
9. ndwi — Water body index
10. population_density — Persons per km²
11. road_density — Road network density (0–1)
12. water_level — IoT sensor reading (%)

### Training
- Algorithm: Random Forest Classifier (200 trees, max_depth=18)
- Optional: XGBoost Classifier (200 estimators, lr=0.1)
- Split: 80% train / 20% test
- Validation: 5-fold stratified cross-validation
- Accuracy: ~87.4% (cross-validated)

## 5. GIS Grid Generation

For each selected city:
1. Generate 5×5 grid of cells around city centre coordinates
2. Grid spread: 0.10° latitude/longitude (~11km radius)
3. Each cell assigned deterministic risk properties using seeded PRNG
4. Cells returned as GeoJSON polygon features
5. Risk score per cell calculated from weighted formula

## 6. IoT Sensor Simulation

- 14 sensors placed in circular pattern around city centre
- Sensor radius: 0.02° – 0.05° from centre
- Water level updates every 3 seconds (frontend WebSocket simulation)
- Status thresholds: Normal (<60%), Warning (60–80%), Critical (>80%)
- 24-hour rolling history maintained per sensor

## 7. Limitations

- Satellite imagery uses simulated index values (not live Sentinel-2)
- IoT sensors are fully simulated (no physical hardware)
- ML trained on synthetic data only
- Weather API free tier limits update frequency
- No physical hydrological coupling (HEC-RAS / SWMM)

## 8. Future Enhancements

- Google Earth Engine API for live satellite imagery
- LSTM temporal model for sequence-based prediction
- Hardware IoT deployment (Raspberry Pi + HC-SR04 sensors)
- IMD API integration for official forecasts
- Twilio SMS/WhatsApp alert delivery
- HEC-RAS flood depth modelling

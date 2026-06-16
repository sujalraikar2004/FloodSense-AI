"""
FloodSense AI — Synthetic Dataset Generator
Generates a realistic Indian urban flood dataset for ML training
"""
import numpy as np
import pandas as pd
from pathlib import Path

np.random.seed(42)
N = 50_000

def generate_dataset(n: int = N) -> pd.DataFrame:
    """Generate synthetic but realistic Indian urban flood dataset"""

    # Base features
    rainfall_mm        = np.random.exponential(scale=35, size=n).clip(0, 250)
    elevation          = np.random.gamma(shape=2, scale=25, size=n).clip(1, 300)
    slope              = np.random.gamma(shape=1.5, scale=3, size=n).clip(0, 45)
    drainage_density   = np.random.beta(a=2, b=3, size=n).clip(0.05, 0.99)
    distance_to_drain  = np.random.exponential(scale=400, size=n).clip(10, 2000)
    builtup_percentage = np.random.beta(a=3, b=2, size=n) * 100
    ndvi               = np.random.beta(a=2, b=3, size=n) * 0.8 - 0.1
    ndbi               = np.random.beta(a=3, b=2, size=n) * 0.8 - 0.1
    ndwi               = np.random.beta(a=2, b=4, size=n) * 0.6 - 0.1
    population_density = np.random.lognormal(mean=8.5, sigma=1.2, size=n).clip(100, 80000)
    road_density       = np.random.beta(a=2, b=2, size=n)
    water_level        = np.random.beta(a=2, b=3, size=n) * 100

    # Composite risk score (physics-based)
    risk_raw = (
        0.28 * (rainfall_mm / 120).clip(0, 1) * 100 +
        0.15 * np.maximum(0, 1 - elevation / 80) * 100 +
        0.14 * builtup_percentage +
        0.12 * (1 - drainage_density) * 100 +
        0.10 * (water_level) +
        0.08 * np.maximum(0, 1 - ndvi) * 100 +
        0.07 * np.maximum(0, ndwi) * 100 +
        0.06 * np.maximum(0, 1 - distance_to_drain / 1000) * 100
    )

    # Add realistic noise
    noise       = np.random.normal(0, 4, n)
    risk_score  = (risk_raw + noise).clip(0, 100)

    # Classification
    def classify(s):
        if s <= 25: return 0  # low
        if s <= 50: return 1  # moderate
        if s <= 75: return 2  # high
        return 3              # very_high

    flood_risk_class = np.vectorize(classify)(risk_score)
    historical_flood  = (risk_score > 65).astype(int) + np.random.binomial(1, 0.1, n)

    df = pd.DataFrame({
        "rainfall_mm":          rainfall_mm.round(2),
        "elevation":            elevation.round(2),
        "slope":                slope.round(2),
        "drainage_density":     drainage_density.round(4),
        "distance_to_drain":    distance_to_drain.round(1),
        "builtup_percentage":   builtup_percentage.round(2),
        "ndvi":                 ndvi.round(4),
        "ndbi":                 ndbi.round(4),
        "ndwi":                 ndwi.round(4),
        "population_density":   population_density.round(0),
        "road_density":         road_density.round(4),
        "water_level":          water_level.round(2),
        "historical_flood":     historical_flood.clip(0, 1),
        "risk_score":           risk_score.round(2),
        "flood_risk_class":     flood_risk_class,
    })

    return df


if __name__ == "__main__":
    out_dir = Path(__file__).parent
    print("🌊 FloodSense AI — Dataset Generator")
    print(f"   Generating {N:,} samples...")
    df = generate_dataset(N)
    out_path = out_dir / "dataset.csv"
    df.to_csv(out_path, index=False)
    print(f"✅ Dataset saved: {out_path}  ({len(df):,} rows × {len(df.columns)} cols)")
    print("\nClass distribution:")
    labels = {0:"Low",1:"Moderate",2:"High",3:"Very High"}
    for cls, label in labels.items():
        cnt = (df["flood_risk_class"] == cls).sum()
        print(f"   {label:10s}: {cnt:6,}  ({cnt/len(df)*100:.1f}%)")
    print("\nSample row:")
    print(df.head(2).to_string())

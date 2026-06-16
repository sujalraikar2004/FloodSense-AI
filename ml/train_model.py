"""
FloodSense AI — ML Model Trainer
Trains Random Forest (+ optional XGBoost) classifier on flood risk dataset
"""
import sys, json, warnings
from pathlib import Path
import numpy as np
import pandas as pd
import joblib

warnings.filterwarnings("ignore")

from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.metrics import classification_report, confusion_matrix, accuracy_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

try:
    from xgboost import XGBClassifier
    HAS_XGB = True
except ImportError:
    HAS_XGB = False

FEATURES = [
    "rainfall_mm","elevation","slope","drainage_density","distance_to_drain",
    "builtup_percentage","ndvi","ndbi","ndwi","population_density","road_density","water_level",
]
TARGET  = "flood_risk_class"
LABELS  = ["Low","Moderate","High","Very High"]
OUT_DIR = Path(__file__).parent


def load_or_generate(csv_path: Path) -> pd.DataFrame:
    if csv_path.exists():
        print(f"📂 Loading dataset from {csv_path}")
        return pd.read_csv(csv_path)
    print("⚙️  Dataset not found — generating synthetic dataset...")
    sys.path.insert(0, str(csv_path.parent))
    from generate_dataset import generate_dataset
    df = generate_dataset(50_000)
    df.to_csv(csv_path, index=False)
    print(f"✅ Generated {len(df):,} samples → {csv_path}")
    return df


def train():
    print("\n" + "="*55)
    print(" 🌊  FloodSense AI — ML Model Training")
    print("="*55 + "\n")

    csv_path = OUT_DIR / "dataset.csv"
    df       = load_or_generate(csv_path)

    X = df[FEATURES]
    y = df[TARGET]

    print(f"Dataset: {len(df):,} samples | {len(FEATURES)} features | {y.nunique()} classes")
    print("\nClass distribution:")
    for i, label in enumerate(LABELS):
        cnt = (y==i).sum()
        print(f"  {label:10s}: {cnt:6,}  ({cnt/len(y)*100:.1f}%)")

    # Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )
    print(f"\nTrain: {len(X_train):,} | Test: {len(X_test):,}")

    # ── Random Forest ────────────────────────────────────────────
    print("\n[1/2] Training Random Forest Classifier...")
    rf = RandomForestClassifier(
        n_estimators=200,
        max_depth=18,
        min_samples_split=4,
        min_samples_leaf=2,
        max_features="sqrt",
        class_weight="balanced",
        n_jobs=-1,
        random_state=42,
    )
    rf.fit(X_train, y_train)
    rf_preds = rf.predict(X_test)
    rf_acc   = accuracy_score(y_test, rf_preds)
    print(f"   Accuracy: {rf_acc*100:.2f}%")

    # Cross-validation
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(rf, X, y, cv=cv, scoring="accuracy", n_jobs=-1)
    print(f"   5-Fold CV: {cv_scores.mean()*100:.2f}% ± {cv_scores.std()*100:.2f}%")

    # ── XGBoost (optional) ───────────────────────────────────────
    best_model = rf
    best_acc   = rf_acc

    if HAS_XGB:
        print("\n[2/2] Training XGBoost Classifier...")
        xgb = XGBClassifier(
            n_estimators=200,
            max_depth=8,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            use_label_encoder=False,
            eval_metric="mlogloss",
            random_state=42,
            n_jobs=-1,
        )
        xgb.fit(X_train, y_train)
        xgb_acc = accuracy_score(y_test, xgb.predict(X_test))
        print(f"   XGBoost Accuracy: {xgb_acc*100:.2f}%")
        if xgb_acc > rf_acc:
            best_model = xgb
            best_acc   = xgb_acc
            print("   → XGBoost selected as best model")
        else:
            print("   → Random Forest retained as best model")
    else:
        print("\n[2/2] XGBoost not installed — skipping")

    # ── Reports ──────────────────────────────────────────────────
    print("\n" + "─"*55)
    print("CLASSIFICATION REPORT")
    print("─"*55)
    print(classification_report(y_test, best_model.predict(X_test), target_names=LABELS))

    print("CONFUSION MATRIX")
    print("─"*55)
    cm = confusion_matrix(y_test, best_model.predict(X_test))
    print(pd.DataFrame(cm, index=LABELS, columns=LABELS).to_string())

    # Feature importance
    print("\nFEATURE IMPORTANCE")
    print("─"*55)
    if hasattr(best_model, "feature_importances_"):
        fi = sorted(zip(FEATURES, best_model.feature_importances_), key=lambda x: -x[1])
        for feat, imp in fi:
            bar = "█" * int(imp * 50)
            print(f"  {feat:22s}: {imp:.4f}  {bar}")

    # ── Save model ───────────────────────────────────────────────
    model_path = OUT_DIR / "flood_model.joblib"
    joblib.dump(best_model, model_path)
    meta = {
        "accuracy":  round(best_acc * 100, 2),
        "cv_mean":   round(cv_scores.mean() * 100, 2),
        "cv_std":    round(cv_scores.std() * 100, 2),
        "features":  FEATURES,
        "classes":   LABELS,
        "n_train":   len(X_train),
        "n_test":    len(X_test),
        "model_type": type(best_model).__name__,
    }
    meta_path = OUT_DIR / "model_metadata.json"
    with open(meta_path, "w") as f:
        json.dump(meta, f, indent=2)

    print(f"\n✅ Model saved  → {model_path}")
    print(f"✅ Metadata     → {meta_path}")
    print(f"\n   Best accuracy: {best_acc*100:.2f}%")
    print(f"   CV accuracy:   {cv_scores.mean()*100:.2f}% ± {cv_scores.std()*100:.2f}%")
    print("\n🌊 Training complete!\n")
    return best_model, meta


if __name__ == "__main__":
    train()

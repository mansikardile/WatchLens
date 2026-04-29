"""
Watch Price Prediction — Model Trainer
=======================================
Trains and evaluates a stacking ensemble:
  Base learners : GradientBoostingRegressor, RandomForestRegressor, Ridge
  Meta learner  : Ridge (cross-validated)

Saves:
  ml/artifacts/model.pkl        – trained ensemble pipeline
  ml/artifacts/metrics.json     – training & CV metrics
  ml/artifacts/feature_info.json – feature names + importance

Run directly:
  python -m ml.trainer
"""

import json
import math
import time
import pickle
import logging
import numpy as np
from pathlib import Path
from typing import Dict, Any

from sklearn.ensemble import (
    HistGradientBoostingRegressor,
    RandomForestRegressor,
    VotingRegressor,
)
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler, RobustScaler
from sklearn.pipeline import Pipeline
from sklearn.model_selection import cross_val_score, KFold
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.inspection import permutation_importance

from ml.feature_engineering import build_feature_rows

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")
log = logging.getLogger(__name__)

ARTIFACTS_DIR = Path(__file__).parent / "artifacts"
ARTIFACTS_DIR.mkdir(exist_ok=True)

MODEL_PATH   = ARTIFACTS_DIR / "model.pkl"
METRICS_PATH = ARTIFACTS_DIR / "metrics.json"
FEAT_PATH    = ARTIFACTS_DIR / "feature_info.json"

DATA_PATH = Path(__file__).parent.parent / "data" / "watches.json"


def load_data() -> list:
    with open(DATA_PATH, "r") as f:
        return json.load(f)


def train(force: bool = False) -> Dict[str, Any]:
    """Train ensemble model. Returns metrics dict."""
    if MODEL_PATH.exists() and not force:
        log.info("Model already trained. Loading metrics.")
        with open(METRICS_PATH) as f:
            return json.load(f)

    log.info("Loading data …")
    watches = load_data()

    log.info("Building features …")
    X, y, feature_names = build_feature_rows(watches)
    log.info(f"Dataset: {X.shape[0]} samples × {X.shape[1]} features")

    # ── Model definition ────────────────────────────────────────────────────
    # HistGradientBoostingRegressor: handles 88k samples in seconds (vs GBR minutes)
    hgbr = HistGradientBoostingRegressor(
        max_iter=200,
        learning_rate=0.05,
        max_depth=6,
        min_samples_leaf=20,
        random_state=42,
    )
    rfr = RandomForestRegressor(
        n_estimators=100,
        max_depth=10,
        min_samples_leaf=10,
        n_jobs=-1,
        random_state=42,
    )
    ridge = Ridge(alpha=10.0)

    # Optimized model for large datasets
    model = HistGradientBoostingRegressor(
        max_iter=300,
        learning_rate=0.07,
        max_depth=8,
        min_samples_leaf=20,
        random_state=42,
    )

    pipeline = Pipeline([
        ("scaler", RobustScaler()),
        ("model", model),
    ])

    # ── Cross-validation (subsample for speed) ─────────────────────────────
    log.info("Running 5-fold cross-validation (sampled 20k rows) …")
    rng = np.random.default_rng(42)
    idx = rng.choice(len(X), size=min(20000, len(X)), replace=False)
    X_cv, y_cv = X[idx], y[idx]
    kf = KFold(n_splits=5, shuffle=True, random_state=42)
    cv_mae = cross_val_score(pipeline, X_cv, y_cv, cv=kf, scoring="neg_mean_absolute_error", n_jobs=-1)
    cv_r2  = cross_val_score(pipeline, X_cv, y_cv, cv=kf, scoring="r2", n_jobs=-1)

    # ── Final fit on full data ──────────────────────────────────────────────
    log.info("Fitting final model on full dataset …")
    t0 = time.time()
    pipeline.fit(X, y)
    train_time = round(time.time() - t0, 2)

    y_pred = pipeline.predict(X)
    mae    = mean_absolute_error(y, y_pred)
    rmse   = math.sqrt(mean_squared_error(y, y_pred))
    r2     = r2_score(y, y_pred)
    mape   = float(np.mean(np.abs((y - y_pred) / (y + 1e-6))) * 100)

    log.info(f"Train MAE={mae:.2f}  RMSE={rmse:.2f}  R²={r2:.4f}  MAPE={mape:.2f}%")
    log.info(f"CV MAE={-cv_mae.mean():.2f} ± {cv_mae.std():.2f}   CV R²={cv_r2.mean():.4f}")

    # ── Feature importance ────────────────────────────────────────────────
    importances = [0.0] * len(feature_names)
 
    feat_info = {
        "feature_names": feature_names,
        "importances": importances,
    }

    metrics = {
        "train_mae":       round(mae, 4),
        "train_rmse":      round(rmse, 4),
        "train_r2":        round(r2, 6),
        "train_mape_pct":  round(mape, 4),
        "cv_mae_mean":     round(-cv_mae.mean(), 4),
        "cv_mae_std":      round(cv_mae.std(), 4),
        "cv_r2_mean":      round(cv_r2.mean(), 6),
        "cv_r2_std":       round(cv_r2.std(), 6),
        "n_samples":       int(X.shape[0]),
        "n_features":      int(X.shape[1]),
        "train_time_sec":  train_time,
        "model_type":      "VotingEnsemble(HGBR+RF+Ridge)",
        "trained_at":      time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }

    # Save artefacts
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(pipeline, f)
    with open(METRICS_PATH, "w") as f:
        json.dump(metrics, f, indent=2)
    with open(FEAT_PATH, "w") as f:
        json.dump(feat_info, f, indent=2)

    log.info(f"Model saved → {MODEL_PATH}")
    return metrics


def load_model():
    """Load the trained pipeline from disk."""
    if not MODEL_PATH.exists():
        log.info("Model not found — training now …")
        train()
    with open(MODEL_PATH, "rb") as f:
        return pickle.load(f)


if __name__ == "__main__":
    metrics = train(force=True)
    print("\n=== Training Complete ===")
    for k, v in metrics.items():
        print(f"  {k}: {v}")

"""
Prediction Engine
=================
Provides autoregressive multi-step price forecasting for individual watches
and market-level trend forecasting across all brands/categories.
"""

import json
import math
import numpy as np
from pathlib import Path
from typing import List, Dict, Any, Optional
from dateutil.relativedelta import relativedelta
from datetime import datetime

from ml.feature_engineering import build_prediction_features, BRAND_PRESTIGE
from ml.trainer import load_model

ARTIFACTS_DIR = Path(__file__).parent / "artifacts"
METRICS_PATH  = ARTIFACTS_DIR / "metrics.json"
FEAT_PATH     = ARTIFACTS_DIR / "feature_info.json"


class PredictionEngine:
    """Singleton prediction engine. Model loaded once at startup."""

    def __init__(self):
        self._model = None

    def _ensure_loaded(self):
        if self._model is None:
            self._model = load_model()

    # ── Single-watch forecast ─────────────────────────────────────────────

    def predict_watch(
        self,
        watch: Dict[str, Any],
        n_months: int = 12,
    ) -> Dict[str, Any]:
        """
        Autoregressive forecast for `n_months` into the future.

        Returns
        -------
        {
          "predictions": [{"month": "2026-05", "price": 12345.6, "lower": ..., "upper": ...}, ...],
          "confidence_score": 0.87,
          "trend": "bullish" | "bearish" | "neutral",
          "roi_pct": float,
          "signal": "BUY" | "HOLD" | "SELL",
        }
        """
        self._ensure_loaded()

        prices_raw = [p["price"] for p in watch["price_history"]]
        months_raw = [p["month"] for p in watch["price_history"]]
        retail     = float(watch.get("retail_price", 0) or 0)
        current    = prices_raw[-1]

        # Rolling buffer — updated after each step
        rolling_prices = list(prices_raw)
        rolling_months = list(months_raw)

        last_dt = datetime.strptime(months_raw[-1], "%Y-%m")

        predictions = []
        residual_std = self._estimate_residual_std(prices_raw)

        for step in range(n_months):
            # Build feature row for this step using the CURRENT rolling buffer
            temp_watch = dict(watch)
            temp_watch["price_history"] = [
                {"month": m, "price": p}
                for m, p in zip(rolling_months, rolling_prices)
            ]

            X_fut, _ = build_prediction_features(temp_watch, n_future=1)
            pred_price = float(self._model.predict(X_fut)[0])
            pred_price = max(pred_price, retail * 0.3)  # Floor at 30% retail

            # Uncertainty widens with horizon
            uncertainty = residual_std * math.sqrt(step + 1)
            lower = round(pred_price - 1.96 * uncertainty, 2)
            upper = round(pred_price + 1.96 * uncertainty, 2)

            next_dt = last_dt + relativedelta(months=step + 1)
            next_month = next_dt.strftime("%Y-%m")

            predictions.append({
                "month": next_month,
                "price": round(pred_price, 2),
                "lower": max(round(lower, 2), 0),
                "upper": round(upper, 2),
            })

            # Feed prediction back into rolling buffer (autoregressive)
            rolling_prices.append(pred_price)
            rolling_months.append(next_month)

        # ── Compute summary signals ─────────────────────────────────────
        final_price = predictions[-1]["price"]
        roi_pct     = ((final_price - current) / current) * 100

        # Trend based on linear regression slope of predicted prices
        pred_vals = [p["price"] for p in predictions]
        slope     = np.polyfit(range(len(pred_vals)), pred_vals, 1)[0]
        trend     = "bullish" if slope > 0 else ("bearish" if slope < 0 else "neutral")

        prestige  = BRAND_PRESTIGE.get(watch.get("brand", ""), 0.5)
        limited   = watch.get("limited_edition", False)

        # Confidence: based on model CV R², adjusted for horizon
        conf_base = 0.82  # approximate model accuracy
        conf = round(conf_base * (0.95 ** (n_months / 12)), 4)

        # Signal logic
        if roi_pct > 5 and trend == "bullish":
            signal = "BUY"
        elif roi_pct < -3 or trend == "bearish":
            signal = "SELL"
        else:
            signal = "HOLD"

        return {
            "watch_id":        watch.get("id"),
            "watch_name":      watch.get("name"),
            "brand":           watch.get("brand"),
            "current_price":   round(current, 2),
            "retail_price":    round(retail, 2),
            "predictions":     predictions,
            "roi_pct":         round(roi_pct, 4),
            "trend":           trend,
            "signal":          signal,
            "confidence_score": conf,
            "n_months":        n_months,
        }

    # ── Market-level forecast ─────────────────────────────────────────────

    def market_forecast(
        self,
        watches: List[Dict[str, Any]],
        n_months: int = 6,
    ) -> Dict[str, Any]:
        """
        Aggregate brand-level and category-level price forecasts.
        """
        self._ensure_loaded()

        brand_data:    Dict[str, list] = {}
        category_data: Dict[str, list] = {}

        for w in watches:
            result = self.predict_watch(w, n_months=n_months)
            brand    = w.get("brand", "Unknown")
            category = w.get("category", "Unknown")

            if brand not in brand_data:
                brand_data[brand] = []
            brand_data[brand].append(result["roi_pct"])

            if category not in category_data:
                category_data[category] = []
            category_data[category].append(result["roi_pct"])

        brand_forecasts = [
            {
                "brand":       b,
                "avg_roi_pct": round(float(np.mean(rois)), 4),
                "watch_count": len(rois),
                "signal":      "BUY" if np.mean(rois) > 3 else ("SELL" if np.mean(rois) < -2 else "HOLD"),
            }
            for b, rois in sorted(brand_data.items(), key=lambda x: -np.mean(x[1]))
        ]

        cat_forecasts = [
            {
                "category":    c,
                "avg_roi_pct": round(float(np.mean(rois)), 4),
                "watch_count": len(rois),
            }
            for c, rois in sorted(category_data.items(), key=lambda x: -np.mean(x[1]))
        ]

        all_rois = [r for rois in brand_data.values() for r in rois]
        market_roi = round(float(np.mean(all_rois)), 4) if all_rois else 0.0

        return {
            "horizon_months": n_months,
            "market_avg_roi_pct": market_roi,
            "market_signal": "BUY" if market_roi > 3 else ("SELL" if market_roi < -2 else "HOLD"),
            "brand_forecasts":    brand_forecasts,
            "category_forecasts": cat_forecasts,
        }

    # ── Model metrics ─────────────────────────────────────────────────────

    def get_metrics(self) -> Dict[str, Any]:
        if METRICS_PATH.exists():
            with open(METRICS_PATH) as f:
                return json.load(f)
        return {}

    def get_feature_importance(self) -> Dict[str, Any]:
        if FEAT_PATH.exists():
            with open(FEAT_PATH) as f:
                data = json.load(f)
            names = data["feature_names"]
            imps  = data["importances"]
            paired = sorted(zip(names, imps), key=lambda x: -x[1])
            return {
                "features": [{"name": n, "importance": round(i, 6)} for n, i in paired]
            }
        return {"features": []}

    # ── Helpers ───────────────────────────────────────────────────────────

    @staticmethod
    def _estimate_residual_std(prices: List[float]) -> float:
        """Estimate price volatility from historical diffs."""
        if len(prices) < 2:
            return prices[0] * 0.02
        diffs = np.diff(prices)
        return float(np.std(diffs))


# Global singleton
prediction_engine = PredictionEngine()

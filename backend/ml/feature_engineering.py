"""
Feature Engineering for Watch Price Prediction
================================================
Transforms raw watch + price_history data into ML-ready feature vectors.

Features produced per watch per month:
  Time features     : month_num, month_sin, month_cos, year, age_years
  Price features    : price, log_price, price_lag_1..3, rolling_mean_3, rolling_mean_6,
                      rolling_std_3, rolling_std_6, momentum_1m, momentum_3m, momentum_6m
  Market features   : premium_pct (vs retail), limited_edition_flag
  Categorical       : brand_encoded, category_encoded, material_encoded
"""

import json
import math
import numpy as np
from pathlib import Path
from typing import List, Dict, Tuple, Any


# ── Ordinal encoders ─────────────────────────────────────────────────────────
BRAND_MAP: Dict[str, int] = {
    "Rolex": 0, "Patek Philippe": 1, "Audemars Piguet": 2, "Richard Mille": 3,
    "Vacheron Constantin": 4, "A. Lange & Söhne": 5, "FP Journe": 6, "Jacob & Co": 7,
    "H. Moser & Cie": 8, "Zenith": 9, "Breguet": 10, "Grand Seiko": 11, "Tudor": 12,
    "Girard-Perregaux": 13, "Bulgari": 14, "Ulysse Nardin": 15, "Omega": 16,
    "Breitling": 17, "IWC": 18, "Jaeger-LeCoultre": 19, "Panerai": 20,
    "TAG Heuer": 21, "Hublot": 22, "Cartier": 23,
}

CATEGORY_MAP: Dict[str, int] = {
    "Sport": 0, "Diver": 1, "Pilot": 2, "Chronograph": 3, "GMT": 4, "Dress": 5,
    "Tourbillon": 6, "Grand Complication": 7, "Minute Repeater": 8, "Skeleton": 9
}

MATERIAL_MAP: Dict[str, int] = {
    "Stainless Steel": 0, "Titanium": 1, "Ceramic": 2, "Rose Gold": 3,
    "Yellow Gold": 4, "Platinum": 5, "Carbon Fiber": 6, "Sapphire Case": 7, "Bronze": 8
}

# Luxury tier score per brand (0‥1, higher = more prestigious / price-sticky)
BRAND_PRESTIGE: Dict[str, float] = {
    "Jacob & Co": 1.0,
    "Richard Mille": 1.0,
    "Patek Philippe": 0.98,
    "FP Journe": 0.96,
    "Audemars Piguet": 0.94,
    "Vacheron Constantin": 0.92,
    "A. Lange & Söhne": 0.90,
    "Breguet": 0.88,
    "H. Moser & Cie": 0.86,
    "Rolex": 0.85,
    "Jaeger-LeCoultre": 0.80,
    "Girard-Perregaux": 0.78,
    "Ulysse Nardin": 0.75,
    "Grand Seiko": 0.72,
    "IWC": 0.70,
    "Zenith": 0.68,
    "Omega": 0.65,
    "Panerai": 0.62,
    "Hublot": 0.60,
    "Cartier": 0.58,
    "Bulgari": 0.55,
    "Breitling": 0.52,
    "Tudor": 0.50,
    "TAG Heuer": 0.45,
}


def _month_to_num(month_str: str) -> int:
    """'2022-03' → 2022*12 + 3  (monotonically increasing integer)"""
    y, m = month_str.split("-")
    return int(y) * 12 + int(m)


def build_feature_rows(
    watches_data: List[Dict[str, Any]],
    horizon: int = 0,
) -> Tuple[np.ndarray, np.ndarray, List[str]]:
    """
    Build (X, y) matrices from raw watch list.

    Parameters
    ----------
    watches_data : raw list from watches.json
    horizon      : 0 = predict next-month price (t+1 target)
                   For training, use 0; the target is the NEXT month's price.

    Returns
    -------
    X       : float32 array  (n_samples, n_features)
    y       : float32 array  (n_samples,)   – target prices
    feature_names : list[str]
    """
    rows_X, rows_y = [], []

    for w in watches_data:
        prices = [p["price"] for p in w["price_history"]]
        months = [p["month"] for p in w["price_history"]]
        if len(prices) < 7:
            continue  # need at least 6 lag months + 1 target

        brand      = w.get("brand", "")
        category   = w.get("category", "")
        material   = w.get("material", "")
        retail     = float(w.get("retail_price", 0) or 0)
        launch_yr  = int(w.get("launch_year", 2020))
        limited    = 1.0 if w.get("limited_edition", False) else 0.0
        prestige   = BRAND_PRESTIGE.get(brand, 0.5)

        brand_enc    = BRAND_MAP.get(brand, len(BRAND_MAP))
        cat_enc      = CATEGORY_MAP.get(category, len(CATEGORY_MAP))
        mat_enc      = MATERIAL_MAP.get(material, len(MATERIAL_MAP))

        # We need at least 6 history points to make features; target is next index
        for i in range(6, len(prices) - 1):
            target = prices[i + 1]
            cur    = prices[i]
            month_num = _month_to_num(months[i])
            year      = month_num // 12
            month_of_year = month_num % 12  # 1‥12

            # Cyclical encoding of month
            m_sin = math.sin(2 * math.pi * month_of_year / 12)
            m_cos = math.cos(2 * math.pi * month_of_year / 12)

            # Lag features
            lag1 = prices[i - 1]
            lag2 = prices[i - 2]
            lag3 = prices[i - 3]

            # Rolling statistics
            window3 = prices[i - 2 : i + 1]   # 3 values
            window6 = prices[i - 5 : i + 1]   # 6 values
            roll_mean3 = float(np.mean(window3))
            roll_mean6 = float(np.mean(window6))
            roll_std3  = float(np.std(window3) + 1e-6)
            roll_std6  = float(np.std(window6) + 1e-6)

            # Momentum
            mom1 = (cur - lag1) / (lag1 + 1e-6)
            mom3 = (cur - lag3) / (lag3 + 1e-6)
            mom6 = (cur - prices[i - 6 + 1]) / (prices[i - 6 + 1] + 1e-6)

            # Premium vs retail
            premium_pct = (cur - retail) / (retail + 1e-6) if retail else 0.0

            # Age of watch at this price point
            age_years = year - launch_yr

            row = [
                # time
                month_num, year, m_sin, m_cos, age_years,
                # price features
                cur, math.log(cur + 1), lag1, lag2, lag3,
                roll_mean3, roll_mean6, roll_std3, roll_std6,
                mom1, mom3, mom6,
                # market
                premium_pct, limited, prestige,
                # categorical
                brand_enc, cat_enc, mat_enc,
                # retail (anchor)
                math.log(retail + 1),
            ]
            rows_X.append(row)
            rows_y.append(target)

    feature_names = [
        "month_num", "year", "month_sin", "month_cos", "age_years",
        "price", "log_price", "lag1", "lag2", "lag3",
        "roll_mean3", "roll_mean6", "roll_std3", "roll_std6",
        "mom1", "mom3", "mom6",
        "premium_pct", "limited_edition", "brand_prestige",
        "brand_enc", "category_enc", "material_enc",
        "log_retail_price",
    ]

    X = np.array(rows_X, dtype=np.float32)
    y = np.array(rows_y, dtype=np.float32)
    return X, y, feature_names


def build_prediction_features(
    watch: Dict[str, Any],
    n_future: int = 6,
) -> Tuple[np.ndarray, List[str]]:
    """
    Build feature rows for future months of a SINGLE watch.
    Uses the last known prices as rolling context.

    Returns X_future (n_future, n_features) and feature_names.
    """
    prices_raw   = [p["price"] for p in watch["price_history"]]
    months_raw   = [p["month"] for p in watch["price_history"]]
    retail       = float(watch.get("retail_price", 0) or 0)
    launch_yr    = int(watch.get("launch_year", 2020))
    brand        = watch.get("brand", "")
    category     = watch.get("category", "")
    material     = watch.get("material", "")
    limited      = 1.0 if watch.get("limited_edition", False) else 0.0
    prestige     = BRAND_PRESTIGE.get(brand, 0.5)
    brand_enc    = BRAND_MAP.get(brand, len(BRAND_MAP))
    cat_enc      = CATEGORY_MAP.get(category, len(CATEGORY_MAP))
    mat_enc      = MATERIAL_MAP.get(material, len(MATERIAL_MAP))

    # Keep a rolling buffer of prices we'll extend with predictions
    rolling = list(prices_raw)
    last_month_num = _month_to_num(months_raw[-1])

    rows_X = []
    for step in range(n_future):
        month_num = last_month_num + step + 1
        year = month_num // 12
        month_of_year = month_num % 12
        m_sin = math.sin(2 * math.pi * month_of_year / 12)
        m_cos = math.cos(2 * math.pi * month_of_year / 12)

        cur  = rolling[-1]
        lag1 = rolling[-2] if len(rolling) >= 2 else cur
        lag2 = rolling[-3] if len(rolling) >= 3 else cur
        lag3 = rolling[-4] if len(rolling) >= 4 else cur

        window3 = rolling[-3:] if len(rolling) >= 3 else rolling
        window6 = rolling[-6:] if len(rolling) >= 6 else rolling
        roll_mean3 = float(np.mean(window3))
        roll_mean6 = float(np.mean(window6))
        roll_std3  = float(np.std(window3) + 1e-6)
        roll_std6  = float(np.std(window6) + 1e-6)

        mom1 = (cur - lag1) / (lag1 + 1e-6)
        mom3 = (cur - lag3) / (lag3 + 1e-6)
        mom6 = (cur - rolling[-7]) / (rolling[-7] + 1e-6) if len(rolling) >= 7 else mom3

        premium_pct = (cur - retail) / (retail + 1e-6) if retail else 0.0
        age_years   = year - launch_yr

        row = [
            month_num, year, m_sin, m_cos, age_years,
            cur, math.log(cur + 1), lag1, lag2, lag3,
            roll_mean3, roll_mean6, roll_std3, roll_std6,
            mom1, mom3, mom6,
            premium_pct, limited, prestige,
            brand_enc, cat_enc, mat_enc,
            math.log(retail + 1),
        ]
        rows_X.append(row)
        # placeholder: we'll fill predicted prices during inference loop
        rolling.append(cur)  # will be replaced by model output in the router

    feature_names = [
        "month_num", "year", "month_sin", "month_cos", "age_years",
        "price", "log_price", "lag1", "lag2", "lag3",
        "roll_mean3", "roll_mean6", "roll_std3", "roll_std6",
        "mom1", "mom3", "mom6",
        "premium_pct", "limited_edition", "brand_prestige",
        "brand_enc", "category_enc", "material_enc",
        "log_retail_price",
    ]
    return np.array(rows_X, dtype=np.float32), feature_names

"""
/api/predict/*  —  ML Price Prediction Router
"""

from fastapi import APIRouter, HTTPException, Query
from engine.data_loader import data_loader
from ml.predictor import prediction_engine
from ml.trainer import train
import logging

log = logging.getLogger(__name__)
router = APIRouter()


@router.get("/predict/{watch_id}")
def predict_watch_price(
    watch_id: str,
    months: int = Query(default=12, ge=1, le=24, description="Forecast horizon in months"),
):
    """
    Predict future prices for a single watch.

    Returns a month-by-month forecast with 95% confidence bands,
    ROI estimate, trend direction, and a BUY/HOLD/SELL signal.
    """
    watch_obj = data_loader.watches.get(watch_id)
    if not watch_obj:
        raise HTTPException(status_code=404, detail=f"Watch '{watch_id}' not found")

    # Convert Pydantic model → raw dict for the ML engine
    watch_dict = {
        "id":              watch_obj.id,
        "name":            watch_obj.name,
        "brand":           watch_obj.brand,
        "reference":       watch_obj.reference,
        "category":        watch_obj.category,
        "material":        watch_obj.material,
        "retail_price":    watch_obj.retail_price,
        "launch_year":     watch_obj.launch_year,
        "limited_edition": watch_obj.limited_edition,
        "price_history": [
            {"month": p.month, "price": p.price}
            for p in watch_obj.price_history
        ],
    }

    try:
        result = prediction_engine.predict_watch(watch_dict, n_months=months)
        return result
    except Exception as e:
        log.error(f"Prediction error for {watch_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/predict/market/forecast")
def market_forecast(
    months: int = Query(default=6, ge=1, le=12),
    limit: int = Query(default=50, ge=1, le=500, description="Max watches to include"),
):
    """
    Aggregate market-level forecast: best/worst brands & categories.
    """
    watches_raw = []
    for watch_obj in list(data_loader.watches.values())[:limit]:
        watches_raw.append({
            "id":              watch_obj.id,
            "name":            watch_obj.name,
            "brand":           watch_obj.brand,
            "category":        watch_obj.category,
            "material":        watch_obj.material,
            "retail_price":    watch_obj.retail_price,
            "launch_year":     watch_obj.launch_year,
            "limited_edition": watch_obj.limited_edition,
            "price_history": [
                {"month": p.month, "price": p.price}
                for p in watch_obj.price_history
            ],
        })

    try:
        result = prediction_engine.market_forecast(watches_raw, n_months=months)
        return result
    except Exception as e:
        log.error(f"Market forecast error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/predict/model/metrics")
def model_metrics():
    """Return training & cross-validation performance metrics."""
    metrics = prediction_engine.get_metrics()
    if not metrics:
        raise HTTPException(status_code=503, detail="Model not yet trained")
    return metrics


@router.get("/predict/model/features")
def feature_importance():
    """Return sorted feature importances from the GBR sub-model."""
    return prediction_engine.get_feature_importance()


@router.post("/predict/model/retrain")
def retrain_model():
    """
    Force-retrain the ML model from scratch.
    This may take 30-60 seconds.
    """
    try:
        metrics = train(force=True)
        # Reset cached model so next prediction reloads from disk
        prediction_engine._model = None
        return {"status": "ok", "metrics": metrics}
    except Exception as e:
        log.error(f"Retrain error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/predict/market/recommend")
def recommend_investment(budget: float = Query(..., gt=0)):
    """
    Finds the best watches for long-term investment under a specific budget.
    """
    # 1. Filter watches under budget
    candidates = []
    for w in data_loader.watches.values():
        if not w.price_history: continue
        current_price = w.price_history[-1].price
        if current_price <= budget:
            # We want watches that are somewhat "significant" relative to the budget
            # but still prioritize ROI. 
            # Heuristic: Score = (Premium over retail) * (Price proximity to budget ^ 0.5)
            # This prevents a $100 watch from always winning a $30,000 search.
            proximity_weight = (current_price / budget) ** 0.5
            premium = ((current_price - w.retail_price) / w.retail_price) if w.retail_price else 0
            score = (1 + premium) * proximity_weight
            candidates.append((w, current_price, score))
    
    if not candidates:
        raise HTTPException(status_code=404, detail="No watches found under this budget.")
        
    # 2. Sort by our heuristic and take top 15 for detailed ML analysis
    candidates.sort(key=lambda x: x[2], reverse=True)
    top_candidates = candidates[:15]
    
    results = []
    
    for w_obj, cur_price, _ in top_candidates:
        watch_dict = {
            "id": w_obj.id, "name": w_obj.name, "brand": w_obj.brand,
            "reference": w_obj.reference, "category": w_obj.category,
            "material": w_obj.material, "retail_price": w_obj.retail_price,
            "launch_year": w_obj.launch_year, "limited_edition": w_obj.limited_edition,
            "price_history": [{"month": p.month, "price": p.price} for p in w_obj.price_history]
        }
        try:
            # Run quick 6-month check
            quick_pred = prediction_engine.predict_watch(watch_dict, n_months=6)
            # Then full 24-month for the candidate
            full_pred = prediction_engine.predict_watch(watch_dict, n_months=24)
            
            # Enrich with report
            report = f"The {w_obj.name} ({w_obj.brand}) is a strong candidate at ${cur_price:,.0f}. " \
                     f"Our ML model forecasts a {full_pred['roi_pct']:.1f}% growth over 24 months."
            
            full_pred["investment_report"] = report
            results.append(full_pred)
            
            # Stop once we have 3 solid options to keep it fast
            if len(results) >= 3:
                break
        except Exception as e:
            log.error(f"Recommend failed for {w_obj.id}: {e}")
             
    if not results:
        raise HTTPException(status_code=500, detail="Failed to run predictions.")
        
    # Final sort of the top 3 by ROI
    results.sort(key=lambda x: x["roi_pct"], reverse=True)
    return results

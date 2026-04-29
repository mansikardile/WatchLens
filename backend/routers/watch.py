from fastapi import APIRouter, HTTPException
from engine.data_loader import data_loader
from models.watch import WatchDetail, PriceStats

router = APIRouter()

def convert_to_summary(watch):
    current_price = watch.price_history[-1].price if watch.price_history else 0
    premium_pct = ((current_price - watch.retail_price) / watch.retail_price) * 100 if watch.retail_price else 0
    sparkline = [p.price for p in watch.price_history[-12:]] if watch.price_history else []
    return {
        "id": watch.id,
        "name": watch.name,
        "brand": watch.brand,
        "reference": watch.reference,
        "category": watch.category,
        "material": watch.material,
        "retail_price": watch.retail_price,
        "current_price": current_price,
        "premium_pct": premium_pct,
        "limited_edition": watch.limited_edition,
        "launch_year": watch.launch_year,
        "image_url": watch.image_url,
        "sparkline": sparkline,
        "price_history": [{"month": p.month, "price": p.price} for p in watch.price_history]
    }

@router.get("/watch/{watch_id}", response_model=WatchDetail)
def get_watch(watch_id: str):
    watch = data_loader.watches.get(watch_id)
    if not watch:
        raise HTTPException(status_code=404, detail="Watch not found")
    return convert_to_summary(watch)

@router.get("/watch/{watch_id}/stats", response_model=PriceStats)
def get_watch_stats(watch_id: str, month_start: int, month_end: int):
    tree = data_loader.segment_trees.get(watch_id)
    if not tree:
        raise HTTPException(status_code=404, detail="Watch not found")
        
    res = tree.query(month_start, month_end)
    watch = data_loader.watches[watch_id]
    
    best_buy = watch.price_history[res.best_buy_idx].month if res.best_buy_idx != -1 else ""
    best_sell = watch.price_history[res.best_sell_idx].month if res.best_sell_idx != -1 else ""
    
    return {
        "min_price": res.min_price,
        "max_price": res.max_price,
        "avg_price": res.sum_price / res.count if res.count else 0,
        "volatility": 0, # Simplified
        "best_buy_month": best_buy,
        "best_sell_month": best_sell
    }

@router.get("/compare")
def compare_watches(ids: str):
    """Returns summaries for multiple watches for comparison or watchlist"""
    watch_ids = [wid.strip() for wid in ids.split(",") if wid.strip()]
    results = []
    for wid in watch_ids:
        watch = data_loader.watches.get(wid)
        if watch:
            results.append(convert_to_summary(watch))
    return {"watches": results}

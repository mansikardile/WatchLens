from fastapi import APIRouter
from engine.data_loader import data_loader
from collections import defaultdict

router = APIRouter()

@router.get("/analytics/brands")
def get_brand_analytics():
    brands = defaultdict(lambda: {"count": 0, "sum_price": 0, "sum_premium": 0, "sum_growth": 0})
    
    for watch in data_loader.watches.values():
        prices = [p.price for p in watch.price_history]
        if not prices: continue
        
        current = prices[-1]
        premium = ((current - watch.retail_price) / watch.retail_price) * 100 if watch.retail_price else 0
        p_6m = prices[-7] if len(prices) >= 7 else prices[0]
        growth = ((current - p_6m) / p_6m) * 100 if p_6m else 0
        
        b = brands[watch.brand]
        b["count"] += 1
        b["sum_price"] += current
        b["sum_premium"] += premium
        b["sum_growth"] += growth
        
    res = []
    for brand, data in brands.items():
        count = data["count"]
        res.append({
            "brand": brand,
            "avg_growth_pct": data["sum_growth"] / count,
            "avg_premium_pct": data["sum_premium"] / count,
            "watch_count": count,
            "avg_current_price": data["sum_price"] / count
        })
        
    # Sort by price descending for better visualization
    res.sort(key=lambda x: x["avg_current_price"], reverse=True)
    
    return {"brands": res}

@router.get("/analytics/overview")
def get_overview():
    total = len(data_loader.watches)
    sum_premium = 0
    top_gainer = None
    top_loser = None
    max_growth = -9999
    min_growth = 9999
    
    category_data = defaultdict(lambda: {"count": 0, "sum_growth": 0})
    
    for watch in data_loader.watches.values():
        prices = [p.price for p in watch.price_history]
        if not prices: continue
        current = prices[-1]
        premium = ((current - watch.retail_price) / watch.retail_price) * 100 if watch.retail_price else 0
        sum_premium += premium
        
        p_6m = prices[-7] if len(prices) >= 7 else prices[0]
        growth = ((current - p_6m) / p_6m) * 100 if p_6m else 0
        
        category_data[watch.category]["count"] += 1
        category_data[watch.category]["sum_growth"] += growth
        
        if growth > max_growth:
            max_growth = growth
            top_gainer = {"id": watch.id, "name": watch.name, "growth_pct": growth}
        if growth < min_growth:
            min_growth = growth
            top_loser = {"id": watch.id, "name": watch.name, "growth_pct": growth}
            
    categories_res = []
    for cat, data in category_data.items():
        categories_res.append({
            "category": cat,
            "avg_growth_pct": data["sum_growth"] / data["count"] if data["count"] else 0
        })
            
    return {
        "total_watches": total,
        "avg_market_premium_pct": sum_premium / total if total else 0,
        "top_gainer": top_gainer,
        "top_loser": top_loser,
        "market_mood": "bullish" if (sum_premium / total if total else 0) > 15 else "neutral",
        "categories": categories_res
    }

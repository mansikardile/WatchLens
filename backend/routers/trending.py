from fastapi import APIRouter
from engine.data_loader import data_loader

router = APIRouter()

@router.get("/trending")
def get_trending(window: str = '6m', limit: int = 20):
    window_map = {
        '1m': 1,
        '3m': 3,
        '6m': 6,
        '1y': 12,
        '3y': 36
    }
    months = window_map.get(window, 6)
    
    trending_results = []
    
    for watch in data_loader.watches.values():
        prices = [p.price for p in watch.price_history]
        if not prices:
            continue
            
        current_price = prices[-1]
        
        # Determine price X months ago
        # history length is 36 months (0 to 35)
        # current is index 35
        # 1m ago is index 34
        # index = len(prices) - 1 - months
        prev_idx = max(0, len(prices) - 1 - months)
        prev_price = prices[prev_idx]
        
        growth_pct = ((current_price - prev_price) / prev_price * 100) if prev_price > 0 else 0
        
        trending_results.append({
            "id": watch.id,
            "name": watch.name,
            "brand": watch.brand,
            "growth_score": growth_pct,
            "growth_pct": growth_pct,
            "current_price": current_price,
            "prev_price": prev_price,
            "sparkline": prices[-12:],
            "image_url": watch.image_url
        })
        
    # Sort by growth percentage descending
    trending_results.sort(key=lambda x: x["growth_pct"], reverse=True)
    
    return {"watches": trending_results[:limit]}

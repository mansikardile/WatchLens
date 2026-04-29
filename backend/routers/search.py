from fastapi import APIRouter, Query
from typing import Optional
from engine.data_loader import data_loader
from routers.watch import convert_to_summary

router = APIRouter()

@router.get("/search")
def search_watches(
    q: str = "", 
    brand: Optional[str] = None,
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort_by: str = "relevance",
    limit: int = 20, 
    page: int = 1
):
    # Initial search using B+ Tree prefix search if query exists
    if q:
        watches = data_loader.bplus_tree.prefix_search(q.lower())
    else:
        watches = list(data_loader.watches.values())
    
    # Filter by Brand
    if brand:
        brands = [b.strip() for b in brand.split(",")]
        watches = [w for w in watches if w.brand in brands]
        
    # Filter by Category
    if category:
        categories = [c.strip() for c in category.split(",")]
        watches = [w for w in watches if w.category in categories]
        
    # Filter by Price
    if min_price is not None or max_price is not None:
        filtered_watches = []
        for w in watches:
            current_price = w.price_history[-1].price if w.price_history else 0
            if (min_price is None or current_price >= min_price) and \
               (max_price is None or current_price <= max_price):
                filtered_watches.append(w)
        watches = filtered_watches
        
    # Sorting
    if sort_by == "price_asc":
        watches.sort(key=lambda w: w.price_history[-1].price if w.price_history else 0)
    elif sort_by == "price_desc":
        watches.sort(key=lambda w: w.price_history[-1].price if w.price_history else 0, reverse=True)
    elif sort_by == "name":
        watches.sort(key=lambda w: w.name)
    elif sort_by == "brand":
        watches.sort(key=lambda w: w.brand)
    elif sort_by == "premium_desc":
        watches.sort(key=lambda w: ((w.price_history[-1].price - w.retail_price) / w.retail_price) if w.retail_price and w.price_history else 0, reverse=True)
    # "relevance" is handled by the initial search order (usually alphabetical or insertion order)
        
    start_idx = (page - 1) * limit
    end_idx = start_idx + limit
    
    results = [convert_to_summary(w) for w in watches[start_idx:end_idx]]
    
    return {
        "results": results,
        "total": len(watches),
        "page": page
    }

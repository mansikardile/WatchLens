from pydantic import BaseModel
from typing import List, Optional

class PricePoint(BaseModel):
    month: str
    price: float

class Watch(BaseModel):
    id: str
    name: str
    brand: str
    reference: str
    category: str
    material: str
    retail_price: float
    launch_year: int
    limited_edition: bool
    image_url: Optional[str] = None
    price_history: List[PricePoint]

class WatchSummary(BaseModel):
    id: str
    name: str
    brand: str
    reference: str
    category: str
    material: str
    retail_price: float
    current_price: float
    premium_pct: float
    limited_edition: bool
    launch_year: int
    image_url: Optional[str] = None
    sparkline: Optional[List[float]] = None

class WatchDetail(WatchSummary):
    price_history: List[PricePoint]

class PriceStats(BaseModel):
    min_price: float
    max_price: float
    avg_price: float
    volatility: float
    best_buy_month: str
    best_sell_month: str

class TrendingWatch(BaseModel):
    id: str
    name: str
    brand: str
    growth_score: float
    growth_pct: float
    current_price: float
    prev_price: float
    sparkline: List[float]

class BrandAnalytics(BaseModel):
    brand: str
    avg_growth_pct: float
    avg_premium_pct: float
    watch_count: int
    avg_current_price: float

class OverviewStats(BaseModel):
    total_watches: int
    avg_market_premium_pct: float
    top_gainer: dict
    top_loser: dict
    market_mood: str
    categories: List[dict]

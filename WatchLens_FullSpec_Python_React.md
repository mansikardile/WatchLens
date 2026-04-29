# ⌚ WatchLens — Watch Price Trend & Analysis System
### Full Project Specification — FastAPI (Python) + React (TypeScript)
### Ready to paste into Cursor AI

---

## 1. Project Overview

**WatchLens** is a full-stack web application for tracking, analyzing, and visualizing luxury watch price trends. It uses a **synthetically generated dataset** of 500 watches with 36 months of price history.

- **Backend**: Python (FastAPI) — hosts all data structure logic and exposes REST APIs
- **Frontend**: React + TypeScript — rich, animated dashboard UI with charts
- **No database** — all data lives in-memory (loaded from JSON on server start)
- **No authentication** — single-user local app

---

## 2. Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Backend Language | Python 3.11+ | Data structures, business logic |
| Backend Framework | FastAPI | REST API server |
| Data Validation | Pydantic v2 | Request/response schemas |
| Frontend Language | TypeScript | Type-safe UI code |
| Frontend Framework | React 18 | Component-based UI |
| Routing | React Router v6 | Client-side page routing |
| Charts | Recharts | Line, bar, area charts |
| Styling | Tailwind CSS + custom CSS | Utility classes + luxury theme |
| HTTP Client | Axios | API calls from frontend |
| State Management | Zustand | Lightweight global state |
| Animations | Framer Motion | Page transitions, card animations |
| Icons | Lucide React | Clean icon set |
| Data Generation | Python (standalone script) | One-time synthetic dataset |
| Package Manager | pip + npm | Backend + frontend deps |
| Dev Server | Uvicorn (backend), Vite (frontend) | Local development |

---

## 3. Folder Structure

```
watchlens/
│
├── backend/                          ← Python FastAPI backend
│   ├── main.py                       ← FastAPI app entry point
│   ├── requirements.txt
│   │
│   ├── data/
│   │   ├── generate_dataset.py       ← Run once to create data
│   │   └── watches.json              ← Generated dataset (500 watches)
│   │
│   ├── models/
│   │   └── watch.py                  ← Pydantic models / dataclasses
│   │
│   ├── data_structures/
│   │   ├── bplus_tree.py             ← B+ Tree implementation
│   │   ├── segment_tree.py           ← Segment Tree implementation
│   │   ├── max_heap.py               ← Max-Heap implementation
│   │   └── splay_tree.py             ← Splay Tree implementation
│   │
│   ├── engine/
│   │   ├── data_loader.py            ← Load JSON → populate DS
│   │   ├── search_engine.py          ← B+ Tree wrapper
│   │   ├── price_analyzer.py         ← Segment Tree wrapper
│   │   ├── trend_engine.py           ← Heap wrapper
│   │   └── cache_manager.py          ← Splay Tree wrapper
│   │
│   └── routers/
│       ├── search.py                 ← /api/search endpoints
│       ├── watch.py                  ← /api/watch endpoints
│       ├── trending.py               ← /api/trending endpoints
│       ├── analytics.py              ← /api/analytics endpoints
│       └── cache.py                  ← /api/recent endpoints
│
└── frontend/                         ← React + TypeScript frontend
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── tsconfig.json
    │
    └── src/
        ├── main.tsx
        ├── App.tsx
        │
        ├── api/
        │   └── client.ts             ← Axios instance + all API calls
        │
        ├── types/
        │   └── watch.ts              ← TypeScript interfaces
        │
        ├── store/
        │   └── useWatchStore.ts      ← Zustand global state
        │
        ├── pages/
        │   ├── Dashboard.tsx
        │   ├── Search.tsx
        │   ├── WatchDetail.tsx
        │   ├── Trending.tsx
        │   ├── Compare.tsx
        │   └── Analytics.tsx
        │
        ├── components/
        │   ├── layout/
        │   │   ├── Sidebar.tsx
        │   │   ├── TopBar.tsx
        │   │   └── Layout.tsx
        │   ├── charts/
        │   │   ├── PriceLineChart.tsx
        │   │   ├── GrowthBarChart.tsx
        │   │   ├── SparklineChart.tsx
        │   │   └── OverlayCompareChart.tsx
        │   ├── cards/
        │   │   ├── WatchCard.tsx
        │   │   ├── StatCard.tsx
        │   │   ├── TrendingCard.tsx
        │   │   └── RecentCard.tsx
        │   └── ui/
        │       ├── SearchBar.tsx
        │       ├── RangeSlider.tsx
        │       ├── FilterPanel.tsx
        │       ├── Badge.tsx
        │       └── Loader.tsx
        │
        └── styles/
            └── globals.css           ← Custom CSS vars + luxury theme
```

---

## 4. Synthetic Dataset

### 4.1 Run Once

```bash
cd backend
python data/generate_dataset.py
# Outputs: backend/data/watches.json
```

### 4.2 Generate Script — `generate_dataset.py`

```python
import json, random, math
from datetime import datetime
from dateutil.relativedelta import relativedelta

BRANDS = [
    "Rolex", "Patek Philippe", "Audemars Piguet", "Richard Mille",
    "Omega", "Breitling", "IWC", "Jaeger-LeCoultre", "Panerai",
    "TAG Heuer", "Hublot", "Vacheron Constantin", "Cartier",
    "A. Lange & Söhne", "Seiko Presage"
]

CATEGORIES = ["Diver", "Dress", "Chronograph", "Pilot", "Sport", "GMT"]
MATERIALS = ["Stainless Steel", "Rose Gold", "Yellow Gold", "Titanium", "Ceramic", "Platinum"]

BRAND_CONFIG = {
    "Rolex":             {"retail_range": (8000, 45000),  "trend": "appreciating", "volatility": 0.025},
    "Patek Philippe":    {"retail_range": (25000, 300000),"trend": "appreciating", "volatility": 0.02},
    "Audemars Piguet":   {"retail_range": (20000, 200000),"trend": "appreciating", "volatility": 0.03},
    "Richard Mille":     {"retail_range": (80000, 500000),"trend": "volatile",     "volatility": 0.07},
    "Omega":             {"retail_range": (4000, 25000),  "trend": "stable",       "volatility": 0.015},
    "Breitling":         {"retail_range": (3500, 20000),  "trend": "stable",       "volatility": 0.018},
    "IWC":               {"retail_range": (4000, 30000),  "trend": "stable",       "volatility": 0.015},
    "Jaeger-LeCoultre":  {"retail_range": (5000, 50000),  "trend": "appreciating", "volatility": 0.02},
    "Panerai":           {"retail_range": (6000, 30000),  "trend": "declining",    "volatility": 0.025},
    "TAG Heuer":         {"retail_range": (1500, 12000),  "trend": "stable",       "volatility": 0.012},
    "Hublot":            {"retail_range": (8000, 60000),  "trend": "stable",       "volatility": 0.03},
    "Vacheron Constantin":{"retail_range":(15000, 150000),"trend": "appreciating", "volatility": 0.018},
    "Cartier":           {"retail_range": (3000, 50000),  "trend": "stable",       "volatility": 0.02},
    "A. Lange & Söhne":  {"retail_range": (15000, 200000),"trend": "appreciating", "volatility": 0.015},
    "Seiko Presage":     {"retail_range": (300, 3000),    "trend": "recovering",   "volatility": 0.02},
}

TREND_PARAMS = {
    "appreciating": {"monthly_trend": 0.008,  "market_premium": (1.4, 2.8)},
    "stable":       {"monthly_trend": 0.001,  "market_premium": (0.95, 1.3)},
    "volatile":     {"monthly_trend": 0.005,  "market_premium": (1.2, 3.0)},
    "declining":    {"monthly_trend": -0.004, "market_premium": (0.8, 1.2)},
    "recovering":   {"monthly_trend": 0.006,  "market_premium": (0.7, 1.1)},
}

def generate_price_history(retail_price, trend_type, volatility, months=36):
    params = TREND_PARAMS[trend_type]
    price = retail_price * random.uniform(*params["market_premium"])
    history = []
    start = datetime(2022, 1, 1)
    for i in range(months):
        month_str = (start + relativedelta(months=i)).strftime("%Y-%m")
        # Monthly trend + noise
        change = 1 + params["monthly_trend"] + random.gauss(0, volatility)
        # Seasonal: Nov/Dec spikes
        if (start + relativedelta(months=i)).month in [11, 12]:
            change += 0.015
        # Shock events: 5% chance each month
        if random.random() < 0.05:
            change += random.choice([1, -1]) * random.uniform(0.04, 0.12)
        price = max(price * change, retail_price * 0.5)
        history.append({"month": month_str, "price": round(price, 2)})
    return history

watches = []
watch_names = {
    "Rolex": ["Submariner Date", "GMT-Master II", "Daytona", "Datejust 41", "Explorer II", "Sea-Dweller", "Sky-Dweller"],
    "Patek Philippe": ["Nautilus 5711", "Aquanaut 5167", "Calatrava 5196", "Perpetual Calendar 5140", "Grand Complications 5207"],
    # ... abbreviated for spec; full list in actual script
}

for i in range(500):
    brand = random.choice(BRANDS)
    cfg = BRAND_CONFIG[brand]
    retail = random.randint(*cfg["retail_range"])
    watches.append({
        "id": f"W{i:04d}",
        "name": f"{brand} Model {i}",   # Replace with real names dict in full script
        "brand": brand,
        "reference": f"{random.randint(1000,9999)}{random.choice(['A','B','C','LN','LV',''])}",
        "category": random.choice(CATEGORIES),
        "material": random.choice(MATERIALS),
        "retail_price": retail,
        "launch_year": random.randint(2015, 2023),
        "limited_edition": random.random() < 0.12,
        "price_history": generate_price_history(retail, cfg["trend"], cfg["volatility"])
    })

with open("watches.json", "w") as f:
    json.dump(watches, f, indent=2)

print(f"Generated {len(watches)} watches")
```

### 4.3 Watch JSON Schema

```json
{
  "id": "W0042",
  "name": "Submariner Date",
  "brand": "Rolex",
  "reference": "126610LN",
  "category": "Diver",
  "material": "Oystersteel",
  "retail_price": 10550,
  "launch_year": 2020,
  "limited_edition": false,
  "price_history": [
    { "month": "2022-01", "price": 15200.00 },
    { "month": "2022-02", "price": 15631.50 },
    ...
  ]
}
```

---

## 5. Backend — Python FastAPI

### 5.1 Data Structures

#### B+ Tree (`bplus_tree.py`)
```
Purpose : Fast watch search by brand/name key
Degree  : t = 4
Key     : "{brand}::{name}".lower()
Value   : Watch object reference
Ops     : insert O(log n), search O(log n), range_search O(log n + k)
Extra   : Leaf nodes linked for range scan
```

```python
class BPlusNode:
    def __init__(self, is_leaf=False):
        self.keys: list[str] = []
        self.values: list[Watch] = []      # leaf only
        self.children: list[BPlusNode] = []
        self.next: BPlusNode | None = None  # leaf linked list
        self.is_leaf = is_leaf

class BPlusTree:
    def __init__(self, t=4): ...
    def insert(self, key: str, value: Watch): ...
    def search(self, key: str) -> Watch | None: ...
    def prefix_search(self, prefix: str) -> list[Watch]: ...
    def range_search(self, key_start: str, key_end: str) -> list[Watch]: ...
```

#### Segment Tree (`segment_tree.py`)
```
Purpose : Min/max/avg price queries over date ranges
Input   : List of 36 monthly prices (one tree per watch)
Ops     : build O(n), query O(log n), update O(log n)
```

```python
@dataclass
class SegNode:
    min_price: float
    max_price: float
    sum_price: float
    count: int

class SegmentTree:
    def __init__(self, prices: list[float]): ...
    def query(self, l: int, r: int) -> SegNode: ...
    def update(self, idx: int, new_price: float): ...
```

#### Max-Heap (`max_heap.py`)
```
Purpose : Rank all watches by price growth score
Score   : 0.7 * (6-month growth%) + 0.3 * (36-month growth%)
Ops     : build O(n), extract_max O(log n), peek_top_k O(k log n)
```

```python
@dataclass
class WatchScore:
    watch_id: str
    watch_name: str
    brand: str
    growth_score: float
    current_price: float
    price_6m_ago: float

class MaxHeap:
    def __init__(self): ...
    def insert(self, item: WatchScore): ...
    def extract_max(self) -> WatchScore: ...
    def peek_top_k(self, k: int) -> list[WatchScore]: ...
    def build_from_list(self, items: list[WatchScore]): ...
```

#### Splay Tree (`splay_tree.py`)
```
Purpose : Recently viewed watch cache (self-adjusting)
Key     : watch_id string
Ops     : find + splay O(log n) amortized, insert O(log n)
Policy  : Max 20 entries; LRU eviction on overflow
```

```python
class SplayNode:
    def __init__(self, key: str, watch: Watch):
        self.key = key
        self.watch = watch
        self.access_count = 1
        self.last_accessed = datetime.now()
        self.left = self.right = self.parent = None

class SplayTree:
    def __init__(self, capacity=20): ...
    def access(self, watch_id: str, watch: Watch): ...
    def get_recent(self, n: int = 10) -> list[Watch]: ...
    def _splay(self, node: SplayNode): ...
    def _evict_lru(self): ...
```

---

### 5.2 API Endpoints

#### Search — `GET /api/search`
```
Query params:
  q         : string — search query (name/brand prefix)
  brand     : string (optional filter)
  category  : string (optional filter)
  min_price : float  (optional filter on current price)
  max_price : float  (optional filter on current price)
  sort_by   : "name" | "price" | "growth" | "brand"
  page      : int (default 1)
  limit     : int (default 20)

Response:
  {
    "results": [WatchSummary, ...],
    "total": 42,
    "page": 1
  }
```

#### Watch Detail — `GET /api/watch/{watch_id}`
```
Response:
  {
    "id": "W0042",
    "name": "...",
    "brand": "...",
    "reference": "...",
    "category": "...",
    "material": "...",
    "retail_price": 10550,
    "launch_year": 2020,
    "limited_edition": false,
    "current_price": 15800,
    "premium_pct": 49.76,
    "price_history": [...36 months...]
  }
```

#### Price Stats (Segment Tree) — `GET /api/watch/{watch_id}/stats`
```
Query params:
  month_start : int 0–35
  month_end   : int 0–35

Response:
  {
    "min_price": 13200.00,
    "max_price": 18500.00,
    "avg_price": 15730.50,
    "volatility": 1240.30,
    "best_buy_month": "2022-11",
    "best_sell_month": "2023-12"
  }
```

#### Trending — `GET /api/trending`
```
Query params:
  window : "1m" | "3m" | "6m" | "1y" | "3y" (default "6m")
  limit  : int (default 20)

Response:
  {
    "watches": [
      {
        "id": "W0042",
        "name": "...",
        "brand": "...",
        "growth_score": 34.2,
        "growth_pct": 34.2,
        "current_price": 18500,
        "prev_price": 13750,
        "sparkline": [13750, 14200, ..., 18500]  ← last 12 prices
      }, ...
    ]
  }
```

#### Analytics — `GET /api/analytics/brands`
```
Response:
  {
    "brands": [
      {
        "brand": "Rolex",
        "avg_growth_pct": 28.4,
        "avg_premium_pct": 52.1,
        "watch_count": 45,
        "avg_current_price": 22500
      }, ...
    ]
  }
```

#### Analytics — `GET /api/analytics/overview`
```
Response:
  {
    "total_watches": 500,
    "avg_market_premium_pct": 38.2,
    "top_gainer": { "id": "...", "name": "...", "growth_pct": 87.3 },
    "top_loser":  { "id": "...", "name": "...", "growth_pct": -22.1 },
    "market_mood": "bullish",  ← "bullish" | "bearish" | "neutral"
    "categories": [
      { "category": "Diver", "avg_growth_pct": 31.2 }, ...
    ]
  }
```

#### Recently Viewed — `POST /api/recent/view`
```
Body: { "watch_id": "W0042" }
Response: { "success": true }
```

#### Recently Viewed — `GET /api/recent`
```
Response:
  {
    "watches": [WatchSummary, ...]  ← up to 10, most recent first
  }
```

#### Compare — `GET /api/compare`
```
Query params:
  ids : comma-separated watch IDs, e.g. "W0001,W0042,W0100"

Response:
  {
    "watches": [
      {
        ...watch detail...,
        "stats_all_time": { min, max, avg, volatility }
      }, ...
    ]
  }
```

---

### 5.3 Backend Entry Point — `main.py`

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from engine.data_loader import DataLoader
from routers import search, watch, trending, analytics, cache

app = FastAPI(title="WatchLens API")

app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_methods=["*"], allow_headers=["*"])

# Load data and build all data structures at startup
@app.on_event("startup")
async def startup():
    loader = DataLoader("data/watches.json")
    loader.load()  # Builds B+ Tree, all Segment Trees, Max-Heap

app.include_router(search.router,    prefix="/api")
app.include_router(watch.router,     prefix="/api")
app.include_router(trending.router,  prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(cache.router,     prefix="/api")
```

### 5.4 `requirements.txt`
```
fastapi==0.111.0
uvicorn[standard]==0.29.0
pydantic==2.7.0
python-dateutil==2.9.0
```

---

## 6. Frontend — React + TypeScript

### 6.1 UI Design Language

**Theme**: Luxury editorial — dark charcoal backgrounds (`#0F0F0F`, `#1A1A1A`), warm gold accents (`#C9A84C`), crisp white text. Typography: `Cormorant Garamond` (display headings) + `DM Sans` (body/UI). Feels like a Bloomberg terminal meets a luxury watch magazine.

**Key design choices:**
- Sidebar navigation with gold accent indicators
- Watch cards with subtle hover lift + gold border glow
- Charts use gold/amber color palette
- Price increases shown in warm green (`#4CAF82`), decreases in muted red (`#E05C5C`)
- Framer Motion page transitions (fade + slide)
- Recharts for all data visualization

---

### 6.2 TypeScript Types — `src/types/watch.ts`

```typescript
export interface PricePoint {
  month: string;       // "2022-01"
  price: number;
}

export interface WatchSummary {
  id: string;
  name: string;
  brand: string;
  reference: string;
  category: string;
  material: string;
  retail_price: number;
  current_price: number;
  premium_pct: number;
  limited_edition: boolean;
  launch_year: number;
  sparkline?: number[];
}

export interface WatchDetail extends WatchSummary {
  price_history: PricePoint[];
}

export interface PriceStats {
  min_price: number;
  max_price: number;
  avg_price: number;
  volatility: number;
  best_buy_month: string;
  best_sell_month: string;
}

export interface TrendingWatch {
  id: string;
  name: string;
  brand: string;
  growth_score: number;
  growth_pct: number;
  current_price: number;
  prev_price: number;
  sparkline: number[];
}

export interface BrandAnalytics {
  brand: string;
  avg_growth_pct: number;
  avg_premium_pct: number;
  watch_count: number;
  avg_current_price: number;
}

export interface OverviewStats {
  total_watches: number;
  avg_market_premium_pct: number;
  top_gainer: { id: string; name: string; growth_pct: number };
  top_loser:  { id: string; name: string; growth_pct: number };
  market_mood: 'bullish' | 'bearish' | 'neutral';
  categories: { category: string; avg_growth_pct: number }[];
}

export type SortOption = 'name' | 'price' | 'growth' | 'brand';
export type TimeWindow = '1m' | '3m' | '6m' | '1y' | '3y';
```

---

### 6.3 API Client — `src/api/client.ts`

```typescript
import axios from 'axios';
import type { WatchSummary, WatchDetail, PriceStats, TrendingWatch, BrandAnalytics, OverviewStats } from '../types/watch';

const api = axios.create({ baseURL: 'http://localhost:8000/api' });

export const searchWatches = (params: {
  q?: string; brand?: string; category?: string;
  min_price?: number; max_price?: number;
  sort_by?: string; page?: number; limit?: number;
}) => api.get<{ results: WatchSummary[]; total: number }>('/search', { params });

export const getWatch = (id: string) =>
  api.get<WatchDetail>(`/watch/${id}`);

export const getWatchStats = (id: string, monthStart: number, monthEnd: number) =>
  api.get<PriceStats>(`/watch/${id}/stats`, { params: { month_start: monthStart, month_end: monthEnd } });

export const getTrending = (window: string = '6m', limit: number = 20) =>
  api.get<{ watches: TrendingWatch[] }>('/trending', { params: { window, limit } });

export const getBrandAnalytics = () =>
  api.get<{ brands: BrandAnalytics[] }>('/analytics/brands');

export const getOverview = () =>
  api.get<OverviewStats>('/analytics/overview');

export const recordView = (watchId: string) =>
  api.post('/recent/view', { watch_id: watchId });

export const getRecent = () =>
  api.get<{ watches: WatchSummary[] }>('/recent');

export const compareWatches = (ids: string[]) =>
  api.get<{ watches: WatchDetail[] }>('/compare', { params: { ids: ids.join(',') } });
```

---

### 6.4 Global State — `src/store/useWatchStore.ts`

```typescript
import { create } from 'zustand';
import type { WatchSummary, TimeWindow } from '../types/watch';

interface WatchStore {
  compareList: WatchSummary[];       // Max 3 watches for compare
  addToCompare: (w: WatchSummary) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;

  searchQuery: string;
  setSearchQuery: (q: string) => void;

  trendingWindow: TimeWindow;
  setTrendingWindow: (w: TimeWindow) => void;
}

export const useWatchStore = create<WatchStore>((set) => ({
  compareList: [],
  addToCompare: (w) => set((s) => ({
    compareList: s.compareList.length < 3 ? [...s.compareList, w] : s.compareList
  })),
  removeFromCompare: (id) => set((s) => ({
    compareList: s.compareList.filter(w => w.id !== id)
  })),
  clearCompare: () => set({ compareList: [] }),

  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),

  trendingWindow: '6m',
  setTrendingWindow: (w) => set({ trendingWindow: w }),
}));
```

---

### 6.5 Pages

#### `Dashboard.tsx`
```
Layout: 3-column grid
- Top row: 4 StatCards (total watches, avg premium, top gainer, market mood)
- Middle left (2/3): Market Overview Chart — avg price by brand (bar chart)
- Middle right (1/3): Recently Viewed list
- Bottom: Trending Now — horizontal scroll of TrendingCards (top 8)
```

#### `Search.tsx`
```
Layout: Left filter panel (20%) + Right results grid (80%)
- Search bar at top (queries B+ Tree via /api/search)
- Filters: Brand dropdown, Category checkboxes, Price range dual slider, Limited Edition toggle
- Sort bar: By name / price / growth / brand
- Results: Responsive grid of WatchCards (name, brand, current price, premium %, 30d change %, Add to Compare button)
- Pagination at bottom
```

#### `WatchDetail.tsx`
```
Layout: Top info bar + main 2-column content

Top bar: Breadcrumb, Watch name, Reference, Limited Edition badge

Left panel (40%):
  - Brand, Category, Material, Launch Year
  - Retail Price vs Current Price
  - Market Premium % (large, colored)
  - "Add to Compare" button
  - Price trend indicator (↑↓ with 30d change)

Right panel (60%):
  - Tab bar: [Price History] [% Change] [Moving Average]
  - Recharts LineChart — 36 months of data
  - Date range slider below chart (controls Segment Tree query)
  - Stats row: Min / Max / Avg / Volatility for selected range
  - Best buy month + Best sell month callouts
```

#### `Trending.tsx`
```
Layout: Full width

Header: Time window selector tabs [1M | 3M | 6M | 1Y | 3Y]
Top section: Top 3 watches as hero cards (large, with full sparkline)
Below: Ranked list table — Rank, Watch, Brand, Current Price, Growth %, Sparkline
  - Each row clickable → WatchDetail
  - Color-coded growth: green positive, red negative
Bottom: Growth bar chart (top 10 watches, horizontal bars)
```

#### `Compare.tsx`
```
Layout: Side-by-side columns (up to 3)

- If empty: Prompt to search and add watches
- Each column: Watch name, key stats
- Shared overlay line chart (all selected watches, different colored lines)
- Comparison table below: Retail, Current, Premium, 1Y Growth, 3Y Growth, Volatility, Category
- "Remove" button per column
```

#### `Analytics.tsx`
```
Layout: Dashboard grid

- Brand Performance: Grouped bar chart (avg premium % + avg growth % per brand)
- Category Trends: Radar/bar chart comparing categories
- Market Overview: Pie/donut chart of watch count by brand
- Volatility Leaders: Horizontal bar chart of most volatile watches
- Price Distribution: Histogram of current prices across all 500 watches
```

---

### 6.6 Key Components

#### `WatchCard.tsx`
```tsx
// Shows in search results grid
- Watch name (Cormorant font, large)
- Brand + Reference (small, muted)
- Current price (large, gold)
- Premium % badge (color coded)
- 30-day change arrow + %
- SparklineChart (tiny 12-point line)
- Hover: lift shadow + gold border glow + "View Details" overlay
- "+" button to add to compare (top-right corner)
```

#### `PriceLineChart.tsx`
```tsx
// Recharts LineChart wrapper
Props: data: PricePoint[], highlightRange?: [number, number]
- Gold line on dark background
- Gradient fill under line
- Custom tooltip (month, price, % vs retail)
- Highlighted range shown with lighter background
- Animated on load (Recharts animation)
```

#### `SparklineChart.tsx`
```tsx
// Tiny 60x30 chart for cards
Props: data: number[], positive: boolean
- No axes, no labels
- Color: green if positive trend, red if negative
- Used in WatchCard and TrendingCard
```

#### `RangeSlider.tsx`
```tsx
// Dual-handle slider for date range on WatchDetail
Props: min: 0, max: 35, value: [start, end], onChange
- Maps index to month labels (Jan 2022 – Dec 2024)
- Triggers Segment Tree query on change
- Gold accent handles
```

---

## 7. User Flow

```
Browser → localhost:5173
          │
          ▼
     Dashboard
     ├─ See market overview stats (fetched from /api/analytics/overview)
     ├─ See top trending watches   (fetched from /api/trending?window=6m&limit=8)
     └─ See recently viewed        (fetched from /api/recent)
          │
     [Click Trending Card]
          │
          ▼
     Watch Detail Page (/watch/W0042)
     ├─ Fetch /api/watch/W0042
     ├─ POST /api/recent/view (record in Splay Tree)
     ├─ Render price chart (36 months)
     ├─ Drag date range slider
     │     └─ Fetch /api/watch/W0042/stats?month_start=12&month_end=24
     │          └─ Segment Tree computes min/max/avg instantly
     └─ Click "Add to Compare"
          │
          ▼
     Compare Page (/compare)
     ├─ Fetch /api/compare?ids=W0042,W0018,W0155
     └─ Overlay line chart + comparison table
          │
     [Sidebar → Search]
          │
          ▼
     Search Page (/search)
     ├─ Type "Rolex Sub" → /api/search?q=rolex+sub
     │     └─ B+ Tree prefix search → results in < 5ms
     ├─ Filter by brand: Rolex, price: $10k–$30k
     └─ Sort by growth % → ranked results
```

---

## 8. Setup & Run Instructions

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
python data/generate_dataset.py  # Generate dataset once
uvicorn main:app --reload --port 8000
# API docs: http://localhost:8000/docs
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# App: http://localhost:5173
```

---

## 9. Cursor AI Prompts — Sequential Implementation Guide

Paste these into Cursor one at a time, in order:

---

**PROMPT 1 — Project Scaffold**
> "Create a full-stack project called `watchlens`. Inside, create two folders: `backend/` (Python FastAPI) and `frontend/` (React + TypeScript + Vite). 
> - In `backend/`: create `main.py`, `requirements.txt` (fastapi, uvicorn, pydantic, python-dateutil), and empty folders: `data/`, `models/`, `data_structures/`, `engine/`, `routers/`.
> - In `frontend/`: run `npm create vite@latest . -- --template react-ts`, then install: `axios`, `recharts`, `framer-motion`, `zustand`, `lucide-react`, `react-router-dom`, `@types/recharts`.
> - Add Tailwind CSS to the frontend.
> - Create `frontend/src/types/watch.ts` with all the TypeScript interfaces: WatchSummary, WatchDetail, PricePoint, PriceStats, TrendingWatch, BrandAnalytics, OverviewStats."

---

**PROMPT 2 — Synthetic Dataset**
> "Create `backend/data/generate_dataset.py`. It should generate 500 luxury watches and save to `backend/data/watches.json`. Each watch has: id (W0000), name, brand (from 15 luxury brands: Rolex, Patek Philippe, Audemars Piguet, Richard Mille, Omega, Breitling, IWC, Jaeger-LeCoultre, Panerai, TAG Heuer, Hublot, Vacheron Constantin, Cartier, A. Lange & Söhne, Seiko Presage), reference, category (Diver/Dress/Chronograph/Pilot/Sport/GMT), material, retail_price, launch_year, limited_edition, and price_history (36 months from 2022-01). Each brand has a realistic retail price range and a trend type (appreciating/stable/volatile/declining/recovering). Prices should reflect: market premium over retail, monthly trend drift, ±volatility noise, seasonal Nov/Dec spikes, and occasional shock events (5% chance, ±4–12% jump)."

---

**PROMPT 3 — Watch Model + Data Loader**
> "Create `backend/models/watch.py` with a `Watch` dataclass and a `PricePoint` dataclass matching the JSON schema. Create `backend/engine/data_loader.py` with a `DataLoader` class that reads `watches.json`, creates `Watch` objects, and stores them in a dict keyed by ID. It should also compute `current_price` (last month's price) and `premium_pct` ((current - retail) / retail * 100) for each watch."

---

**PROMPT 4 — B+ Tree**
> "Implement a B+ Tree in `backend/data_structures/bplus_tree.py`. Degree t=4. Keys are lowercase strings (brand::name). Values are Watch objects. Implement: `insert(key, watch)`, `search(key) -> Watch | None`, `prefix_search(prefix) -> list[Watch]` (scans leaf linked list), `range_search(start, end) -> list[Watch]`. All leaf nodes should be connected via a `next` pointer for efficient range scans. Add docstrings explaining each method."

---

**PROMPT 5 — Segment Tree**
> "Implement a Segment Tree in `backend/data_structures/segment_tree.py`. Each node stores `{min_price, max_price, sum_price, count}`. The tree is built from a list of 36 floats (monthly prices). Implement: `build(prices: list[float])`, `query(l: int, r: int) -> dict` returning min/max/avg, `update(idx: int, new_price: float)`. Also add a helper `get_best_months(prices) -> tuple[str, str]` that returns the index of the cheapest and most expensive month."

---

**PROMPT 6 — Max-Heap + Splay Tree**
> "Implement `backend/data_structures/max_heap.py`: a max-heap of WatchScore objects (watch_id, name, brand, growth_score, current_price, prev_price, sparkline). Implement: `build_from_list`, `extract_max`, `peek_top_k(k)` (non-destructive). 
> Then implement `backend/data_structures/splay_tree.py`: a splay tree caching up to 20 recently viewed watches. Each node stores watch_id, Watch object, last_accessed datetime. Implement: `access(watch_id, watch)` (splay to root), `get_recent(n)` (return n most recently accessed), LRU eviction when over capacity."

---

**PROMPT 7 — Engine Layer**
> "Create the engine layer in `backend/engine/`:
> - `search_engine.py`: wraps BPlusTree. Method `search(q, brand, category, min_price, max_price, sort_by, page, limit)` — inserts all watches on init, filters post-search by price/category/brand.
> - `price_analyzer.py`: wraps SegmentTree. Builds one SegmentTree per watch on init. Method `get_stats(watch_id, month_start, month_end) -> PriceStats`.
> - `trend_engine.py`: wraps MaxHeap. Method `get_trending(window, limit)` — recalculates growth scores based on the time window string ('1m'=1 month, '6m'=6, etc.).
> - `cache_manager.py`: wraps SplayTree. Singleton. Methods `record_view(watch_id)`, `get_recent(n=10)`."

---

**PROMPT 8 — FastAPI Routers**
> "Create FastAPI routers in `backend/routers/`. Each router uses the engine singletons initialized at startup.
> - `search.py`: GET /search with query params q, brand, category, min_price, max_price, sort_by, page, limit
> - `watch.py`: GET /watch/{watch_id} and GET /watch/{watch_id}/stats?month_start=&month_end=
> - `trending.py`: GET /trending?window=6m&limit=20
> - `analytics.py`: GET /analytics/overview and GET /analytics/brands
> - `cache.py`: POST /recent/view and GET /recent
> - `compare.py`: GET /compare?ids=W001,W002,W003
> Wire them all in `main.py` with CORS enabled for localhost:5173."

---

**PROMPT 9 — Frontend API + State**
> "Create `frontend/src/api/client.ts` — an Axios instance with baseURL http://localhost:8000/api. Export typed async functions for all endpoints: searchWatches, getWatch, getWatchStats, getTrending, getBrandAnalytics, getOverview, recordView, getRecent, compareWatches. Use the TypeScript interfaces from watch.ts.
> Create `frontend/src/store/useWatchStore.ts` using Zustand with: compareList (max 3 WatchSummary), addToCompare, removeFromCompare, clearCompare, searchQuery, setSearchQuery, trendingWindow, setTrendingWindow."

---

**PROMPT 10 — Layout + Sidebar**
> "Create the app shell in `frontend/src/`:
> - `App.tsx`: React Router v6 setup with routes for /, /search, /watch/:id, /trending, /compare, /analytics
> - `components/layout/Sidebar.tsx`: left sidebar with navigation links (Dashboard, Search, Trending, Compare, Analytics), gold accent on active route, watch icon logo at top, icons from lucide-react
> - `components/layout/TopBar.tsx`: app name 'WatchLens', global search bar that navigates to /search?q=...
> - `components/layout/Layout.tsx`: Sidebar + TopBar + main content area
> Theme: dark background #0F0F0F, gold accent #C9A84C, use Google Fonts: Cormorant Garamond + DM Sans"

---

**PROMPT 11 — Charts**
> "Create chart components in `frontend/src/components/charts/` using Recharts:
> - `PriceLineChart.tsx`: LineChart for 36-month price history. Gold line (#C9A84C), dark background, gradient fill, custom tooltip showing month + price + premium vs retail. Props: data: PricePoint[], highlightRange?: [number, number]
> - `SparklineChart.tsx`: Tiny 80x32 area chart, no axes. Props: data: number[], color: string
> - `GrowthBarChart.tsx`: Horizontal BarChart for top trending watches. Color-coded bars.
> - `OverlayCompareChart.tsx`: Multi-line chart for compare page. Each watch gets a distinct color from a predefined palette."

---

**PROMPT 12 — Pages**
> "Build all 6 pages in `frontend/src/pages/` using the API client, Zustand store, and chart components. Use Framer Motion for page fade-in transitions. 
> - `Dashboard.tsx`: 4 stat cards + brand bar chart + recently viewed sidebar + trending horizontal scroll
> - `Search.tsx`: filter sidebar + search results grid of WatchCards with pagination
> - `WatchDetail.tsx`: watch info panel + PriceLineChart + RangeSlider + stats row + add-to-compare button
> - `Trending.tsx`: time window tabs + top 3 hero cards + ranked table + growth bar chart
> - `Compare.tsx`: side-by-side columns + OverlayCompareChart + comparison table
> - `Analytics.tsx`: brand performance bar chart + category radar + price distribution histogram"

---

## 10. Performance Notes

| Operation | Data Structure | Expected Time (500 watches) |
|-----------|---------------|----------------------------|
| Search "Rolex Sub" | B+ Tree prefix scan | < 2ms |
| Price stats for date range | Segment Tree query | < 1ms |
| Top 20 trending | Max-Heap peek | < 5ms |
| Recently viewed access | Splay Tree splay | < 1ms |
| Initial load (all 500) | JSON parse + DS build | < 500ms |
| Full text search | B+ Tree + filter | < 10ms |

---

*WatchLens v1.0 — Full Stack Specification (FastAPI + React + TypeScript)*
*Generated for Cursor AI implementation*

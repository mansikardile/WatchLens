# WatchLens — Comprehensive Technical Project Report

---

## 1. Project Overview

**WatchLens** is a full-stack, real-time analytics platform for the **luxury watch secondary market**. It enables collectors and investors to:
- Track live market prices across **5,000 watches** from 24 brands
- Forecast 12–24 month price trajectories using a trained ML model
- Get AI-written investment analysis via Gemini 2.5 Flash
- Monitor personal watchlists with automated price-drop alerts

---

## 2. Tech Stack

### 2.1 Frontend

| Layer | Technology | Purpose |
|---|---|---|
| Framework | **React 18 + TypeScript** | Component-based SPA |
| Build Tool | **Vite** | Fast HMR dev server |
| Routing | **React Router v6** | Client-side routing (8 pages) |
| HTTP Client | **Axios** | REST API calls to FastAPI backend |
| Charts | **Recharts** | Price history & analytics charts |
| Auth | **Supabase JS Client** | Session management & login |
| Styling | **Tailwind CSS + custom CSS** | Dark mode, glassmorphism UI |

### 2.2 Backend

| Layer | Technology | Purpose |
|---|---|---|
| Framework | **FastAPI (Python)** | Async REST API |
| Server | **Uvicorn** | ASGI server |
| Data Store | **JSON file** (`data/watches.json`) | 5,000 watches × 52 months |
| Auth/Alerts | **Supabase** | User watchlist & price alerts |
| ML | **Scikit-learn** | Model training & inference |
| Numerics | **NumPy** | Feature computation |
| AI | **Google Gemini 2.5 Flash** | Natural language analysis |

---

## 3. Machine Learning Architecture

WatchLens employs a **HistGradientBoostingRegressor** for predictive forecasting. The model transforms raw watch data into a 24-dimensional feature vector, including:
- **Cyclical Time Encoding**: captures seasonality via $\sin$ and $\cos$ transforms.
- **Autoregressive Lags**: uses historical prices to predict future trends.
- **Momentum Indicators**: calculates price velocity over 1, 3, and 6-month windows.

---

## 4. Advanced Data Structures

To handle 5,000+ watches with high performance, the system uses specialized indexing:
- **B+ Tree**: High-speed prefix search for brands and models.
- **Segment Tree**: $O(\log N)$ range queries for historical price analysis.
- **Max-Heap**: Real-time ranking of trending watches based on growth velocity.
- **Splay Tree**: LRU-based cache for frequently viewed "Recent" watches.

---

## 5. Running the Project

### Backend
1. `cd backend`
2. `pip install -r requirements.txt`
3. `python main.py`

### Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`

---

## 6. Feature Impact

- **Market Dashboard**: Instant situational awareness for investors.
- **Price Forecasting**: Data-driven "Buy/Sell" signals.
- **AI Analyst**: Simplifies complex market data into human-readable reports.
- **Real-time Alerting**: Protects portfolios from sudden market drops.

---
*Generated as part of the WatchLens Comprehensive Technical Project Report.*

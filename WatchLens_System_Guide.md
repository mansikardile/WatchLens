# ⌚ WatchLens: Advanced Market Analysis System

Welcome to the **WatchLens System Guide**. This document outlines the sophisticated architecture and high-performance features of your luxury watch analytics platform.

---

## 🚀 1. Live Price Pulse Engine
The heart of the system is a **real-time simulation engine** that mimics the volatility of the global luxury watch market.
*   **Tick-by-Tick Updates**: Every 5 seconds, the backend selects random watches and fluctuates their prices based on market sentiment algorithms.
*   **Data Persistence**: Every 60 seconds, all price movements are flushed to the `watches.json` database, ensuring your market history is never lost.
*   **DS Sync**: Price updates trigger instant recalculations in our **Segment Trees** and **Max-Heaps** for zero-latency analytics.

## 🤖 2. Gemini 2.5 Flash AI Analyst
Integrated directly into the comparison module, the AI Analyst provides professional investment verdicts.
*   **Dual-Mode Reporting**: 
    *   *Concise*: A high-impact 5-line summary for quick decision-making.
    *   *Detailed*: A full-spectrum investment report covering prestige, market stability, and ROI potential.
*   **Contextual Awareness**: The AI analyzes the actual live data points and historical trends of the watches you select.

## 📊 3. High-Performance Data Structures
WatchLens uses industry-standard data structures to handle 3,000+ records with ease:
*   **Max-Heap**: Powers the "Trending Now" list, ensuring the fastest-growing watches are always at the top of your dashboard.
*   **Segment Tree**: Enables lightning-fast "Best Time to Buy/Sell" calculations by performing range-minimum-maximum queries in $O(\log N)$ time.
*   **B+ Tree**: Facilitates the "Search & Browse" feature with instant prefix matching for brands and references.
*   **Splay Tree**: Optimizes the "Recently Viewed" cache, keeping your most relevant watches at your fingertips.

## 🔐 4. Supabase Integration & Price Alerts
A complete user ecosystem for serious investors.
*   **Authentication**: Secure login/signup using Supabase Auth.
*   **Personal Watchlist**: Follow your favorite timepieces with the "Bell" icon.
*   **Alert Engine**: The system monitors your watchlist and logs an alert whenever one of your followed watches hits a price drop during the "Live Pulse."

## 📈 5. Market Analytics & Explorer
*   **Brand Insights**: Dynamic charts showing average market value by brand, sorted by luxury tier.
*   **Search & Browse**: A massive catalog of 3,053 watches with advanced filtering by material, category, and price range.
*   **Visual Trends**: Interactive sparklines on every watch card showing the last 12 months of price movement.

---

**WatchLens is more than an app—it's a high-performance market tool designed for the next generation of horological investors.**

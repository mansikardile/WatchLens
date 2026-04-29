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
  image_url?: string;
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
  image_url?: string;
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

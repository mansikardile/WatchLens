import axios from 'axios';

const BASE = 'http://localhost:8000/api';

export interface PredictionPoint {
  month: string;
  price: number;
  lower: number;
  upper: number;
}

export interface WatchPrediction {
  watch_id: string;
  watch_name: string;
  brand: string;
  current_price: number;
  retail_price: number;
  predictions: PredictionPoint[];
  roi_pct: number;
  trend: 'bullish' | 'bearish' | 'neutral';
  signal: 'BUY' | 'HOLD' | 'SELL';
  confidence_score: number;
  n_months: number;
}

export interface BrandForecast {
  brand: string;
  avg_roi_pct: number;
  watch_count: number;
  signal: 'BUY' | 'HOLD' | 'SELL';
}

export interface CategoryForecast {
  category: string;
  avg_roi_pct: number;
  watch_count: number;
}

export interface MarketForecast {
  horizon_months: number;
  market_avg_roi_pct: number;
  market_signal: 'BUY' | 'HOLD' | 'SELL';
  brand_forecasts: BrandForecast[];
  category_forecasts: CategoryForecast[];
}

export interface ModelMetrics {
  train_mae: number;
  train_rmse: number;
  train_r2: number;
  train_mape_pct: number;
  cv_mae_mean: number;
  cv_mae_std: number;
  cv_r2_mean: number;
  cv_r2_std: number;
  n_samples: number;
  n_features: number;
  train_time_sec: number;
  model_type: string;
  trained_at: string;
}

export interface FeatureImportance {
  features: { name: string; importance: number }[];
}

export const predictApi = {
  predictWatch: (watchId: string, months = 12) =>
    axios.get<WatchPrediction>(`${BASE}/predict/${watchId}?months=${months}`).then(r => r.data),

  marketForecast: (months = 6, limit = 50) =>
    axios.get<MarketForecast>(`${BASE}/predict/market/forecast?months=${months}&limit=${limit}`).then(r => r.data),

  modelMetrics: () =>
    axios.get<ModelMetrics>(`${BASE}/predict/model/metrics`).then(r => r.data),

  modelFeatures: () =>
    axios.get(`${BASE}/predict/model/features`).then(r => r.data),
  retrainModel: () =>
    axios.post(`${BASE}/predict/model/retrain`).then(r => r.data),
  recommendInvestment: (budget: number) =>
    axios.get<(WatchPrediction & { investment_report: string })[]>(`${BASE}/predict/market/recommend?budget=${budget}`).then(r => r.data),
};

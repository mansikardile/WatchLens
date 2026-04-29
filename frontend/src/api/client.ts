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

export const analyzeComparison = (watches: any[], detailed: boolean = false) =>
  api.post<{ analysis: string }>('/compare/analyze', { watches, detailed });

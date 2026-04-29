import { useEffect, useState } from 'react';
import { StatCard } from '../components/cards/StatCard';
import { TrendingCard } from '../components/cards/TrendingCard';
import { RecentCard } from '../components/cards/RecentCard';
import { Watch, Activity, TrendingUp, BarChart, Sparkles, RefreshCw } from 'lucide-react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getOverview, getBrandAnalytics, getTrending, getRecent } from '../api/client';
import { predictApi } from '../api/predict';
import { aiApi } from '../api/ai';
import type { WatchPrediction } from '../api/predict';
import type { OverviewStats, BrandAnalytics, TrendingWatch, WatchSummary } from '../types/watch';

export const Dashboard = () => {
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [brandAnalytics, setBrandAnalytics] = useState<BrandAnalytics[]>([]);
  const [trending, setTrending] = useState<TrendingWatch[]>([]);
  const [recent, setRecent] = useState<WatchSummary[]>([]);
  const [loading, setLoading] = useState(true);

  // Investment Finder State
  const [budget, setBudget] = useState<string>('15000');
  const [finding, setFinding] = useState(false);
  const [recommendations, setRecommendations] = useState<(WatchPrediction & { investment_report: string })[]>([]);
  const [activeSummary, setActiveSummary] = useState<Record<string, string>>({});
  const [summarizingId, setSummarizingId] = useState<string | null>(null);
  const [trendingWindow, setTrendingWindow] = useState<string>('6m');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [overviewRes, brandsRes, trendingRes, recentRes] = await Promise.all([
          getOverview(),
          getBrandAnalytics(),
          getTrending(trendingWindow, 10),
          getRecent()
        ]);
        setOverview(overviewRes.data);
        setBrandAnalytics(brandsRes.data.brands);
        setTrending(trendingRes.data.watches);
        setRecent(recentRes.data.watches);
      } catch (err) {
        console.error("Error fetching dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [trendingWindow]);

  if (loading || !overview) return <div className="text-text-primary p-8 text-xl font-display">Loading Dashboard...</div>;

  return (
    <div className="space-y-8 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-primary mb-2">Market Overview</h1>
          <p className="text-text-secondary">Aggregated insights across {overview.total_watches.toLocaleString()} luxury timepieces.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Tracked Inventory" 
          value={overview.total_watches} 
          icon={<Watch size={24} />}
          subtitle="Unique references"
        />
        <StatCard 
          title="Market Premium" 
          value={`+${overview.avg_market_premium_pct.toFixed(1)}%`} 
          icon={<Activity size={24} />}
          trend="up"
          trendValue="vs Retail Price"
        />
        <StatCard 
          title="Top Gainer (6M)" 
          value={overview.top_gainer?.name || 'N/A'} 
          icon={<TrendingUp size={24} />}
          trend="up"
          trendValue={`+${overview.top_gainer?.growth_pct?.toFixed(1) || 0}%`}
        />
        <StatCard 
          title="Market Mood" 
          value={<span className="capitalize">{overview.market_mood}</span>} 
          icon={<BarChart size={24} />}
          trend="up"
          trendValue="Strong Demand"
        />
      </div>

      {/* SMART INVESTMENT FINDER (AI Feature) */}
      <div className="bg-gradient-to-r from-bg-secondary to-bg-tertiary border border-gold-500/30 rounded-xl p-8 relative overflow-hidden shadow-lg shadow-gold-500/5">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Watch size={180} />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center">
          <div className="flex-1 space-y-4">
            <h2 className="text-3xl font-display font-bold text-gold-500 flex items-center gap-3">
              <span className="bg-gold-500 text-bg-primary p-2 rounded-lg text-sm uppercase tracking-widest font-bold">AI Feature</span>
              Smart Investment Finder
            </h2>
            <p className="text-text-secondary text-lg">
              Enter your budget and our Machine Learning ensemble will analyze thousands of historical data points to recommend the absolute best luxury watch for long-term ROI over the next 24 months.
            </p>
            
            <div className="flex items-center gap-4 mt-6">
              <div className="relative flex-1 max-w-[280px]">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary font-bold">$</span>
                <input 
                  type="number" 
                  value={budget}
                  onChange={e => setBudget(e.target.value)}
                  className="w-full bg-bg-primary border border-border-color rounded-lg py-3 pl-8 pr-4 text-text-primary outline-none focus:border-gold-500 focus:ring-1 focus:ring-gold-500 transition-all font-display text-lg font-bold"
                  placeholder="e.g. 15000"
                />
              </div>
              <button 
                onClick={async () => {
                  if (!budget) return;
                  setFinding(true);
                  setRecommendations([]);
                  setActiveSummary({});
                  try {
                    const res = await predictApi.recommendInvestment(Number(budget));
                    setRecommendations(res);
                  } catch (e: any) {
                    console.error("Investment Finder Error:", e);
                    const msg = e.response?.status === 404 
                      ? "No watches found in this budget range. Try adjusting the amount."
                      : "The AI analyst is taking too long to process. Please try again or refresh the page.";
                    alert(msg);
                  } finally {
                    setFinding(false);
                  }
                }}
                disabled={finding}
                className={`font-bold py-3 px-8 rounded-lg transition-all flex items-center gap-2 ${finding ? 'bg-bg-tertiary text-text-secondary cursor-not-allowed' : 'bg-gold-500 hover:bg-gold-400 text-bg-primary shadow-lg shadow-gold-500/20'}`}
              >
                {finding ? (
                  <>
                    <div className="w-4 h-4 border-2 border-text-secondary border-t-transparent rounded-full animate-spin" />
                    Analyzing Market...
                  </>
                ) : "Find Best Investment"}
              </button>
            </div>
          </div>
          
          {recommendations.length > 0 && (
            <div className="flex-1 space-y-4 max-h-[400px] overflow-y-auto pr-2 animate-in fade-in slide-in-from-right-8 duration-500">
              <div className="text-gold-500 text-sm font-bold uppercase tracking-wider mb-2">Top Investment Options</div>
              
              {recommendations.map((rec, idx) => (
                <div key={rec.watch_id} className="bg-bg-primary/80 backdrop-blur-sm border border-gold-500/20 p-5 rounded-xl transition-all hover:border-gold-500/40">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-lg font-display font-bold text-text-primary">{rec.watch_name}</h3>
                      <p className="text-text-secondary text-xs uppercase">{rec.brand}</p>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-bold border ${rec.roi_pct > 0 ? 'bg-success/10 text-success border-success/20' : 'bg-danger/10 text-danger border-danger/20'}`}>
                      {rec.roi_pct > 0 ? '+' : ''}{rec.roi_pct.toFixed(1)}% ROI
                    </div>
                  </div>
                  
                  <div className="flex gap-8 mb-3">
                    <div>
                      <div className="text-text-secondary text-[10px] uppercase">Current Value</div>
                      <div className="text-md font-bold text-text-primary">${Math.round(rec.current_price).toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-text-secondary text-[10px] uppercase">24M Forecast</div>
                      <div className="text-md font-bold text-gold-500">${Math.round(rec.predictions[rec.predictions.length - 1].price).toLocaleString()}</div>
                    </div>
                  </div>
                  
                  <p className="text-text-secondary text-xs leading-relaxed italic border-l-2 border-gold-500/30 pl-3 mb-3">
                    "{rec.investment_report}"
                  </p>

                  {activeSummary[rec.watch_id] ? (
                    <div className="bg-bg-secondary p-3 rounded-lg border border-gold-500/10 text-xs text-text-secondary leading-relaxed animate-in fade-in slide-in-from-top-2 duration-300">
                      <div className="flex items-center gap-2 mb-2 text-gold-500 font-bold uppercase text-[10px]">
                        <Sparkles size={12} />
                        Gemini AI Analysis
                      </div>
                      {activeSummary[rec.watch_id]}
                    </div>
                  ) : (
                    <button
                      onClick={async () => {
                        setSummarizingId(rec.watch_id);
                        try {
                          const res = await aiApi.summarizePrediction(rec);
                          setActiveSummary(prev => ({ ...prev, [rec.watch_id]: res.summary }));
                        } catch (e) {
                          alert("Gemini is currently overloaded. Please try again.");
                        } finally {
                          setSummarizingId(null);
                        }
                      }}
                      disabled={!!summarizingId}
                      className="text-gold-500 hover:text-gold-400 text-[10px] font-bold uppercase flex items-center gap-1.5 transition-colors"
                    >
                      {summarizingId === rec.watch_id ? <RefreshCw size={12} className="animate-spin" /> : <Sparkles size={12} />}
                      {summarizingId === rec.watch_id ? "Analyzing..." : "Explain with AI"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-bg-secondary border border-border-color rounded-xl p-6">
          <h2 className="text-xl font-display font-bold text-text-primary mb-6">Average Price by Brand</h2>
          <div className="h-[300px] min-h-[300px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart data={brandAnalytics} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis 
                  dataKey="brand" 
                  stroke="var(--text-secondary)" 
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} 
                  axisLine={false} 
                  tickLine={false} 
                />
                <YAxis 
                  stroke="var(--text-secondary)" 
                  tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(v) => `$${Math.round(v/1000)}k`} 
                />
                <Tooltip 
                  cursor={{ fill: 'var(--bg-tertiary)' }}
                  contentStyle={{ 
                    backgroundColor: 'var(--bg-secondary)', 
                    borderColor: 'var(--border-color)', 
                    color: 'var(--text-primary)',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                  }}
                  itemStyle={{ color: 'var(--gold-500)' }}
                  formatter={(value: number) => [`$${Math.round(value).toLocaleString()}`, 'Avg Price']}
                />
                <Bar 
                  dataKey="avg_current_price" 
                  fill="#C9A84C" 
                  radius={[4, 4, 0, 0]} 
                  animationDuration={1500}
                />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-bg-secondary border border-border-color rounded-xl p-6 flex flex-col">
          <h2 className="text-xl font-display font-bold text-text-primary mb-6">Recently Viewed</h2>
          <div className="flex-1 space-y-2 overflow-y-auto pr-2">
            {recent.map(watch => (
              <RecentCard key={watch.id} watch={watch} />
            ))}
            {recent.length === 0 && <div className="text-text-secondary">No recent views.</div>}
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-2xl font-display font-bold text-text-primary">Trending Now</h2>
          <select 
            value={trendingWindow}
            onChange={(e) => setTrendingWindow(e.target.value)}
            className="bg-bg-secondary border border-border-color text-text-primary rounded-md px-3 py-1 outline-none focus:border-gold-500 cursor-pointer"
          >
            <option value="1m">Last 1 Month</option>
            <option value="3m">Last 3 Months</option>
            <option value="6m">Last 6 Months</option>
            <option value="1y">Last 1 Year</option>
            <option value="3y">Last 3 Years</option>
          </select>
        </div>
        
        <div className="flex gap-6 overflow-x-auto pb-4 snap-x">
          {trending.map((watch, idx) => (
            <div key={watch.id} className="snap-start">
              <TrendingCard watch={watch} rank={idx + 1} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

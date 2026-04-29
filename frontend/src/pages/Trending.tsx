import { useState, useEffect } from 'react';
import { useWatchStore } from '../store/useWatchStore';
import { TrendingCard } from '../components/cards/TrendingCard';
import type { TrendingWatch } from '../types/watch';
import { getTrending } from '../api/client';
import { Loader2, TrendingUp, Award } from 'lucide-react';

export const Trending = () => {
  const { trendingWindow, setTrendingWindow } = useWatchStore();
  const [watches, setWatches] = useState<TrendingWatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrending = async () => {
      setLoading(true);
      try {
        const response = await getTrending(trendingWindow, 10);
        setWatches(response.data.watches);
      } catch (error) {
        console.error("Failed to fetch trending watches:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrending();
  }, [trendingWindow]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-gold-500">
        <Loader2 className="animate-spin mb-4" size={48} />
        <p className="text-text-secondary font-medium">Analyzing market trends...</p>
      </div>
    );
  }

  return (
    <div className="pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="text-gold-500" size={24} />
            <h1 className="text-3xl font-display font-bold text-text-primary">Market Trends</h1>
          </div>
          <p className="text-text-secondary max-w-xl">
            The fastest growing timepieces based on price appreciation and trade volume in the selected period.
          </p>
        </div>
        
        <div className="flex bg-bg-secondary p-1 rounded-xl border border-border-color shadow-inner">
          {(['1m', '3m', '6m', '1y', '3y'] as const).map(window => (
            <button
              key={window}
              onClick={() => setTrendingWindow(window)}
              className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                trendingWindow === window 
                  ? 'bg-gold-500 text-bg-primary shadow-lg' 
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
              }`}
            >
              {window.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <Award className="text-gold-500" size={20} />
          <h2 className="text-xl font-display font-bold text-text-primary">Top Performers</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {watches.slice(0, 3).map((watch, idx) => (
            <TrendingCard key={watch.id} watch={watch} rank={idx + 1} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-display font-bold text-text-primary mb-6">Full Ranking</h2>
        <div className="bg-bg-secondary border border-border-color rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-tertiary/50 border-b border-border-color">
                  <th className="py-5 px-8 text-xs font-bold text-text-secondary uppercase tracking-widest">Rank</th>
                  <th className="py-5 px-6 text-xs font-bold text-text-secondary uppercase tracking-widest">Watch</th>
                  <th className="py-5 px-6 text-xs font-bold text-text-secondary uppercase tracking-widest text-right">Current Price</th>
                  <th className="py-5 px-8 text-xs font-bold text-text-secondary uppercase tracking-widest text-right">Growth</th>
                </tr>
              </thead>
              <tbody>
                {watches.map((watch, idx) => (
                  <tr key={watch.id} className="border-b border-border-color hover:bg-bg-tertiary/30 transition-colors group">
                    <td className="py-6 px-8">
                      <span className={`flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm ${
                        idx === 0 ? 'bg-gold-500/20 text-gold-500' : 'text-text-secondary'
                      }`}>
                        {idx + 1}
                      </span>
                    </td>
                    <td className="py-6 px-6">
                      <div className="flex items-center gap-3">
                        {watch.image_url && (
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-bg-tertiary flex-shrink-0">
                            <img src={watch.image_url} alt={watch.name} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div>
                          <div className="text-text-primary font-bold group-hover:text-gold-500 transition-colors">{watch.name}</div>
                          <div className="text-xs text-text-secondary uppercase tracking-tighter mt-0.5">{watch.brand}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-6 px-6 text-right">
                      <div className="text-text-primary font-medium">${watch.current_price.toLocaleString()}</div>
                      <div className="text-[10px] text-text-secondary">Prev: ${watch.prev_price.toLocaleString()}</div>
                    </td>
                    <td className={`py-6 px-8 text-right font-bold ${watch.growth_pct >= 0 ? 'text-success' : 'text-danger'}`}>
                      <div className="flex items-center justify-end gap-1">
                        {watch.growth_pct >= 0 ? '+' : ''}{watch.growth_pct.toFixed(1)}%
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

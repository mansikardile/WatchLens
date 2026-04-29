import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { compareWatches } from '../api/client';
import { WatchCard } from '../components/cards/WatchCard';
import { Bell, Loader2, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { WatchSummary } from '../types/watch';

export const TrackedWatches = () => {
  const [watches, setWatches] = useState<WatchSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const fetchTracked = async () => {
      setLoading(true);
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);

        if (user) {
          const { data: watchlist, error } = await supabase
            .from('watchlist')
            .select('watch_id')
            .eq('user_id', user.id);

          if (error) throw error;

          if (watchlist && watchlist.length > 0) {
            const ids = watchlist.map(item => item.watch_id);
            const response = await compareWatches(ids);
            setWatches(response.data.watches);
          }
        }
      } catch (err) {
        console.error("Failed to fetch watchlist:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTracked();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-gold-500">
        <Loader2 className="animate-spin mb-4" size={48} />
        <p className="text-text-secondary font-medium">Loading your watchlist...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <div className="w-16 h-16 bg-bg-secondary rounded-full flex items-center justify-center mb-6 text-text-secondary">
          <Bell size={32} />
        </div>
        <h2 className="text-2xl font-display font-bold text-text-primary mb-2">Sign in to track prices</h2>
        <p className="text-text-secondary mb-8 max-w-md">
          Join WatchLens to follow your favorite timepieces and receive alerts when the market moves in your favor.
        </p>
        <Link to="/login" className="bg-gold-500 hover:bg-gold-400 text-bg-primary px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-gold-500/20">
          Sign In Now
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-12">
      <div className="mb-10">
        <h1 className="text-3xl font-display font-bold text-text-primary mb-2">Price Alerts</h1>
        <p className="text-text-secondary">You are currently monitoring {watches.length} timepieces for price drops.</p>
      </div>

      {watches.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {watches.map(watch => (
            <WatchCard key={watch.id} watch={watch} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center bg-bg-secondary border border-border-color border-dashed rounded-2xl">
          <div className="w-16 h-16 bg-bg-tertiary rounded-full flex items-center justify-center mb-4 mx-auto text-text-secondary">
            <Search size={24} />
          </div>
          <p className="text-xl text-text-primary font-medium mb-2">Your watchlist is empty</p>
          <p className="text-text-secondary mb-8">Start following watches to receive real-time market alerts.</p>
          <Link to="/search" className="text-gold-500 hover:underline font-bold">
            Explore the Catalog
          </Link>
        </div>
      )}
    </div>
  );
};

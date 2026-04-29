import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import type { WatchSummary } from '../../types/watch';
import { useWatchStore } from '../../store/useWatchStore';

interface WatchCardProps {
  watch: WatchSummary;
}

import { Bell, BellOff } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useState, useEffect } from 'react';

export const WatchCard = ({ watch }: WatchCardProps) => {
  const { addToCompare, compareList } = useWatchStore();
  const [isTracked, setIsTracked] = useState(false);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) {
        supabase.from('watchlist').select('*').eq('user_id', user.id).eq('watch_id', watch.id)
          .then(({ data }) => setIsTracked(!!data?.length));
      }
    });
  }, [watch.id]);

  const toggleTrack = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      alert('Please sign in to track prices!');
      return;
    }

    try {
      if (isTracked) {
        const { error } = await supabase.from('watchlist').delete().eq('user_id', user.id).eq('watch_id', watch.id);
        if (error) throw error;
        setIsTracked(false);
      } else {
        const { error } = await supabase.from('watchlist').insert({ user_id: user.id, watch_id: watch.id });
        
        // If it's a duplicate key error, it means it's already tracked, so we're good!
        if (error) {
          if (error.code === '23505') {
            setIsTracked(true);
            return;
          }
          throw error;
        }
        setIsTracked(true);
      }
    } catch (err: any) {
      console.error("Tracking Error:", err);
      alert(`Database Error: ${err.message}`);
    }
  };

  const isPositive = watch.premium_pct >= 0;
  const inCompare = compareList.some(w => w.id === watch.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inCompare) {
      addToCompare(watch);
    }
  };

  return (
    <Link to={`/watch/${watch.id}`}>
      <motion.div 
        whileHover={{ y: -5 }}
        className="bg-bg-secondary border border-border-color rounded-xl p-5 hover:border-gold-500 transition-all shadow-sm group cursor-pointer relative"
      >
        <div className="absolute top-4 right-4 flex gap-2 z-10">
          <button 
            onClick={toggleTrack}
            className={`p-1.5 rounded-full border transition-colors
              ${isTracked 
                ? 'bg-gold-500/20 border-gold-500 text-gold-500' 
                : 'border-border-color text-text-secondary hover:text-gold-500 hover:border-gold-500 bg-bg-primary'}`}
            title={isTracked ? 'Stop tracking' : 'Track price drops'}
          >
            {isTracked ? <BellOff size={16} /> : <Bell size={16} />}
          </button>

          <button 
            onClick={handleAdd}
            className={`p-1.5 rounded-full border transition-colors
              ${inCompare 
                ? 'bg-gold-500 border-gold-500 text-bg-primary' 
                : 'border-border-color text-text-secondary hover:text-text-primary hover:border-text-primary bg-bg-primary'}`}
            title={inCompare ? 'In comparison' : 'Add to compare'}
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="mb-4 pr-8">
          <h4 className="text-lg font-display font-bold text-text-primary group-hover:text-gold-500 transition-colors truncate">
            {watch.name}
          </h4>
          <p className="text-xs text-text-secondary uppercase tracking-wider">{watch.brand} • {watch.reference}</p>
        </div>

          <div className="w-full aspect-square mb-4 rounded-lg overflow-hidden bg-bg-tertiary">
            <img 
              src={watch.image_url} 
              alt={watch.name} 
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&q=80&w=800';
              }}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-80 group-hover:opacity-100"
            />
          </div>
        
        <div className="flex items-end justify-between">
          <div>
            <div className="text-2xl font-medium text-text-primary">${watch.current_price.toLocaleString()}</div>
            <div className={`text-sm font-medium mt-1 ${isPositive ? 'text-success' : 'text-danger'}`}>
              {isPositive ? '+' : ''}{watch.premium_pct.toFixed(1)}% <span className="text-text-secondary font-normal text-xs">Prem</span>
            </div>
          </div>
          
          <div className="h-12 w-24 flex items-end justify-end">
             {/* Mock Sparkline visually */}
             <div className="flex items-end gap-[2px] h-full w-full">
               {watch.sparkline?.map((val, i) => {
                 const min = Math.min(...(watch.sparkline || []));
                 const max = Math.max(...(watch.sparkline || []));
                 const height = max === min ? 50 : 20 + ((val - min) / (max - min)) * 80;
                 return (
                   <div 
                     key={i} 
                     className={`flex-1 rounded-t-sm ${isPositive ? 'bg-success/60' : 'bg-danger/60'}`} 
                     style={{ height: `${height}%` }}
                   />
                 )
               })}
             </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

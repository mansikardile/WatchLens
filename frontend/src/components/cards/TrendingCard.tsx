import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { TrendingWatch } from '../../types/watch';

interface TrendingCardProps {
  watch: TrendingWatch;
  rank: number;
}

export const TrendingCard = ({ watch, rank }: TrendingCardProps) => {
  const isPositive = watch.growth_pct >= 0;
  
  return (
    <Link to={`/watch/${watch.id}`}>
      <motion.div 
        whileHover={{ y: -5 }}
        className="bg-bg-secondary border border-border-color rounded-xl p-5 min-w-[280px] hover:border-gold-500 transition-all shadow-sm hover:shadow-gold-500/10 group cursor-pointer"
      >
        <div className="flex justify-between items-start mb-3">
          <div className="text-xs font-bold text-bg-primary bg-gold-500 w-6 h-6 rounded-full flex items-center justify-center">
            {rank}
          </div>
          <div className={`text-sm font-bold ${isPositive ? 'text-success' : 'text-danger'}`}>
            {isPositive ? '+' : ''}{watch.growth_pct.toFixed(1)}%
          </div>
        </div>
        
        <div className="mb-4">
          <h4 className="text-lg font-display font-bold text-text-primary group-hover:text-gold-500 transition-colors truncate">
            {watch.name}
          </h4>
          <p className="text-xs text-text-secondary uppercase tracking-wider">{watch.brand}</p>
        </div>

          <div className="w-full aspect-video mb-4 rounded-lg overflow-hidden bg-bg-tertiary">
            <img 
              src={watch.image_url} 
              alt={watch.name} 
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800';
              }}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-80 group-hover:opacity-100"
            />
          </div>
        
        <div className="flex items-end justify-between">
          <div>
            <div className="text-xs text-text-secondary mb-1">Current Price</div>
            <div className="text-xl font-medium text-text-primary">${watch.current_price.toLocaleString()}</div>
          </div>
          
          <div className="h-10 w-24 flex items-end justify-end">
             {/* Mock Sparkline visually */}
             <div className="flex items-end gap-[2px] h-full">
               {watch.sparkline?.map((val, i) => {
                 const min = Math.min(...(watch.sparkline || []));
                 const max = Math.max(...(watch.sparkline || []));
                 const height = max === min ? 50 : 20 + ((val - min) / (max - min)) * 80;
                 return (
                   <div 
                     key={i} 
                     className={`w-1 rounded-t-sm ${isPositive ? 'bg-success/60' : 'bg-danger/60'}`} 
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

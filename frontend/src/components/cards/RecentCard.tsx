import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { WatchSummary } from '../../types/watch';

interface RecentCardProps {
  watch: WatchSummary;
}

export const RecentCard = ({ watch }: RecentCardProps) => {
  return (
    <Link to={`/watch/${watch.id}`}>
      <motion.div 
        whileHover={{ x: 5 }}
        className="flex items-center justify-between p-3 rounded-lg hover:bg-bg-tertiary border border-transparent hover:border-border-color transition-all group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded overflow-hidden bg-bg-tertiary flex-shrink-0">
            <img 
              src={watch.image_url} 
              alt={watch.name} 
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=100';
              }}
              className="w-full h-full object-cover" 
            />
          </div>
          <div>
            <div className="text-text-primary font-medium group-hover:text-gold-500 transition-colors">
              {watch.name}
            </div>
            <div className="text-xs text-text-secondary">{watch.brand}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-medium text-text-primary">${watch.current_price.toLocaleString()}</div>
          <div className={`text-xs ${watch.premium_pct > 0 ? 'text-success' : 'text-text-secondary'}`}>
            {watch.premium_pct > 0 && '+'}{watch.premium_pct.toFixed(1)}% Prem
          </div>
        </div>
      </motion.div>
    </Link>
  );
};

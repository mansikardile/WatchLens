import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

export const StatCard = ({ title, value, subtitle, icon, trend, trendValue }: StatCardProps) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-bg-secondary border border-border-color rounded-xl p-6 relative overflow-hidden group hover:border-gold-500/50 transition-colors shadow-sm"
    >
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-gold-500/5 rounded-full blur-2xl group-hover:bg-gold-500/10 transition-colors" />
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <h3 className="text-text-secondary font-medium text-sm uppercase tracking-wider">{title}</h3>
        {icon && <div className="text-gold-500">{icon}</div>}
      </div>
      
      <div className="relative z-10">
        <div className="text-3xl font-display font-bold text-text-primary mb-2">{value}</div>
        
        <div className="flex items-center gap-2">
          {trend && (
            <span className={`text-sm font-medium ${
              trend === 'up' ? 'text-success' : trend === 'down' ? 'text-danger' : 'text-text-secondary'
            }`}>
              {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '—'} {trendValue}
            </span>
          )}
          {subtitle && <span className="text-xs text-gray-500">{subtitle}</span>}
        </div>
      </div>
    </motion.div>
  );
};

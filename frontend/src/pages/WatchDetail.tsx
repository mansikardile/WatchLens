import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useWatchStore } from '../store/useWatchStore';
import { Plus, Check, Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';

export const WatchDetail = () => {
  const { id } = useParams();
  const { addToCompare, compareList } = useWatchStore();
  const [range, setRange] = useState('3Y');
  const [watch, setWatch] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWatch = async (isInitial = true) => {
      if (isInitial) setLoading(true);
      try {
        const res = await axios.get(`http://localhost:8000/api/watch/${id}`);
        setWatch(res.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching watch:', err);
        if (isInitial) setError('Failed to load watch details. Please try again later.');
      } finally {
        if (isInitial) setLoading(false);
      }
    };

    if (id) {
      fetchWatch(true);
      
      // Real-time updates every 10 seconds
      const interval = setInterval(() => fetchWatch(false), 10000);
      return () => clearInterval(interval);
    }
  }, [id]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="animate-spin text-gold-500" size={48} />
      </div>
    );
  }

  if (error || !watch) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-text-secondary">
        <AlertCircle size={48} className="mb-4 opacity-50" />
        <p>{error || 'Watch not found'}</p>
      </div>
    );
  }

  const inCompare = compareList.some(w => w.id === watch.id);

  return (
    <div className="pb-12 h-full">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-gold-500 font-bold tracking-widest uppercase text-sm">{watch.brand}</span>
            <span className="text-text-secondary text-sm bg-bg-secondary px-2 py-0.5 rounded">{watch.reference}</span>
            {watch.limited_edition && (
              <span className="text-bg-primary text-sm font-bold bg-gold-500 px-2 py-0.5 rounded">Limited Edition</span>
            )}
          </div>
          <h1 className="text-4xl font-display font-bold text-text-primary">{watch.name}</h1>
        </div>
        
        <button 
          onClick={() => !inCompare && addToCompare(watch)}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition-colors ${
            inCompare 
              ? 'bg-bg-tertiary text-success border border-border-color'
              : 'bg-gold-500 text-bg-primary hover:bg-gold-400'
          }`}
        >
          {inCompare ? <><Check size={20} /> In Compare</> : <><Plus size={20} /> Add to Compare</>}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Stats Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-bg-secondary border border-border-color rounded-xl p-6">
            <div className="text-text-secondary text-sm mb-1">Market Price</div>
            <div className="text-4xl font-medium text-text-primary mb-2">${watch.current_price.toLocaleString()}</div>
            <div className={`text-lg font-medium ${watch.premium_pct >= 0 ? 'text-success' : 'text-danger'}`}>
              {watch.premium_pct >= 0 ? '+' : ''}{watch.premium_pct.toFixed(1)}% vs Retail
            </div>
          </div>

          <div className="bg-bg-secondary border border-border-color rounded-xl overflow-hidden">
            <img 
              src={watch.image_url} 
              alt={watch.name} 
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&q=80&w=800';
              }}
              className="w-full h-auto object-cover opacity-90"
            />
          </div>
          
          <div className="bg-bg-secondary border border-border-color rounded-xl p-6">
            <h3 className="text-lg font-display font-bold text-text-primary mb-4">Specifications</h3>
            <div className="space-y-4">
              <div>
                <div className="text-text-secondary text-xs uppercase mb-1">Retail Price</div>
                <div className="text-text-primary font-medium">${watch.retail_price.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-text-secondary text-xs uppercase mb-1">Category</div>
                <div className="text-text-primary font-medium">{watch.category}</div>
              </div>
              <div>
                <div className="text-text-secondary text-xs uppercase mb-1">Material</div>
                <div className="text-text-primary font-medium">{watch.material}</div>
              </div>
              <div>
                <div className="text-text-secondary text-xs uppercase mb-1">Launch Year</div>
                <div className="text-text-primary font-medium">{watch.launch_year}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Chart Panel */}
        <div className="lg:col-span-2 bg-bg-secondary border border-border-color rounded-xl p-6 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-display font-bold text-text-primary">Price History</h3>
            <div className="flex bg-bg-tertiary p-1 rounded-lg border border-border-color">
              {['1Y', '2Y', '3Y'].map(r => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-3 py-1 rounded text-sm font-medium ${
                    range === r ? 'bg-bg-secondary text-gold-500 shadow-sm' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex-1 min-h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={watch.price_history} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#C9A84C" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis 
                  dataKey="month" 
                  stroke="var(--text-secondary)" 
                  tick={{ fill: 'var(--text-secondary)' }} 
                  axisLine={false} 
                  tickLine={false}
                  tickFormatter={(val) => {
                    const [y, m] = val.split('-');
                    return `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][parseInt(m)-1]} '${y.slice(2)}`;
                  }}
                  minTickGap={30}
                />
                <YAxis 
                  domain={['auto', 'auto']} 
                  stroke="var(--text-secondary)" 
                  tick={{ fill: 'var(--text-secondary)' }} 
                  axisLine={false} 
                  tickLine={false} 
                  tickFormatter={(v) => `$${v/1000}k`} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)', borderRadius: '8px' }}
                  itemStyle={{ color: '#C9A84C' }}
                  formatter={(value: number) => [`$${Math.round(value).toLocaleString()}`, 'Price']}
                />
                <Area type="monotone" dataKey="price" stroke="#C9A84C" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

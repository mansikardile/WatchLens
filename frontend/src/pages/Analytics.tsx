import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Cell, PieChart, Pie } from 'recharts';
import { getBrandAnalytics, getOverview } from '../api/client';
import type { BrandAnalytics, OverviewStats } from '../types/watch';
import { Loader2 } from 'lucide-react';

const COLORS = ['#C9A84C', '#D8BD71', '#4CAF82', '#A88632', '#2A2A2A', '#E05C5C', '#5C7BE0'];

export const Analytics = () => {
  const [brands, setBrands] = useState<BrandAnalytics[]>([]);
  const [overview, setOverview] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [brandRes, overviewRes] = await Promise.all([
          getBrandAnalytics(),
          getOverview()
        ]);
        setBrands(brandRes.data.brands);
        setOverview(overviewRes.data);
      } catch (err) {
        console.error("Error fetching analytics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-gold-500">
        <Loader2 className="animate-spin mb-4" size={48} />
        <p className="text-text-secondary font-medium">Computing market statistics...</p>
      </div>
    );
  }

  const radarData = overview?.categories.map(c => ({
    subject: c.category,
    A: c.avg_growth_pct,
    fullMark: 100
  })) || [];

  const pieData = brands.map(b => ({
    name: b.brand,
    value: b.watch_count
  })).sort((a, b) => b.value - a.value).slice(0, 5);

  return (
    <div className="pb-12 h-full">
      <div className="mb-10">
        <h1 className="text-3xl font-display font-bold text-text-primary mb-2">Market Intelligence</h1>
        <p className="text-text-secondary max-w-2xl">
          Deep-dive into luxury watch performance metrics, brand authority, and category-wide price momentum.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Brand Performance */}
        <div className="bg-bg-secondary border border-border-color rounded-2xl p-8 shadow-sm">
          <h2 className="text-xl font-display font-bold text-text-primary mb-8">Brand Appreciation vs. Premium</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brands.slice(0, 8)} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} opacity={0.5} />
                <XAxis dataKey="brand" stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="var(--text-secondary)" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                <Tooltip 
                  cursor={{ fill: 'var(--bg-tertiary)', opacity: 0.4 }}
                  contentStyle={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', color: 'var(--text-primary)', borderRadius: '12px' }}
                />
                <Legend wrapperStyle={{ paddingTop: '30px' }} />
                <Bar dataKey="avg_premium_pct" name="Avg Market Premium %" fill="#C9A84C" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avg_growth_pct" name="Avg 6M Growth %" fill="#4CAF82" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Radar */}
        <div className="bg-bg-secondary border border-border-color rounded-2xl p-8 shadow-sm">
          <h2 className="text-xl font-display font-bold text-text-primary mb-8">Category Momentum Index</h2>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="var(--border-color)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 12, fontWeight: 500 }} />
                <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={{ fill: 'var(--text-secondary)', fontSize: 10 }} />
                <Radar name="Growth Velocity" dataKey="A" stroke="#C9A84C" fill="#C9A84C" fillOpacity={0.4} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', borderRadius: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Market Share */}
        <div className="bg-bg-secondary border border-border-color rounded-2xl p-8 shadow-sm lg:col-span-2">
          <h2 className="text-xl font-display font-bold text-text-primary mb-8">Inventory Distribution by Brand</h2>
          <div className="h-[350px] flex flex-col md:flex-row items-center">
            <div className="flex-1 w-full h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-tertiary)', borderColor: 'var(--border-color)', borderRadius: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 w-full flex flex-col justify-center gap-5 md:pl-12 mt-8 md:mt-0">
              {pieData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-4">
                  <div className="w-5 h-5 rounded-full shadow-inner" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <div className="text-text-primary font-bold text-lg">{entry.name}</div>
                  <div className="text-text-secondary ml-auto font-mono">{entry.value} refs</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

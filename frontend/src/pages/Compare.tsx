import { useWatchStore } from '../store/useWatchStore';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { analyzeComparison } from '../api/client';
import ReactMarkdown from 'react-markdown';

export const Compare = () => {
  const { compareList, removeFromCompare } = useWatchStore();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDetailed, setIsDetailed] = useState(false);

  const handleAIAnalysis = async (detailedMode = isDetailed) => {
    setLoading(true);
    setAnalysis(null);
    try {
      // Map data for Gemini
      const data = compareList.map(w => ({
        name: w.name,
        brand: w.brand,
        current_price: w.current_price,
        retail_price: w.retail_price,
        premium_pct: w.premium_pct,
        category: w.category,
        growth_pct_1y: 0 // Placeholder
      }));
      
      const response = await analyzeComparison(data, detailedMode);
      setAnalysis(response.data.analysis);
    } catch (err) {
      console.error("AI Analysis failed", err);
      alert("Failed to reach the AI Analyst. Please check your API key.");
    } finally {
      setLoading(false);
    }
  };

  if (compareList.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <h1 className="text-3xl font-display font-bold text-text-primary mb-4">Compare Watches</h1>
        <p className="text-text-secondary mb-8">You haven't added any watches to compare yet.</p>
        <Link to="/search" className="bg-gold-500 hover:bg-gold-400 text-bg-primary px-6 py-3 rounded-lg font-medium transition-colors">
          Go to Search
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-12 h-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-text-primary mb-2">Compare Watches</h1>
          <p className="text-text-secondary">Side-by-side analysis of up to 3 timepieces.</p>
        </div>
        
        {compareList.length >= 2 && (
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className="relative">
                <input 
                  type="checkbox" 
                  className="sr-only" 
                  checked={isDetailed}
                  onChange={(e) => setIsDetailed(e.target.checked)}
                />
                <div className={`block w-10 h-6 rounded-full transition-colors ${isDetailed ? 'bg-gold-500' : 'bg-bg-tertiary'}`}></div>
                <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${isDetailed ? 'translate-x-4' : ''}`}></div>
              </div>
              <span className="text-sm font-bold text-text-secondary group-hover:text-gold-500 transition-colors">Detailed Mode</span>
            </label>

            <button 
              onClick={() => handleAIAnalysis()}
              disabled={loading}
              className="flex items-center gap-2 bg-bg-secondary border border-gold-500/50 text-gold-500 px-6 py-2.5 rounded-lg font-bold hover:bg-gold-500 hover:text-bg-primary transition-all shadow-lg shadow-gold-500/10 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
              Ask AI Market Analyst
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-6 overflow-x-auto pb-8 snap-x">
        {compareList.map((watch) => (
          <div key={watch.id} className="min-w-[300px] flex-1 bg-bg-secondary border border-border-color rounded-xl overflow-hidden relative snap-start">
            <button 
              onClick={() => removeFromCompare(watch.id)}
              className="absolute top-4 right-4 p-1.5 bg-bg-tertiary hover:bg-danger text-text-secondary hover:text-white rounded-full transition-colors z-10"
            >
              <X size={16} />
            </button>
            
            <div className="p-6 border-b border-border-color">
              <div className="mb-2">
                <span className="text-xs font-bold bg-bg-tertiary text-text-primary px-2 py-1 rounded">
                  {watch.brand}
                </span>
              </div>
              <h3 className="text-xl font-display font-bold text-text-primary mb-1">{watch.name}</h3>
              <p className="text-sm text-text-secondary">{watch.reference}</p>
            </div>
            
            <div className="p-6 space-y-6">
              {watch.image_url && (
                <div className="aspect-video rounded-lg overflow-hidden bg-bg-tertiary">
                  <img src={watch.image_url} alt={watch.name} className="w-full h-full object-cover" />
                </div>
              )}

              <div>
                <div className="text-sm text-text-secondary mb-1">Current Market Price</div>
                <div className="text-2xl font-medium text-text-primary">${watch.current_price.toLocaleString()}</div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-border-color">
                  <span className="text-text-secondary text-sm">Retail Price</span>
                  <span className="text-text-primary font-medium">${watch.retail_price.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border-color">
                  <span className="text-text-secondary text-sm">Market Premium</span>
                  <span className={`font-medium ${watch.premium_pct >= 0 ? 'text-success' : 'text-danger'}`}>
                    {watch.premium_pct >= 0 ? '+' : ''}{watch.premium_pct.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border-color">
                  <span className="text-text-secondary text-sm">Category</span>
                  <span className="text-text-primary font-medium">{watch.category}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-text-secondary text-sm">Year</span>
                  <span className="text-text-primary font-medium">{watch.launch_year}</span>
                </div>
              </div>
              
              <Link to={`/watch/${watch.id}`} className="block w-full py-2 border border-gold-500 text-gold-500 text-center rounded-lg hover:bg-gold-500 hover:text-bg-primary transition-colors font-medium">
                View Full Details
              </Link>
            </div>
          </div>
        ))}
        
        {compareList.length < 3 && (
          <Link to="/search" className="min-w-[300px] flex-1 border-2 border-dashed border-border-color rounded-xl flex flex-col items-center justify-center text-text-secondary hover:text-gold-500 hover:border-gold-500 transition-colors p-12">
            <div className="w-12 h-12 rounded-full bg-bg-tertiary flex items-center justify-center mb-4">
              <span className="text-2xl">+</span>
            </div>
            <span className="font-medium">Add Watch to Compare</span>
          </Link>
        )}
      </div>

      {analysis && (
        <div className="mt-8 bg-bg-secondary border border-gold-500/30 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Sparkles size={120} className="text-gold-500" />
          </div>
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-gold-500/20 p-2 rounded-lg">
              <Sparkles className="text-gold-500" size={24} />
            </div>
            <h2 className="text-2xl font-display font-bold text-text-primary">AI Market Analysis</h2>
          </div>
          <div className="prose prose-invert prose-gold max-w-none prose-p:text-text-secondary prose-headings:text-text-primary prose-strong:text-gold-500">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
};

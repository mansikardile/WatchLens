import { useState, useEffect, useCallback } from 'react';
import { WatchCard } from '../components/cards/WatchCard';
import { useWatchStore } from '../store/useWatchStore';
import { SlidersHorizontal, Loader2 } from 'lucide-react';
import type { WatchSummary } from '../types/watch';
import { searchWatches } from '../api/client';

const BRANDS = [
  'Rolex', 'Patek Philippe', 'Audemars Piguet', 'Richard Mille', 
  'Vacheron Constantin', 'A. Lange & Söhne', 'FP Journe', 'Jacob & Co',
  'H. Moser & Cie', 'Zenith', 'Breguet', 'Grand Seiko', 'Tudor',
  'Girard-Perregaux', 'Bulgari', 'Ulysse Nardin', 'Omega', 'Breitling', 
  'IWC', 'Jaeger-LeCoultre', 'Panerai', 'TAG Heuer', 'Hublot', 'Cartier'
];

const CATEGORIES = ['Diver', 'Sport', 'Chronograph', 'Dress', 'Pilot', 'GMT', 'Tourbillon', 'Grand Complication', 'Minute Repeater', 'Skeleton'];

export const Search = () => {
  const { searchQuery } = useWatchStore();
  const [results, setResults] = useState<WatchSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sortOption, setSortOption] = useState('relevance');
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const response = await searchWatches({
        q: searchQuery,
        brand: selectedBrands.join(','),
        category: selectedCategories.join(','),
        sort_by: sortOption,
        page: page,
        limit: 12
      });
      setResults(response.data.results);
      setTotal(response.data.total);
    } catch (error) {
      console.error("Failed to fetch watches:", error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedBrands, selectedCategories, sortOption, page]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedBrands, selectedCategories, sortOption]);

  const toggleBrand = (brand: string) => {
    setSelectedBrands(prev => 
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );
  };

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  return (
    <div className="flex gap-8 pb-12 h-full">
      {/* Filter Sidebar */}
      <div className="w-64 shrink-0 hidden lg:block">
        <div className="flex items-center gap-2 mb-6 text-text-primary">
          <SlidersHorizontal size={20} />
          <h2 className="text-xl font-display font-bold">Filters</h2>
        </div>
        
        <div className="space-y-8">
          <div>
            <h3 className="text-sm font-bold text-text-secondary uppercase mb-4 tracking-wider">Brand</h3>
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
              {BRANDS.map(brand => (
                <label key={brand} className="flex items-center gap-3 text-text-primary cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={selectedBrands.includes(brand)}
                    onChange={() => toggleBrand(brand)}
                    className="w-4 h-4 rounded border-border-color bg-bg-secondary text-gold-500 focus:ring-gold-500 transition-colors" 
                  />
                  <span className="group-hover:text-gold-500 transition-colors">{brand}</span>
                </label>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-bold text-text-secondary uppercase mb-4 tracking-wider">Category</h3>
            <div className="space-y-2.5">
              {CATEGORIES.map(cat => (
                <label key={cat} className="flex items-center gap-3 text-text-primary cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={selectedCategories.includes(cat)}
                    onChange={() => toggleCategory(cat)}
                    className="w-4 h-4 rounded border-border-color bg-bg-secondary text-gold-500 focus:ring-gold-500 transition-colors" 
                  />
                  <span className="group-hover:text-gold-500 transition-colors">{cat}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Results Area */}
      <div className="flex-1">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-text-primary mb-1">
              {searchQuery ? `Search: "${searchQuery}"` : 'Market Explorer'}
            </h1>
            <p className="text-text-secondary">
              {loading ? 'Searching...' : `${total} results found`}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-sm text-text-secondary">Sort by:</span>
            <select 
              value={sortOption}
              onChange={e => setSortOption(e.target.value)}
              className="bg-bg-secondary border border-border-color text-text-primary rounded-lg px-4 py-2.5 outline-none focus:border-gold-500 appearance-none cursor-pointer min-w-[180px]"
            >
              <option value="relevance">Relevance</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="premium_desc">Highest Premium</option>
              <option value="name">Alphabetical (A-Z)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 text-gold-500">
            <Loader2 className="animate-spin mb-4" size={48} />
            <p className="text-text-secondary font-medium">Curating timepieces...</p>
          </div>
        ) : results.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {results.map(watch => (
                <WatchCard key={watch.id} watch={watch} />
              ))}
            </div>
            
            {total > results.length && (
              <div className="mt-12 flex justify-center items-center gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="px-4 h-10 rounded-lg border border-border-color text-text-secondary hover:border-gold-500 hover:text-gold-500 disabled:opacity-30 disabled:hover:border-border-color disabled:hover:text-text-secondary transition-all"
                >
                  Prev
                </button>

                {Array.from({ length: Math.min(7, Math.ceil(total / 12)) }).map((_, i) => {
                  // Show pages around the current page
                  const totalPages = Math.ceil(total / 12);
                  let pageNum = i + 1;
                  
                  if (totalPages > 7) {
                    if (page > 4) pageNum = page - 3 + i;
                    if (pageNum > totalPages) return null;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-10 h-10 rounded-lg border transition-all ${
                        page === pageNum 
                          ? 'bg-gold-500 border-gold-500 text-bg-primary font-bold' 
                          : 'border-border-color text-text-secondary hover:border-gold-500 hover:text-gold-500'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  disabled={page >= Math.ceil(total / 12)}
                  onClick={() => setPage(p => p + 1)}
                  className="px-4 h-10 rounded-lg border border-border-color text-text-secondary hover:border-gold-500 hover:text-gold-500 disabled:opacity-30 disabled:hover:border-border-color disabled:hover:text-text-secondary transition-all"
                >
                  Next
                </button>
                
                <span className="ml-4 text-sm text-text-secondary">
                  Page {page} of {Math.ceil(total / 12)}
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="py-24 text-center bg-bg-secondary border border-border-color border-dashed rounded-2xl">
            <p className="text-xl text-text-primary font-medium mb-2">No timepieces found</p>
            <p className="text-text-secondary">Try adjusting your filters or search query.</p>
            <button 
              onClick={() => {
                setSelectedBrands([]);
                setSelectedCategories([]);
                setSortOption('relevance');
              }}
              className="mt-6 text-gold-500 hover:underline font-medium"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

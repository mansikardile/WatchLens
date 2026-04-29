import { Search as SearchIcon, Sun, Moon } from 'lucide-react';
import { useWatchStore } from '../../store/useWatchStore';
import { useNavigate } from 'react-router-dom';

export const TopBar = () => {
  const { searchQuery, setSearchQuery, theme, toggleTheme } = useWatchStore();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="h-20 bg-bg-primary border-b border-border-color flex items-center justify-between px-8 sticky top-0 z-10">
      <form onSubmit={handleSearch} className="relative w-96">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Search by brand or reference..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-bg-secondary border border-border-color rounded-full py-2 pl-10 pr-4 text-text-primary focus:outline-none focus:border-gold-500 transition-colors"
        />
      </form>
      <div className="flex items-center gap-4">
        <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-bg-tertiary text-text-secondary transition-colors">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        <div className="w-10 h-10 rounded-full bg-bg-secondary flex items-center justify-center border border-border-color">
          <span className="font-display font-bold text-gold-500">WL</span>
        </div>
      </div>
    </header>
  );
};

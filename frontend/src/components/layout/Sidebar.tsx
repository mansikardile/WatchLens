import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Search, TrendingUp, BarChart2, Layers, LogOut, User, Bell, Brain } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useState, useEffect } from 'react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: Home },
  { path: '/search', label: 'Search & Browse', icon: Search },
  { path: '/trending', label: 'Trending', icon: TrendingUp },
  { path: '/compare', label: 'Compare', icon: Layers },
  { path: '/analytics', label: 'Analytics', icon: BarChart2 },
  { path: '/predict', label: 'AI Predictor', icon: Brain },
];

export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <div className="w-64 bg-bg-secondary border-r border-border-color h-screen flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6">
        <h1 className="text-2xl font-display font-bold text-text-primary tracking-wide">
          WATCH<span className="text-gold-500">LENS</span>
        </h1>
      </div>
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map(({ path, label, icon: Icon }) => {
          const isActive = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-bg-tertiary text-gold-500' 
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{label}</span>
            </Link>
          );
        })}
        
        {user && (
          <Link
            to="/tracked"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              location.pathname === '/tracked' 
                ? 'bg-bg-tertiary text-gold-500' 
                : 'text-text-secondary hover:text-text-primary hover:bg-bg-tertiary'
            }`}
          >
            <Bell size={20} />
            <span className="font-medium">Price Alerts</span>
          </Link>
        )}
      </nav>

      <div className="p-4 border-t border-border-color">
        {user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-4 py-2">
              <div className="w-8 h-8 rounded-full bg-gold-500/20 flex items-center justify-center text-gold-500">
                <User size={18} />
              </div>
              <div className="flex-1 truncate">
                <div className="text-sm font-bold text-text-primary truncate">{user.email?.split('@')[0]}</div>
                <div className="text-[10px] text-text-secondary truncate">Active Investor</div>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-danger hover:bg-danger/10 transition-colors"
            >
              <LogOut size={20} />
              <span className="font-medium">Sign Out</span>
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gold-500 text-bg-primary hover:bg-gold-400 transition-colors font-bold"
          >
            <User size={20} />
            <span>Sign In</span>
          </Link>
        )}
        <div className="text-[10px] text-text-secondary text-center mt-4 uppercase tracking-widest opacity-50">
          &copy; 2026 WatchLens System
        </div>
      </div>
    </div>
  );
};

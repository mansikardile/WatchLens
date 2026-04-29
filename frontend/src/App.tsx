import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Search } from './pages/Search';
import { Trending } from './pages/Trending';
import { Compare } from './pages/Compare';
import { Analytics } from './pages/Analytics';
import { WatchDetail } from './pages/WatchDetail';
import { Prediction } from './pages/Prediction';
import { Login } from './pages/Login';
import { supabase } from './lib/supabase';
import { useState, useEffect } from 'react';

import { TrackedWatches } from './pages/TrackedWatches';

function App() {
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    document.documentElement.classList.add('dark');
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="search" element={<Search />} />
          <Route path="trending" element={<Trending />} />
          <Route path="compare" element={<Compare />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="tracked" element={<TrackedWatches />} />
          <Route path="predict" element={<Prediction />} />
          <Route path="watch/:id" element={<WatchDetail />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

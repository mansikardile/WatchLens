import { useState, useEffect } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell, Legend,
} from 'recharts';
import { Brain, TrendingUp, TrendingDown, Minus, RefreshCw, Activity, Target, Zap, Sparkles, ChevronDown } from 'lucide-react';
import { predictApi } from '../api/predict';
import { aiApi } from '../api/ai';
import type { WatchPrediction, MarketForecast, ModelMetrics } from '../api/predict';

const SIGNAL_STYLE: Record<string, { color: string; bg: string; icon: JSX.Element }> = {
  BUY:  { color: 'var(--success)', bg: 'rgba(34,197,94,0.12)',  icon: <TrendingUp size={18}/> },
  SELL: { color: 'var(--danger)', bg: 'rgba(239,68,68,0.12)',  icon: <TrendingDown size={18}/> },
  HOLD: { color: 'var(--gold-600)', bg: 'rgba(234,179,8,0.12)',  icon: <Minus size={18}/> },
};

const fmt = (v: number) => '$' + v.toLocaleString('en-US', { maximumFractionDigits: 0 });
const pct = (v: number) => (v >= 0 ? '+' : '') + v.toFixed(2) + '%';

export const Prediction = () => {
  const [watches, setWatches] = useState<{ id: string; name: string; brand: string }[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [horizon, setHorizon] = useState(12);
  const [prediction, setPrediction] = useState<WatchPrediction | null>(null);
  const [market, setMarket] = useState<MarketForecast | null>(null);
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<'watch' | 'market' | 'model'>('watch');
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [marketSummary, setMarketSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isMarketSummarizing, setIsMarketSummarizing] = useState(false);

  // Load watch list + market + metrics once
  useEffect(() => {
    fetch('http://localhost:8000/api/search?limit=500')
      .then(r => r.json())
      .then(d => {
        const list = (d.results || []).map((w: any) => ({ id: w.id, name: w.name, brand: w.brand }));
        setWatches(list);
        if (list.length) setSelectedId(list[0].id);
      })
      .catch(() => {});

    predictApi.modelMetrics().then(setMetrics).catch(() => {});
    predictApi.marketForecast(6, 50).then(setMarket).catch(() => {});
  }, []);

  const runPrediction = () => {
    if (!selectedId) return;
    setLoading(true);
    predictApi.predictWatch(selectedId, horizon)
      .then(d => { setPrediction(d); setLoading(false); setAiSummary(null); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { if (selectedId) runPrediction(); }, [selectedId, horizon]);

  const chartData = prediction
    ? [
        { month: 'Now', price: prediction.current_price, lower: prediction.current_price, upper: prediction.current_price },
        ...prediction.predictions.map(p => ({ month: p.month.slice(2), price: p.price, lower: p.lower, upper: p.upper })),
      ]
    : [];

  const sig = prediction ? SIGNAL_STYLE[prediction.signal] : null;

  return (
    <div style={{ padding: '2rem', maxWidth: 1300, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <Brain size={28} color="var(--gold-500)" />
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            AI Price Predictor
          </h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          Ensemble ML model (GradientBoosting + RandomForest + Ridge) forecasting future watch valuations
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 12, marginBottom: '2rem' }}>
        <button onClick={() => setTab('watch')} style={{
          padding: '10px 24px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 14,
          background: tab === 'watch' ? 'var(--gold-500)' : 'var(--bg-tertiary)',
          color: tab === 'watch' ? '#000' : 'var(--text-secondary)',
          transition: 'all 0.2s', boxShadow: tab === 'watch' ? '0 4px 12px rgba(212,175,55,0.3)' : 'none'
        }}>
          Watch Forecast
        </button>
        <button onClick={() => setTab('market')} style={{
          padding: '10px 24px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 14,
          background: tab === 'market' ? 'var(--gold-500)' : 'var(--bg-tertiary)',
          color: tab === 'market' ? '#000' : 'var(--text-secondary)',
          transition: 'all 0.2s', boxShadow: tab === 'market' ? '0 4px 12px rgba(212,175,55,0.3)' : 'none'
        }}>
          Market Forecast
        </button>
        <button onClick={() => setTab('model')} style={{
          padding: '10px 24px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 14,
          background: tab === 'model' ? 'var(--gold-500)' : 'var(--bg-tertiary)',
          color: tab === 'model' ? '#000' : 'var(--text-secondary)',
          transition: 'all 0.2s', boxShadow: tab === 'model' ? '0 4px 12px rgba(212,175,55,0.3)' : 'none'
        }}>
          Model Metrics
        </button>
      </div>

      {/* ── WATCH FORECAST TAB ── */}
      {tab === 'watch' && (
        <div>
          {/* Controls */}
          <div style={{ display: 'flex', gap: 16, marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: 1, minWidth: 260 }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 6, display: 'block' }}>Select Watch</label>
              <select
                value={selectedId}
                onChange={e => setSelectedId(e.target.value)}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: 8,
                  background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)', fontSize: 14, outline: 'none',
                }}
              >
                {watches.map(w => (
                  <option key={w.id} value={w.id} style={{ background: 'var(--bg-secondary)' }}>
                    {w.brand} — {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 6, display: 'block' }}>Horizon</label>
              <select
                value={horizon}
                onChange={e => { setHorizon(+e.target.value); }}
                style={{
                  padding: '10px 14px', borderRadius: 8,
                  background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)', fontSize: 14, outline: 'none',
                }}
              >
                {[3, 6, 12, 18, 24].map(m => <option key={m} value={m} style={{ background: 'var(--bg-secondary)' }}>{m} months</option>)}
              </select>
            </div>
            <button
              onClick={runPrediction}
              disabled={loading}
              style={{
                padding: '10px 24px', borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700,
                background: 'var(--gold-500)', color: 'var(--bg-primary)', display: 'flex', alignItems: 'center', gap: 8,
                opacity: loading ? 0.6 : 1,
              }}
            >
              <RefreshCw size={16} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
              {loading ? 'Forecasting…' : 'Run Forecast'}
            </button>
          </div>

          {prediction && (
            <>
              {/* Signal Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: '1.5rem' }}>
                {[
                  { label: 'Signal', value: prediction.signal, color: sig!.color, bg: sig!.bg, icon: sig!.icon },
                  { label: 'Trend', value: prediction.trend.toUpperCase(), color: prediction.trend === 'bullish' ? 'var(--success)' : prediction.trend === 'bearish' ? 'var(--danger)' : 'var(--gold-600)', bg: 'rgba(100,100,100,0.1)', icon: <TrendingUp size={18}/> },
                  { label: `${horizon}M ROI`, value: pct(prediction.roi_pct), color: prediction.roi_pct >= 0 ? 'var(--success)' : 'var(--danger)', bg: 'rgba(100,100,100,0.1)', icon: <Target size={18}/> },
                  { label: 'Confidence', value: (prediction.confidence_score * 100).toFixed(1) + '%', color: 'var(--gold-500)', bg: 'rgba(212,175,55,0.1)', icon: <Activity size={18}/> },
                  { label: 'Current Price', value: fmt(prediction.current_price), color: 'var(--text-primary)', bg: 'rgba(100,100,100,0.1)', icon: <Zap size={18}/> },
                  { label: 'Target Price', value: fmt(prediction.predictions[prediction.predictions.length - 1]?.price ?? 0), color: 'var(--gold-500)', bg: 'rgba(212,175,55,0.1)', icon: <Target size={18}/> },
                ].map(c => (
                  <div key={c.label} style={{
                    background: c.bg, border: `1px solid ${c.color}33`,
                    borderRadius: 12, padding: '16px 20px',
                    backdropFilter: 'blur(8px)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: c.color, marginBottom: 8 }}>
                      {c.icon}
                      <span style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{c.label}</span>
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: c.color }}>{c.value}</div>
                  </div>
                ))}
              </div>

              {/* Forecast Chart */}
              <div style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                borderRadius: 16, padding: '1.5rem', marginBottom: '1.5rem',
              }}>
                <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: 16, marginTop: 0 }}>
                  Price Forecast — {prediction.watch_name}
                </h3>
                <ResponsiveContainer width="100%" height={320}>
                  <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="confBand" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.01} />
                      </linearGradient>
                      <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                    <YAxis 
                      domain={['auto', 'auto']} 
                      tickFormatter={v => '$' + (v/1000).toFixed(0)+'k'} 
                      tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} 
                      width={60}
                    />
                    <Tooltip
                      contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid #06B6D4', borderRadius: 8 }}
                      formatter={(v: any) => fmt(v)}
                    />
                    <Legend verticalAlign="top" height={36} iconType="circle" />
                    <Area type="monotone" dataKey="upper" stroke="none" fill="url(#confBand)" name="Upper 95%" isAnimationActive={false} />
                    <Area type="monotone" dataKey="lower" stroke="none" fill="var(--bg-primary)" name="Lower 95%" isAnimationActive={false} />
                    <Area type="monotone" dataKey="price" stroke="#06B6D4" strokeWidth={3} fill="url(#priceGrad)" dot={{ r: 4, fill: '#06B6D4', strokeWidth: 2, stroke: 'var(--bg-primary)' }} activeDot={{ r: 6, strokeWidth: 0 }} name="Forecast Price" isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
                <p style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 8, marginBottom: 0, textAlign: 'center' }}>
                  Shaded region = 95% confidence interval · Model: Voting Ensemble (GBR + RF + Ridge)
                </p>
              </div>

              {/* AI SUMMARY BOX */}
              <div style={{
                background: 'linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%)',
                borderRadius: 16, border: '1px solid rgba(212,175,55,0.2)', padding: '24px', marginBottom: '1.5rem',
                boxShadow: '0 8px 32px rgba(0,0,0,0.2)', position: 'relative', overflow: 'hidden'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, position: 'relative', zIndex: 2 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ background: 'var(--gold-500)', padding: 8, borderRadius: 10 }}>
                      <Brain size={20} color="var(--bg-primary)" />
                    </div>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>AI Market Analyst</h3>
                  </div>
                  
                  {!aiSummary && (
                    <button
                      onClick={async () => {
                        if (!prediction) return;
                        setIsSummarizing(true);
                        try {
                          const res = await aiApi.summarizePrediction(prediction);
                          setAiSummary(res.summary);
                        } catch (e) {
                          alert("AI Analyst is busy. Please try again in a moment.");
                        } finally {
                          setIsSummarizing(false);
                        }
                      }}
                      disabled={isSummarizing}
                      style={{
                        background: 'var(--gold-500)', border: 'none', borderRadius: 8, padding: '8px 20px',
                        color: '#000', fontWeight: 800, cursor: 'pointer',
                        display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s',
                        opacity: isSummarizing ? 0.7 : 1,
                        boxShadow: '0 4px 12px rgba(212,175,55,0.2)'
                      }}
                    >
                      {isSummarizing ? <RefreshCw size={16} style={{ animation: 'spin 2s linear infinite' }} /> : <Sparkles size={16} />}
                      {isSummarizing ? "Analyzing..." : "Explain Forecast"}
                    </button>
                  )}
                </div>

                {aiSummary ? (
                  <div style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: 14, position: 'relative', zIndex: 2 }}>
                    <div style={{ borderLeft: '3px solid var(--gold-500)', paddingLeft: 16 }}>
                      {aiSummary.split('\n').map((line, i) => (
                        <p key={i} style={{ marginBottom: 12 }}>
                          {line.startsWith('*') ? (
                            <span style={{ display: 'flex', gap: 8 }}>
                              <span style={{ color: 'var(--gold-500)', fontWeight: 'bold' }}>•</span>
                              <span>{line.replace(/^\*+\s*/, '')}</span>
                            </span>
                          ) : line}
                        </p>
                      ))}
                    </div>
                    <button 
                      onClick={() => setAiSummary(null)}
                      style={{ background: 'none', border: 'none', color: 'var(--gold-500)', cursor: 'pointer', fontSize: 12, fontWeight: 600, marginTop: 10, padding: 0 }}
                    >
                      Clear Analysis
                    </button>
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0, position: 'relative', zIndex: 2 }}>
                    Click "Explain Forecast" to have our AI analyst break down these charts into simple, actionable terms for your portfolio.
                  </p>
                )}
                
                {/* Decorative Glow */}
                <div style={{ position: 'absolute', top: -40, right: -40, width: 120, height: 120, background: 'var(--gold-500)', opacity: 0.05, borderRadius: '50%', filter: 'blur(40px)' }}></div>
              </div>

              {/* Prediction Table */}
              <div style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                borderRadius: 16, overflow: 'hidden',
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'rgba(212,175,55,0.08)' }}>
                      {['Month', 'Predicted Price', 'Lower (95%)', 'Upper (95%)', 'vs Current'].map(h => (
                        <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'var(--text-secondary)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {prediction.predictions.map((p, i) => {
                      const diff = ((p.price - prediction.current_price) / prediction.current_price) * 100;
                      return (
                        <tr key={i} style={{ borderTop: '1px solid var(--bg-tertiary)' }}>
                          <td style={{ padding: '10px 16px', color: 'var(--text-primary)', fontWeight: 600 }}>{p.month}</td>
                          <td style={{ padding: '10px 16px', color: 'var(--gold-500)', fontWeight: 700 }}>{fmt(p.price)}</td>
                          <td style={{ padding: '10px 16px', color: 'var(--text-secondary)' }}>{fmt(p.lower)}</td>
                          <td style={{ padding: '10px 16px', color: 'var(--text-secondary)' }}>{fmt(p.upper)}</td>
                          <td style={{ padding: '10px 16px', color: diff >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                            {pct(diff)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {!prediction && !loading && (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
              <Brain size={48} style={{ marginBottom: 16, opacity: 0.4 }} />
              <p>Select a watch and click Run Forecast</p>
            </div>
          )}
        </div>
      )}

      {/* ── MARKET FORECAST TAB ── */}
      {tab === 'market' && !market && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          <RefreshCw size={48} style={{ marginBottom: 16, animation: 'spin 1s linear infinite' }} />
          <p>Running market-wide ML simulation across watches... Please wait.</p>
        </div>
      )}
      {tab === 'market' && market && (
        <div>
          {/* Market Signal */}
          <div style={{
            display: 'flex', gap: 16, marginBottom: '1.5rem', flexWrap: 'wrap',
          }}>
            {[
              { label: 'Market Signal', value: market.market_signal, color: SIGNAL_STYLE[market.market_signal].color },
              { label: 'Avg Market ROI', value: pct(market.market_avg_roi_pct), color: market.market_avg_roi_pct >= 0 ? 'var(--success)' : 'var(--danger)' },
              { label: 'Horizon', value: `${market.horizon_months} months`, color: 'var(--gold-500)' },
            ].map(c => (
              <div key={c.label} style={{
                flex: 1, minWidth: 160, background: 'var(--bg-tertiary)',
                border: `1px solid ${c.color}33`, borderRadius: 12, padding: '20px 24px',
              }}>
                <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{c.label}</div>
                <div style={{ color: c.color, fontSize: '1.6rem', fontWeight: 800 }}>{c.value}</div>
              </div>
            ))}
          </div>

          {/* MARKET AI SUMMARY BOX */}
          <div style={{
            background: 'linear-gradient(135deg, var(--bg-tertiary) 0%, var(--bg-secondary) 100%)',
            borderRadius: 16, border: '1px solid rgba(212,175,55,0.2)', padding: '24px', marginBottom: '1.5rem',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)', position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, position: 'relative', zIndex: 2 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ background: 'var(--gold-500)', padding: 8, borderRadius: 10 }}>
                  <TrendingUp size={20} color="var(--bg-primary)" />
                </div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>Market Strategy Analysis</h3>
              </div>
              
              {!marketSummary && (
                <button
                  onClick={async () => {
                    setIsMarketSummarizing(true);
                    try {
                      const res = await aiApi.summarizeMarket(market);
                      setMarketSummary(res.summary);
                    } catch (e) {
                      alert("AI Analyst is busy. Please try again.");
                    } finally {
                      setIsMarketSummarizing(false);
                    }
                  }}
                  disabled={isMarketSummarizing}
                  style={{
                    background: 'var(--gold-500)', border: 'none', borderRadius: 8, padding: '8px 20px',
                    color: '#000', fontWeight: 800, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s',
                    opacity: isMarketSummarizing ? 0.7 : 1,
                    boxShadow: '0 4px 12px rgba(212,175,55,0.2)'
                  }}
                >
                  {isMarketSummarizing ? <RefreshCw size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  {isMarketSummarizing ? "Analyzing..." : "Explain Market State"}
                </button>
              )}
            </div>

            {marketSummary ? (
              <div style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: 14, position: 'relative', zIndex: 2 }}>
                <div style={{ borderLeft: '3px solid var(--gold-500)', paddingLeft: 16 }}>
                  {marketSummary.split('\n').map((line, i) => (
                    <p key={i} style={{ marginBottom: 12 }}>
                      {line.startsWith('*') ? (
                        <span style={{ display: 'flex', gap: 8 }}>
                          <span style={{ color: 'var(--gold-500)', fontWeight: 'bold' }}>•</span>
                          <span>{line.replace(/^\*+\s*/, '')}</span>
                        </span>
                      ) : line}
                    </p>
                  ))}
                </div>
                <button 
                  onClick={() => setMarketSummary(null)}
                  style={{ background: 'none', border: 'none', color: 'var(--gold-500)', cursor: 'pointer', fontSize: 12, fontWeight: 600, marginTop: 10, padding: 0 }}
                >
                  Clear Analysis
                </button>
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', margin: 0, position: 'relative', zIndex: 2 }}>
                Need a second opinion? Click "Explain Market State" for an AI-generated deep dive into current luxury watch trends.
              </p>
            )}
            
            {/* Decorative Glow */}
            <div style={{ position: 'absolute', top: -40, right: -40, width: 120, height: 120, background: 'var(--gold-500)', opacity: 0.05, borderRadius: '50%', filter: 'blur(40px)' }}></div>
          </div>

          {/* Brand Forecasts Chart */}
          <div style={{
            background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
            borderRadius: 16, padding: '1.5rem', marginBottom: '1.5rem',
          }}>
            <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: 16, marginTop: 0 }}>Brand ROI Forecast</h3>
            <ResponsiveContainer width="100%" height={Math.max(300, market.brand_forecasts.length * 40)}>
              <BarChart data={market.brand_forecasts} layout="vertical" margin={{ left: 10, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis type="number" tickFormatter={v => pct(v)} tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <YAxis type="category" dataKey="brand" tick={{ fill: 'var(--text-primary)', fontSize: 11 }} width={130} interval={0} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--gold-500)', borderRadius: 8 }}
                  formatter={(v: any) => pct(v)}
                />
                <Bar dataKey="avg_roi_pct" name="Avg ROI %" radius={[0, 4, 4, 0]}>
                  {market.brand_forecasts.map((entry, i) => (
                    <Cell key={i} fill={entry.avg_roi_pct >= 0 ? 'var(--success)' : 'var(--danger)'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Category Forecasts */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12,
          }}>
            {market.category_forecasts.map(c => (
              <div key={c.category} style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                borderRadius: 12, padding: '16px 20px',
              }}>
                <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginBottom: 6 }}>{c.category}</div>
                <div style={{ color: c.avg_roi_pct >= 0 ? 'var(--success)' : 'var(--danger)', fontSize: '1.3rem', fontWeight: 700 }}>
                  {pct(c.avg_roi_pct)}
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginTop: 4 }}>{c.watch_count} watches</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── MODEL METRICS TAB ── */}
      {tab === 'model' && !metrics && (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
          <RefreshCw size={48} style={{ marginBottom: 16, animation: 'spin 1s linear infinite' }} />
          <p>Loading model evaluation metrics...</p>
        </div>
      )}
      {tab === 'model' && metrics && (
        <div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: '1.5rem',
          }}>
            {[
              { label: 'Model Type', value: metrics.model_type, color: 'var(--gold-500)' },
              { label: 'Training Samples', value: metrics.n_samples.toLocaleString(), color: 'var(--text-primary)' },
              { label: 'Features', value: metrics.n_features.toString(), color: 'var(--text-primary)' },
              { label: 'Train R²', value: metrics.train_r2.toFixed(4), color: 'var(--success)' },
              { label: 'CV R² (5-fold)', value: `${metrics.cv_r2_mean.toFixed(4)} ± ${metrics.cv_r2_std.toFixed(4)}`, color: 'var(--success)' },
              { label: 'Train MAE', value: fmt(metrics.train_mae), color: 'var(--text-primary)' },
              { label: 'CV MAE', value: `${fmt(metrics.cv_mae_mean)} ± ${fmt(metrics.cv_mae_std)}`, color: 'var(--text-primary)' },
              { label: 'Train MAPE', value: metrics.train_mape_pct.toFixed(2) + '%', color: 'var(--gold-600)' },
              { label: 'Train RMSE', value: fmt(metrics.train_rmse), color: 'var(--text-primary)' },
              { label: 'Train Time', value: metrics.train_time_sec + 's', color: 'var(--text-secondary)' },
              { label: 'Trained At', value: metrics.trained_at.replace('T', ' ').replace('Z', ''), color: 'var(--text-secondary)' },
            ].map(c => (
              <div key={c.label} style={{
                background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                borderRadius: 12, padding: '16px 20px',
              }}>
                <div style={{ color: 'var(--text-secondary)', fontSize: 12, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{c.label}</div>
                <div style={{ color: c.color, fontSize: '1rem', fontWeight: 700 }}>{c.value}</div>
              </div>
            ))}
          </div>

          <div style={{
            background: 'rgba(212,175,55,0.06)', border: '1px solid var(--border-color)',
            borderRadius: 16, padding: '1.5rem',
          }}>
            <h3 style={{ color: 'var(--gold-500)', fontWeight: 700, marginTop: 0, marginBottom: 8 }}>How the Model Works</h3>
            <ul style={{ color: 'var(--text-secondary)', lineHeight: 1.8, paddingLeft: 20, margin: 0 }}>
              <li><strong style={{ color: 'var(--text-primary)' }}>24 engineered features</strong>: time encodings, price lags (1–3M), rolling mean/std (3M & 6M), momentum, brand prestige score, category & material encodings.</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Voting Ensemble</strong>: GradientBoosting (weight 3) + RandomForest (weight 2) + Ridge (weight 1).</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Autoregressive forecasting</strong>: each predicted price is fed back as input for subsequent months.</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Confidence intervals</strong>: 95% bands widen with forecast horizon using historical residual std.</li>
              <li><strong style={{ color: 'var(--text-primary)' }}>Signals</strong>: BUY if projected ROI &gt; 5% &amp; bullish trend; SELL if ROI &lt; −3% or bearish; HOLD otherwise.</li>
            </ul>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        select option { background: var(--bg-secondary); color: var(--text-primary); }
      `}</style>
    </div>
  );
};

import re

with open("src/pages/Prediction.tsx", "r", encoding="utf-8") as f:
    content = f.read()

replacements = [
    ("#f1f5f9", "var(--text-primary)"),
    ("#94a3b8", "var(--text-secondary)"),
    ("#64748b", "var(--text-secondary)"),
    ("#0f172a", "var(--bg-primary)"),
    ("#1e293b", "var(--bg-secondary)"),
    ("rgba(255,255,255,0.06)", "var(--bg-tertiary)"),
    ("rgba(255,255,255,0.03)", "var(--bg-secondary)"),
    ("rgba(255,255,255,0.08)", "var(--border-color)"),
    ("rgba(255,255,255,0.04)", "var(--bg-tertiary)"),
    ("rgba(255,255,255,0.05)", "var(--border-color)"),
    ("rgba(212,175,55,0.3)", "var(--border-color)"),
    ("rgba(212,175,55,0.15)", "var(--border-color)"),
    ("rgba(212,175,55,0.2)", "var(--border-color)"),
    ("#d4af37", "var(--gold-500)"),
    ("#22c55e", "var(--success)"),
    ("#ef4444", "var(--danger)"),
    ("#eab308", "var(--gold-600)"),
    ("🎯 Watch Forecast", "Watch Forecast"),
    ("📊 Market Forecast", "Market Forecast"),
    ("🧠 Model Metrics", "Model Metrics"),
    ("📐 How the Model Works", "How the Model Works")
]

for old, new in replacements:
    content = content.replace(old, new)

with open("src/pages/Prediction.tsx", "w", encoding="utf-8") as f:
    f.write(content)

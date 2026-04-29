from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import site
import sys

# Ensure user-installed packages are visible
sys.path.append(site.getusersitepackages())

from engine.data_loader import data_loader
from routers import search, watch, trending, analytics, cache, ai, predict
import asyncio
import random

app = FastAPI(title="WatchLens API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    data_loader.load()
    asyncio.create_task(price_engine())
    # Warm up ML model asynchronously (trains if not yet trained)
    import asyncio as _asyncio
    _asyncio.create_task(_warmup_ml())

async def _warmup_ml():
    """Train / load the ML model in background at startup."""
    import asyncio as _asyncio
    loop = _asyncio.get_event_loop()
    await loop.run_in_executor(None, _load_ml)

def _load_ml():
    try:
        from ml.predictor import prediction_engine
        prediction_engine._ensure_loaded()
        print("ML price prediction model loaded.")
    except Exception as e:
        print(f"ML warm-up failed: {e}")

from lib.supabase_client import supabase_client

async def price_engine():
    """Simulates live market price fluctuations and checks for alerts"""
    pulse_count = 0
    while True:
        await asyncio.sleep(5) # Update every 5 seconds
        if not data_loader.watches:
            continue
            
        # Pick 3 random watches to update
        watch_ids = list(data_loader.watches.keys())
        to_update = random.sample(watch_ids, min(3, len(watch_ids)))
        
        updated_watches = []
        for wid in to_update:
            watch = data_loader.watches[wid]
            old_price = watch.price_history[-1].price
            
            # Fluctuate price by -0.5% to +0.8%
            change = 1 + random.uniform(-0.005, 0.008)
            new_price = round(old_price * change, 2)
            
            data_loader.update_watch_price(wid, new_price)
            
            # Check for price drops for alerts
            if new_price < old_price:
                updated_watches.append({"id": wid, "new_price": new_price, "old_price": old_price})
            
        # Alert Engine: Check Supabase for users tracking these watches
        if updated_watches:
            for uw in updated_watches:
                try:
                    # Query watchlist for this watch_id
                    res = supabase_client.from_("watchlist").select("user_id").eq("watch_id", uw["id"]).execute()
                    if res.data:
                        for entry in res.data:
                            print(f"🚨 ALERT: Price drop for {uw['id']}! User {entry['user_id']} notified.")
                            # Here you would trigger an email via SendGrid, SES, or Supabase Edge Functions
                except Exception as e:
                    print(f"Alert Engine Error: {e}")

        pulse_count += 1
        # Persistence: Save to disk every 12 pulses (approx 1 minute)
        if pulse_count >= 12:
            data_loader.save_to_disk()
            pulse_count = 0

app.include_router(search.router, prefix="/api")
app.include_router(watch.router, prefix="/api")
app.include_router(trending.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(cache.router, prefix="/api")
app.include_router(ai.router, prefix="/api")
app.include_router(predict.router, prefix="/api")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

import os
import json
import random
import pandas as pd
import kagglehub
from datetime import datetime
from dateutil.relativedelta import relativedelta

# Configuration
DATASET_NAME = "mathewkouch/a-dataset-of-watches"
OUTPUT_FILE = os.path.join("backend", "data", "watches.json")

def generate_price_history(current_price, brand, months=36):
    # Determine trend based on brand
    appreciating_brands = ["Rolex", "Patek Philippe", "Audemars Piguet", "Vacheron Constantin"]
    is_premium = any(b in brand for b in appreciating_brands)
    
    monthly_trend = random.uniform(0.005, 0.015) if is_premium else random.uniform(-0.002, 0.005)
    volatility = 0.02 if is_premium else 0.015
    
    history = []
    end_date = datetime(2026, 4, 1)
    
    # Reverse engineer history from current price
    temp_price = current_price
    prices = []
    for i in range(months):
        prices.append(temp_price)
        # Move back in time: divide by trend + noise
        change = 1 + monthly_trend + random.gauss(0, volatility)
        temp_price = temp_price / change
        
    prices.reverse()
    
    for i in range(months):
        month_str = (end_date - relativedelta(months=(months-1-i))).strftime("%Y-%m")
        history.append({"month": month_str, "price": round(prices[i], 2)})
        
    return history

def get_smart_image_url(category):
    # Verified watch images provided by the user
    WATCH_IMAGES = [
        "https://plus.unsplash.com/premium_photo-1682125779534-76c5debea767?q=80&w=800",
        "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?q=80&w=800",
        "https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=800",
        "http://images.unsplash.com/photo-1622434641406-a158123450f9?q=80&w=800",
        "https://images.unsplash.com/photo-1620625515032-6ed0c1790c75?q=80&w=800",
        "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=800"
    ]
    return random.choice(WATCH_IMAGES)

def sync():
    print(f"Fetching metadata from {DATASET_NAME}...")
    try:
        # 1. Generate the original 500 mock watches first to keep the filters working
        BRANDS = ["Rolex", "Patek Philippe", "Audemars Piguet", "Omega", "Breitling", "IWC", "Jaeger-LeCoultre", "Panerai", "TAG Heuer", "Hublot", "Vacheron Constantin", "Cartier"]
        CATEGORIES = ["Diver", "Dress", "Chronograph", "Pilot", "Sport", "GMT"]
        
        watches = []
        print("Generating original mock watches...")
        for i in range(500):
            brand = random.choice(BRANDS)
            price = random.randint(5000, 50000)
            watch_id = f"M{i:04d}"
            row_category = random.choice(CATEGORIES)
            history = generate_price_history(price, brand)
            
            watches.append({
                "id": watch_id,
                "name": f"{brand} Heritage Model {i}",
                "brand": brand,
                "reference": f"{random.randint(1000, 9999)}M",
                "category": row_category,
                "material": "Stainless Steel",
                "retail_price": round(price * 0.8, 2),
                "launch_year": random.randint(2010, 2024),
                "limited_edition": random.random() < 0.15,
                "image_url": get_smart_image_url(row_category),
                "price_history": history
            })

        # 2. Add the 2,553 real watches from Kaggle
        dataset_path = kagglehub.dataset_download(DATASET_NAME)
        csv_path = None
        for root, dirs, files in os.walk(dataset_path):
            if "metadata.csv" in files:
                csv_path = os.path.join(root, "metadata.csv")
                break
        
        if csv_path:
            df = pd.read_csv(csv_path)
            print(f"Adding {len(df)} real watches from Kaggle...")
            for i, row in df.iterrows():
                brand = str(row.get('brand', 'Unknown'))
                name = str(row.get('name', f"Model {i}"))
                price_raw = row.get('price', 0)
                
                try:
                    price = float(str(price_raw).replace('$', '').replace(',', ''))
                except: price = random.randint(1000, 10000)

                row_category = random.choice(CATEGORIES)
                history = generate_price_history(price, brand)
                
                watches.append({
                    "id": f"W{i:04d}",
                    "name": name,
                    "brand": brand,
                    "reference": f"{random.randint(1000, 9999)}REF",
                    "category": row_category,
                    "material": "Mixed Materials",
                    "retail_price": round(price * 0.7, 2),
                    "launch_year": random.randint(2015, 2023),
                    "limited_edition": random.random() < 0.05,
                    "image_url": get_smart_image_url(row_category),
                    "price_history": history
                })

        # Save the combined dataset (approx 3,053 watches)
        os.makedirs(os.path.dirname(OUTPUT_FILE), exist_ok=True)
        with open(OUTPUT_FILE, "w") as f:
            json.dump(watches, f, indent=2)
            
        print(f"Successfully integrated {len(watches)} watches (Mock + Kaggle) into {OUTPUT_FILE}")
        
    except Exception as e:
        print(f"Error during sync: {e}")

if __name__ == "__main__":
    sync()

import json
from models.watch import Watch, PricePoint
from data_structures.bplus_tree import BPlusTree
from data_structures.segment_tree import SegmentTree
from data_structures.max_heap import MaxHeap, WatchScore
from data_structures.splay_tree import SplayTree

class DataLoader:
    def __init__(self, filepath: str):
        self.filepath = filepath
        self.watches: dict[str, Watch] = {}
        self.bplus_tree = BPlusTree()
        self.segment_trees: dict[str, SegmentTree] = {}
        self.max_heap = MaxHeap()
        self.splay_tree = SplayTree()

    def load(self):
        try:
            with open(self.filepath, "r") as f:
                data = json.load(f)
        except Exception as e:
            print(f"Error loading {self.filepath}: {e}")
            return
            
        scores = []
        for w_dict in data:
            price_history = [PricePoint(**p) for p in w_dict["price_history"]]
            w_dict["price_history"] = price_history
            watch = Watch(**w_dict)
            self.watches[watch.id] = watch
            
            # Insert into B+ Tree
            key = f"{watch.brand}::{watch.name}".lower()
            self.bplus_tree.insert(key, watch)
            
            # Create Segment Tree
            prices = [p.price for p in watch.price_history]
            self.segment_trees[watch.id] = SegmentTree(prices)
            
            # Create WatchScore for Max-Heap
            current_price = prices[-1] if prices else 0
            price_6m_ago = prices[-7] if len(prices) >= 7 else prices[0]
            growth_pct = ((current_price - price_6m_ago) / price_6m_ago) * 100 if price_6m_ago else 0
            
            # Simplified score formula
            score = WatchScore(
                watch_id=watch.id,
                watch_name=watch.name,
                brand=watch.brand,
                growth_score=growth_pct,
                current_price=current_price,
                price_6m_ago=price_6m_ago,
                sparkline=prices[-12:] if len(prices) >= 12 else prices
            )
            scores.append(score)
            
        self.max_heap.build_from_list(scores)
        
        # Seed Splay Tree with top 5 watches for initial "Recent" view
        top_watches = self.max_heap.peek_top_k(5)
        for score in reversed(top_watches): # Reversed so highest rank is "most recent"
            watch = self.watches.get(score.watch_id)
            if watch:
                self.splay_tree.access(watch.id, watch)

        print(f"Loaded {len(self.watches)} watches into memory.")

    def update_watch_price(self, watch_id: str, new_price: float):
        watch = self.watches.get(watch_id)
        if not watch:
            return
            
        # Update price history (most recent month)
        if watch.price_history:
            watch.price_history[-1].price = new_price
            
        # Update Segment Tree
        tree = self.segment_trees.get(watch_id)
        if tree:
            tree.update(len(watch.price_history) - 1, new_price)
            
        # Update Max-Heap
        for item in self.max_heap.items:
            if item.watch_id == watch_id:
                item.current_price = new_price
                # Re-calculate growth score
                if len(watch.price_history) >= 7:
                    price_6m_ago = watch.price_history[-7].price
                    item.growth_score = ((new_price - price_6m_ago) / price_6m_ago) * 100
                item.sparkline = [p.price for p in watch.price_history[-12:]]
                break
        
        # Re-sort heap
        self.max_heap.items.sort(key=lambda x: x.growth_score, reverse=True)

    def save_to_disk(self):
        """Saves current state of all watches to the JSON file"""
        try:
            data = []
            for watch in self.watches.values():
                # Convert Watch object to dictionary, ensuring price_history is serialized
                w_dict = {
                    "id": watch.id,
                    "name": watch.name,
                    "brand": watch.brand,
                    "reference": watch.reference,
                    "category": watch.category,
                    "material": watch.material,
                    "retail_price": watch.retail_price,
                    "launch_year": watch.launch_year,
                    "limited_edition": watch.limited_edition,
                    "image_url": watch.image_url,
                    "price_history": [{"month": p.month, "price": p.price} for p in watch.price_history]
                }
                data.append(w_dict)
                
            with open(self.filepath, "w") as f:
                json.dump(data, f, indent=2)
            # print(f"Persisted {len(data)} watches to {self.filepath}")
        except Exception as e:
            print(f"Error saving to {self.filepath}: {e}")

data_loader = DataLoader("data/watches.json")

from dataclasses import dataclass

@dataclass
class WatchScore:
    watch_id: str
    watch_name: str
    brand: str
    growth_score: float
    current_price: float
    price_6m_ago: float
    sparkline: list[float]

class MaxHeap:
    def __init__(self):
        self.items = []
        
    def insert(self, item: WatchScore):
        self.items.append(item)
        self.items.sort(key=lambda x: x.growth_score, reverse=True)
        
    def extract_max(self) -> WatchScore | None:
        if self.items:
            return self.items.pop(0)
        return None
        
    def peek_top_k(self, k: int) -> list[WatchScore]:
        return self.items[:k]
        
    def build_from_list(self, items: list[WatchScore]):
        self.items = sorted(items, key=lambda x: x.growth_score, reverse=True)

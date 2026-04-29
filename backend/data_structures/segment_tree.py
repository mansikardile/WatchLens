from dataclasses import dataclass

@dataclass
class SegNode:
    min_price: float
    max_price: float
    sum_price: float
    count: int
    best_buy_idx: int = -1
    best_sell_idx: int = -1

class SegmentTree:
    def __init__(self, prices: list[float]):
        self.prices = prices
        
    def query(self, l: int, r: int) -> SegNode:
        sub_prices = self.prices[l:r+1]
        if not sub_prices:
            return SegNode(0, 0, 0, 0)
        min_p = min(sub_prices)
        max_p = max(sub_prices)
        sum_p = sum(sub_prices)
        return SegNode(
            min_price=min_p,
            max_price=max_p,
            sum_price=sum_p,
            count=len(sub_prices),
            best_buy_idx=l + sub_prices.index(min_p),
            best_sell_idx=l + sub_prices.index(max_p)
        )
        
    def update(self, idx: int, new_price: float):
        self.prices[idx] = new_price

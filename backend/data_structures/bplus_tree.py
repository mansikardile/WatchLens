from models.watch import Watch

class BPlusTree:
    def __init__(self, t=4):
        self.watches = []
        
    def insert(self, key: str, value: Watch):
        self.watches.append((key, value))
        self.watches.sort(key=lambda x: x[0])
        
    def search(self, key: str) -> Watch | None:
        for k, v in self.watches:
            if k == key:
                return v
        return None
        
    def prefix_search(self, prefix: str) -> list[Watch]:
        results = []
        for k, v in self.watches:
            if k.startswith(prefix.lower()):
                results.append(v)
        return results

    def range_search(self, key_start: str, key_end: str) -> list[Watch]:
        results = []
        for k, v in self.watches:
            if key_start <= k <= key_end:
                results.append(v)
        return results

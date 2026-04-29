from datetime import datetime
from models.watch import Watch

class SplayNode:
    def __init__(self, key: str, watch: Watch):
        self.key = key
        self.watch = watch
        self.access_count = 1
        self.last_accessed = datetime.now()

class SplayTree:
    def __init__(self, capacity=20):
        self.capacity = capacity
        self.cache = []
        
    def access(self, watch_id: str, watch: Watch):
        for idx, node in enumerate(self.cache):
            if node.key == watch_id:
                node.access_count += 1
                node.last_accessed = datetime.now()
                # Move to front
                self.cache.insert(0, self.cache.pop(idx))
                return
                
        # Insert new
        new_node = SplayNode(watch_id, watch)
        self.cache.insert(0, new_node)
        if len(self.cache) > self.capacity:
            self.cache.pop()
            
    def get_recent(self, n: int = 10) -> list[Watch]:
        return [node.watch for node in self.cache[:n]]

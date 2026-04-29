from fastapi import APIRouter
from engine.data_loader import data_loader
from pydantic import BaseModel
from typing import List

router = APIRouter()

class CacheRequest(BaseModel):
    watch_id: str

@router.post("/recent/view")
def record_view(req: CacheRequest):
    watch = data_loader.watches.get(req.watch_id)
    if watch:
        data_loader.splay_tree.access(req.watch_id, watch)
    return {"success": True}

@router.get("/recent")
def get_recent():
    recent_watches = data_loader.splay_tree.get_recent(10)
    from routers.watch import convert_to_summary
    return {"watches": [convert_to_summary(w) for w in recent_watches]}

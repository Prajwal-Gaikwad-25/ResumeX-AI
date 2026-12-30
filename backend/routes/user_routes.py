from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from database.db import sync_user, log_activity

router = APIRouter()

class UserSyncRequest(BaseModel):
    uid: str
    email: str
    name: Optional[str] = ""

@router.post("/sync")
def sync_user_route(req: UserSyncRequest):
    if not req.uid or not req.email:
        raise HTTPException(status_code=400, detail="UID and Email are required")
    
    user = sync_user(req.uid, req.email, req.name or "")
    log_activity(req.uid, req.email, "user_login", f"User logged in: {req.email}")
    return {"status": "success", "user": user}

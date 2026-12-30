from fastapi import APIRouter, HTTPException, Header
from typing import Optional
from models.resume_schemas import JobMatchRequest
from services.job_matcher import JobMatcher
from database.db import log_activity

router = APIRouter()

@router.post("/match")
def match_job(
    req: JobMatchRequest,
    x_user_id: Optional[str] = Header("anonymous", alias="X-User-ID"),
    x_user_email: Optional[str] = Header("anonymous@resumex.ai", alias="X-User-Email")
):
    if not req.resume_text or not req.job_description:
        raise HTTPException(status_code=400, detail="Resume text and Job description are required.")
    
    result = JobMatcher.match_resume_to_job(req.resume_text, req.job_description)
    match_score = result.get("match_score", "N/A")
    log_activity(x_user_id, x_user_email, "job_match", f"Ran Job Match analysis - Match Score: {match_score}%")
    return result

from fastapi import APIRouter, HTTPException
from models.resume_schemas import JobMatchRequest
from services.job_matcher import JobMatcher

router = APIRouter()

@router.post("/match")
def match_job(req: JobMatchRequest):
    if not req.resume_text or not req.job_description:
        raise HTTPException(status_code=400, detail="Resume text and Job description are required.")
    
    result = JobMatcher.match_resume_to_job(req.resume_text, req.job_description)
    return result

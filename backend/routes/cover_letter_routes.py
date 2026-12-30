from fastapi import APIRouter, HTTPException, Header
from typing import Optional
from models.resume_schemas import CoverLetterRequest
from services.cover_letter import CoverLetterGenerator
from database.db import log_activity

router = APIRouter()

@router.post("/generate")
def generate_cover_letter(
    req: CoverLetterRequest,
    x_user_id: Optional[str] = Header("anonymous", alias="X-User-ID"),
    x_user_email: Optional[str] = Header("anonymous@resumex.ai", alias="X-User-Email")
):
    if not req.resume_text or not req.job_description or not req.company or not req.job_title:
        raise HTTPException(status_code=400, detail="Missing required fields.")
    
    letter = CoverLetterGenerator.generate(
        resume_text=req.resume_text,
        job_description=req.job_description,
        job_title=req.job_title,
        company=req.company,
        candidate_name=req.candidate_name
    )
    
    log_activity(x_user_id, x_user_email, "cover_letter_generated", f"Generated AI Cover Letter for '{req.job_title}' at '{req.company}'")
    return {"cover_letter": letter}

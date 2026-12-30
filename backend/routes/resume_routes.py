from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from typing import Optional, Dict, Any
from models.resume_schemas import GenerateSummaryRequest, ImproveBulletRequest, SuggestSkillsRequest
from services.ai_service import AIService
from database.db import log_activity, save_resume_record, get_user_resumes

router = APIRouter()

class SaveResumeRequest(BaseModel):
    user_id: str
    user_email: str
    title: str
    data: Dict[str, Any]
    score: Optional[int] = 85

@router.post("/generate-summary")
def generate_summary(
    req: GenerateSummaryRequest,
    x_user_id: Optional[str] = Header("anonymous", alias="X-User-ID"),
    x_user_email: Optional[str] = Header("anonymous@resumex.ai", alias="X-User-Email")
):
    if not req.profile_data:
        raise HTTPException(status_code=400, detail="Profile data is required")
    summary = AIService.generate_summary(req.profile_data)
    log_activity(x_user_id, x_user_email, "summary_generated", "Generated AI Professional Summary")
    return {"summary": summary}

@router.post("/improve-bullet")
def improve_bullet(
    req: ImproveBulletRequest,
    x_user_id: Optional[str] = Header("anonymous", alias="X-User-ID"),
    x_user_email: Optional[str] = Header("anonymous@resumex.ai", alias="X-User-Email")
):
    if not req.bullet_point:
        raise HTTPException(status_code=400, detail="Bullet point is required")
    improved = AIService.improve_bullet_point(req.bullet_point)
    log_activity(x_user_id, x_user_email, "improved_bullet", f"Improved bullet point: '{req.bullet_point[:30]}...'")
    return {"improved_bullet": improved}

@router.post("/suggest-skills")
def suggest_skills(
    req: SuggestSkillsRequest,
    x_user_id: Optional[str] = Header("anonymous", alias="X-User-ID"),
    x_user_email: Optional[str] = Header("anonymous@resumex.ai", alias="X-User-Email")
):
    if not req.resume_text:
        raise HTTPException(status_code=400, detail="Resume text is required")
    skills = AIService.suggest_skills(req.resume_text, req.job_description)
    log_activity(x_user_id, x_user_email, "skills_suggested", "Generated AI Skill Suggestions")
    return skills

@router.post("/save")
def save_resume(req: SaveResumeRequest):
    if not req.user_id or not req.title:
        raise HTTPException(status_code=400, detail="User ID and Title are required")
    resume_id = save_resume_record(req.user_id, req.user_email, req.title, req.data, req.score or 85)
    return {"status": "success", "resume_id": resume_id}

@router.get("/list/{user_id}")
def list_resumes(user_id: str):
    resumes = get_user_resumes(user_id)
    return {"resumes": resumes}

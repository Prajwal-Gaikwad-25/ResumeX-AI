from fastapi import APIRouter, HTTPException
from models.resume_schemas import GenerateSummaryRequest, ImproveBulletRequest, SuggestSkillsRequest
from services.ai_service import AIService

router = APIRouter()

@router.post("/generate-summary")
def generate_summary(req: GenerateSummaryRequest):
    if not req.profile_data:
        raise HTTPException(status_code=400, detail="Profile data is required")
    summary = AIService.generate_summary(req.profile_data)
    return {"summary": summary}

@router.post("/improve-bullet")
def improve_bullet(req: ImproveBulletRequest):
    if not req.bullet_point:
        raise HTTPException(status_code=400, detail="Bullet point is required")
    improved = AIService.improve_bullet_point(req.bullet_point)
    return {"improved_bullet": improved}

@router.post("/suggest-skills")
def suggest_skills(req: SuggestSkillsRequest):
    if not req.resume_text:
        raise HTTPException(status_code=400, detail="Resume text is required")
    skills = AIService.suggest_skills(req.resume_text, req.job_description)
    return skills

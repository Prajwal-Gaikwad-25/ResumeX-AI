from fastapi import APIRouter, UploadFile, File, HTTPException, Header
from typing import Optional
from services.resume_parser import ResumeParser
from services.ats_checker import ATSChecker
from database.db import log_activity

router = APIRouter()

@router.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    x_user_id: Optional[str] = Header("anonymous", alias="X-User-ID"),
    x_user_email: Optional[str] = Header("anonymous@resumex.ai", alias="X-User-Email")
):
    if not file.filename.lower().endswith(('.pdf', '.doc', '.docx')):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a PDF or DOCX file.")
    
    try:
        contents = await file.read()
        extracted_text = ResumeParser.extract_text(contents, file.filename)
        
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from the document. Please ensure it is a text-based PDF/DOCX.")
            
        analysis_result = ATSChecker.check_resume(extracted_text)
        
        score = analysis_result.get("overall_score", "N/A")
        log_activity(x_user_id, x_user_email, "resume_analyzed", f"Analyzed resume PDF '{file.filename}' - ATS Score: {score}%")
        
        return analysis_result
    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Analyzer Route Error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error during analysis.")

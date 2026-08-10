from fastapi import APIRouter, UploadFile, File, HTTPException
from services.resume_parser import ResumeParser
from services.ats_checker import ATSChecker

router = APIRouter()

@router.post("/analyze")
async def analyze_resume(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(('.pdf', '.doc', '.docx')):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload a PDF or DOCX file.")
    
    try:
        contents = await file.read()
        extracted_text = ResumeParser.extract_text(contents, file.filename)
        
        if not extracted_text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from the document. Please ensure it is a text-based PDF/DOCX.")
            
        analysis_result = ATSChecker.check_resume(extracted_text)
        return analysis_result
    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"Analyzer Route Error: {e}")
        raise HTTPException(status_code=500, detail="Internal server error during analysis.")

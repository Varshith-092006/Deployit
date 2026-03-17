from fastapi import APIRouter, File, UploadFile, HTTPException, Depends
from pydantic import BaseModel
from database import get_db
from services.pdf_parser import parse_pdf_from_bytes
from services.ai_service import analyze_resume_with_gemini
from bson import ObjectId

router = APIRouter(prefix="/resume", tags=["Resume"])

class ResumeAnalysisResponse(BaseModel):
    strengths: list[str]
    weaknesses: list[str]
    missing_skills: list[str]
    suggestions: list[str]

@router.post("/upload", response_model=ResumeAnalysisResponse)
async def upload_resume(user_id: str, file: UploadFile = File(...), db=Depends(get_db)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
    try:
        pdf_bytes = await file.read()
        extracted_text = parse_pdf_from_bytes(pdf_bytes)
        
        if not extracted_text:
            raise HTTPException(status_code=400, detail="Could not extract text from PDF")
            
        analysis = analyze_resume_with_gemini(extracted_text)
        
        # Save to DB
        users_col = db["users"]
        users_col.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {
                "resume_text": extracted_text,
                "strengths": analysis.get("strengths", []),
                "weaknesses": analysis.get("weaknesses", []),
                "skills": analysis.get("missing_skills", []), # Just placing them as discovered skills for matching
                "suggestions": analysis.get("suggestions", [])
            }}
        )
        
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

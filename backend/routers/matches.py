from fastapi import APIRouter, HTTPException, Depends
from typing import List
from models.opportunity import MatchResult
from database import get_db
from models.user import UserProfile
from services.external_apis import fetch_adzuna_jobs
from services.ai_service import calculate_match_scores, explain_match
from bson import ObjectId

router = APIRouter(prefix="/match", tags=["Matching"])

@router.post("/{user_id}", response_model=List[MatchResult])
def match_opportunities(user_id: str, db=Depends(get_db)):
    users_col = db["users"]
    
    try:
        user = users_col.find_one({"_id": ObjectId(user_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid user ID format")
        
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Fetch latest opportunities
    opportunities = fetch_adzuna_jobs(query="software tech intern graduate")
    
    profile_text = user.get("resume_text", "")
    if not profile_text:
        # Fallback to skills if no resume
        profile_text = " ".join(user.get("skills", []))
        
    # If still no text, just rank them blindly
    if not profile_text:
        profile_text = "software engineering python data structures"
        
    # Rank opportunities
    ranked_ops = calculate_match_scores(profile_text, opportunities)
    
    # Take top 5 to explain (to save LLM tokens/time)
    results = []
    top_ops = ranked_ops[:5]
    
    profile_for_llm = {
        "skills": user.get("skills", []),
        "strengths": user.get("strengths", []),
        "weaknesses": user.get("weaknesses", [])
    }
    
    for opp in top_ops:
        explanation_data = explain_match(profile_for_llm, opp)
        
        results.append(MatchResult(
            opportunity=opp,
            score=opp["match_score"],
            explanation=explanation_data.get("explanation", "Good match!"),
            missing_skills=explanation_data.get("missing_skills", [])
        ))
        
    return results

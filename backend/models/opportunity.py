from pydantic import BaseModel
from typing import Optional, List

class Opportunity(BaseModel):
    id: str  # Adzuna ID or generated ID for static
    title: str
    company: str
    location: str
    description: str
    url: str
    source: str = "adzuna" # or "static"
    
class MatchResult(BaseModel):
    opportunity: Opportunity
    score: float
    explanation: str
    missing_skills: List[str]

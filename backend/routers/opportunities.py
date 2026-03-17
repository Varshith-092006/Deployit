from fastapi import APIRouter
from typing import List
from models.opportunity import Opportunity
from services.external_apis import fetch_adzuna_jobs

router = APIRouter(prefix="/opportunities", tags=["Opportunities"])

@router.get("/", response_model=List[Opportunity])
def get_opportunities(query: str = "software intern"):
    jobs = fetch_adzuna_jobs(query=query)
    # The models are automatically validated by Pydantic
    return jobs

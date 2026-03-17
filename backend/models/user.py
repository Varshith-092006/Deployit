from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfile(BaseModel):
    name: str
    email: EmailStr
    skills: List[str] = []
    strengths: List[str] = []
    weaknesses: List[str] = []
    suggestions: List[str] = []
    resume_text: Optional[str] = None
    
class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    skills: List[str]
    strengths: List[str]
    weaknesses: List[str]
    suggestions: List[str]

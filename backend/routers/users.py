from fastapi import APIRouter, HTTPException, Depends
from models.user import UserCreate, UserLogin, UserProfile
from database import get_db
import bcrypt

router = APIRouter(prefix="/users", tags=["Users"])

def get_password_hash(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

@router.post("/signup")
def signup(user: UserCreate, db=Depends(get_db)):
    users_col = db["users"]
    if users_col.find_one({"email": user.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = get_password_hash(user.password)
    user_dict = user.dict()
    user_dict["password"] = hashed_password
    user_dict["skills"] = []
    user_dict["strengths"] = []
    user_dict["weaknesses"] = []
    user_dict["suggestions"] = []
    
    result = users_col.insert_one(user_dict)
    return {
        "message": "User created successfully", 
        "id": str(result.inserted_id),
        "email": user.email,
        "name": user.name
    }

@router.post("/login")
def login(user: UserLogin, db=Depends(get_db)):
    users_col = db["users"]
    db_user = users_col.find_one({"email": user.email})
    
    if not db_user or not verify_password(user.password, db_user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    return {
        "message": "Login successful", 
        "id": str(db_user["_id"]),
        "email": db_user["email"],
        "name": db_user["name"]
    }

@router.get("/profile/{email}", response_model=UserProfile)
def get_profile(email: str, db=Depends(get_db)):
    users_col = db["users"]
    db_user = users_col.find_one({"email": email})
    
    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    return UserProfile(**db_user)

from fastapi import FastAPI, HTTPException, Request, Depends
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from typing import Optional, List
import os
from datetime import datetime

# Import database components
from database import get_db, create_tables, User as DBUser

app = FastAPI(title="Student Profile API")

# Create directories if they don't exist
os.makedirs("static", exist_ok=True)
os.makedirs("templates", exist_ok=True)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Templates
templates = Jinja2Templates(directory="templates")

# Create database tables on startup
@app.on_event("startup")
def startup_event():
    create_tables()

# Pydantic models
class UserCreate(BaseModel):
    name: str
    mobile: str
    email: EmailStr
    age: int
    gender: str
    program: str
    campus: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    mobile: Optional[str] = None
    email: Optional[EmailStr] = None
    program: Optional[str] = None

class User(BaseModel):
    id: int
    name: str
    mobile: str
    email: str
    age: int
    gender: str
    program: str
    campus: str
    created_at: datetime

    class Config:
        from_attributes = True

# Routes
@app.get("/", response_class=HTMLResponse)
async def read_root(request: Request):
    """Render the main page"""
    return templates.TemplateResponse("index.html", {"request": request, "user": None})

@app.get("/dashboard/{user_id}", response_class=HTMLResponse)
async def dashboard(request: Request, user_id: int, db: Session = Depends(get_db)):
    """Render dashboard with user data"""
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return templates.TemplateResponse("index.html", {"request": request, "user": user})

# API Routes
@app.post("/api/users", response_model=User)
async def create_user(user_data: UserCreate, db: Session = Depends(get_db)):
    """Create a new user"""
    
    # Check if email already exists
    existing_email = db.query(DBUser).filter(DBUser.email == user_data.email).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Check if mobile already exists
    existing_mobile = db.query(DBUser).filter(DBUser.mobile == user_data.mobile).first()
    if existing_mobile:
        raise HTTPException(status_code=400, detail="Mobile number already registered")
    
    # Create new user
    db_user = DBUser(
        name=user_data.name,
        mobile=user_data.mobile,
        email=user_data.email,
        age=user_data.age,
        gender=user_data.gender,
        program=user_data.program,
        campus=user_data.campus
    )
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    return db_user

@app.get("/api/users", response_model=List[User])
async def get_users(db: Session = Depends(get_db)):
    """Get all users"""
    users = db.query(DBUser).all()
    return users

@app.get("/api/users/{user_id}", response_model=User)
async def get_user(user_id: int, db: Session = Depends(get_db)):
    """Get a specific user"""
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user

@app.put("/api/users/{user_id}", response_model=User)
async def update_user(user_id: int, user_data: UserUpdate, db: Session = Depends(get_db)):
    """Update a user"""
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Update only provided fields
    update_data = user_data.dict(exclude_unset=True)
    
    # Check for duplicate email/mobile if being updated
    if 'email' in update_data:
        existing_email = db.query(DBUser).filter(
            DBUser.email == update_data['email'], 
            DBUser.id != user_id
        ).first()
        if existing_email:
            raise HTTPException(status_code=400, detail="Email already registered")
    
    if 'mobile' in update_data:
        existing_mobile = db.query(DBUser).filter(
            DBUser.mobile == update_data['mobile'], 
            DBUser.id != user_id
        ).first()
        if existing_mobile:
            raise HTTPException(status_code=400, detail="Mobile number already registered")
    
    # Update user fields
    for field, value in update_data.items():
        setattr(user, field, value)
    
    db.commit()
    db.refresh(user)
    
    return user

@app.delete("/api/users/{user_id}")
async def delete_user(user_id: int, db: Session = Depends(get_db)):
    """Delete a user"""
    user = db.query(DBUser).filter(DBUser.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    
    return {"message": "User deleted successfully", "user_id": user_id}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
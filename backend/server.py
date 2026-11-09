from fastapi import FastAPI, APIRouter, HTTPException, status
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import bcrypt
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from reportlab.lib import colors
import io
import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Pydantic Models
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    points: int
    certificate_status: bool
    created_at: str

class AdminLogin(BaseModel):
    email: EmailStr
    password: str

class EwasteRequest(BaseModel):
    item_name: str
    category: str
    image_base64: str
    description: str
    location: str

class EwasteResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    user_name: str
    item_name: str
    category: str
    image_base64: str
    description: str
    location: str
    status: str
    date: str

class ApprovalRequest(BaseModel):
    request_id: str
    action: str  # "approve" or "reject"

# Helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

# Initialize admin user
async def init_admin():
    admin_email = os.environ.get('ADMIN_EMAIL', 'admin@ecycle.com')
    admin_password = os.environ.get('ADMIN_PASSWORD', 'admin123')
    
    existing_admin = await db.admin.find_one({"email": admin_email})
    if not existing_admin:
        admin_doc = {
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password": hash_password(admin_password)
        }
        await db.admin.insert_one(admin_doc)
        logging.info(f"Admin user created: {admin_email}")

@app.on_event("startup")
async def startup_event():
    await init_admin()

# User Routes
@api_router.post("/user/register")
async def register_user(user: UserRegister):
    # Check if user exists
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_doc = {
        "id": str(uuid.uuid4()),
        "name": user.name,
        "email": user.email,
        "password": hash_password(user.password),
        "points": 0,
        "certificate_status": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user_doc)
    return {"message": "User registered successfully", "user_id": user_doc["id"]}

@api_router.post("/user/login")
async def login_user(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    return {
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "points": user["points"],
            "certificate_status": user["certificate_status"]
        }
    }

@api_router.get("/user/{user_id}")
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# E-waste Routes
@api_router.post("/ewaste/submit")
async def submit_ewaste(request: EwasteRequest, user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    ewaste_doc = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "user_name": user["name"],
        "item_name": request.item_name,
        "category": request.category,
        "image_base64": request.image_base64,
        "description": request.description,
        "location": request.location,
        "status": "Pending",
        "date": datetime.now(timezone.utc).isoformat()
    }
    
    await db.ewaste_requests.insert_one(ewaste_doc)
    return {"message": "E-waste request submitted successfully", "request_id": ewaste_doc["id"]}

@api_router.get("/ewaste/user/{user_id}")
async def get_user_requests(user_id: str):
    requests = await db.ewaste_requests.find({"user_id": user_id}, {"_id": 0}).to_list(1000)
    return requests

@api_router.get("/ewaste/all")
async def get_all_requests():
    requests = await db.ewaste_requests.find({}, {"_id": 0}).to_list(1000)
    return requests

@api_router.get("/ewaste/pending")
async def get_pending_requests():
    requests = await db.ewaste_requests.find({"status": "Pending"}, {"_id": 0}).to_list(1000)
    return requests

@api_router.get("/ewaste/approved")
async def get_approved_requests():
    requests = await db.ewaste_requests.find({"status": "Approved"}, {"_id": 0}).to_list(1000)
    return requests

# Admin Routes
@api_router.post("/admin/login")
async def login_admin(credentials: AdminLogin):
    admin = await db.admin.find_one({"email": credentials.email})
    if not admin or not verify_password(credentials.password, admin["password"]):
        raise HTTPException(status_code=401, detail="Invalid admin credentials")
    
    return {"message": "Admin login successful", "admin_id": admin["id"]}

@api_router.post("/admin/approve")
async def approve_reject_request(approval: ApprovalRequest):
    request = await db.ewaste_requests.find_one({"id": approval.request_id})
    if not request:
        raise HTTPException(status_code=404, detail="Request not found")
    
    if approval.action == "approve":
        # Update request status
        await db.ewaste_requests.update_one(
            {"id": approval.request_id},
            {"$set": {"status": "Approved"}}
        )
        
        # Add 10 points to user
        user = await db.users.find_one({"id": request["user_id"]})
        new_points = user["points"] + 10
        certificate_status = new_points >= 100
        
        await db.users.update_one(
            {"id": request["user_id"]},
            {"$set": {"points": new_points, "certificate_status": certificate_status}}
        )
        
        return {"message": "Request approved and points added", "new_points": new_points}
    
    elif approval.action == "reject":
        await db.ewaste_requests.update_one(
            {"id": approval.request_id},
            {"$set": {"status": "Rejected"}}
        )
        return {"message": "Request rejected"}
    
    else:
        raise HTTPException(status_code=400, detail="Invalid action")

@api_router.get("/admin/users")
async def get_all_users():
    users = await db.users.find({}, {"_id": 0, "password": 0}).to_list(1000)
    return users

@api_router.get("/admin/analytics")
async def get_analytics():
    total_users = await db.users.count_documents({})
    total_requests = await db.ewaste_requests.count_documents({})
    approved_requests = await db.ewaste_requests.count_documents({"status": "Approved"})
    rejected_requests = await db.ewaste_requests.count_documents({"status": "Rejected"})
    pending_requests = await db.ewaste_requests.count_documents({"status": "Pending"})
    certificates_issued = await db.users.count_documents({"certificate_status": True})
    
    return {
        "total_users": total_users,
        "total_requests": total_requests,
        "approved_requests": approved_requests,
        "rejected_requests": rejected_requests,
        "pending_requests": pending_requests,
        "certificates_issued": certificates_issued
    }

# Certificate Generation
@api_router.get("/certificate/generate/{user_id}")
async def generate_certificate(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user["points"] < 100:
        raise HTTPException(status_code=400, detail="Insufficient points for certificate")
    
    # Create PDF in memory
    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    
    # Draw certificate border
    c.setStrokeColor(colors.HexColor('#10b981'))
    c.setLineWidth(3)
    c.rect(30, 30, width - 60, height - 60, stroke=1, fill=0)
    
    # Add decorative inner border
    c.setStrokeColor(colors.HexColor('#34d399'))
    c.setLineWidth(1)
    c.rect(40, 40, width - 80, height - 80, stroke=1, fill=0)
    
    # Title
    c.setFont("Helvetica-Bold", 36)
    c.setFillColor(colors.HexColor('#059669'))
    c.drawCentredString(width / 2, height - 100, "Certificate of Appreciation")
    
    # Subtitle
    c.setFont("Helvetica", 18)
    c.setFillColor(colors.HexColor('#10b981'))
    c.drawCentredString(width / 2, height - 140, "E-Waste Smart Evangelist")
    
    # Presented to
    c.setFont("Helvetica", 14)
    c.setFillColor(colors.black)
    c.drawCentredString(width / 2, height - 200, "This certificate is proudly presented to")
    
    # User name
    c.setFont("Helvetica-Bold", 28)
    c.setFillColor(colors.HexColor('#059669'))
    c.drawCentredString(width / 2, height - 250, user["name"])
    
    # Achievement text
    c.setFont("Helvetica", 12)
    c.setFillColor(colors.black)
    achievement_text = f"For outstanding contribution to environmental protection by responsibly"
    c.drawCentredString(width / 2, height - 310, achievement_text)
    achievement_text2 = f"recycling electronic waste and earning {user['points']} reward points"
    c.drawCentredString(width / 2, height - 330, achievement_text2)
    achievement_text3 = "through the E-Cycle Smart Collection Portal"
    c.drawCentredString(width / 2, height - 350, achievement_text3)
    
    # Date
    c.setFont("Helvetica", 11)
    issue_date = datetime.now(timezone.utc).strftime("%B %d, %Y")
    c.drawString(100, 120, f"Date: {issue_date}")
    
    # Portal name
    c.setFont("Helvetica-Bold", 14)
    c.setFillColor(colors.HexColor('#059669'))
    c.drawCentredString(width / 2, 180, "E-Cycle Portal")
    
    # Signature line
    c.setStrokeColor(colors.black)
    c.setLineWidth(1)
    c.line(width - 200, 120, width - 100, 120)
    c.setFont("Helvetica", 10)
    c.setFillColor(colors.black)
    c.drawCentredString(width - 150, 100, "Authorized Signature")
    
    c.save()
    
    # Get PDF data
    pdf_data = buffer.getvalue()
    buffer.close()
    
    # Return as base64
    pdf_base64 = base64.b64encode(pdf_data).decode('utf-8')
    return {"certificate_pdf": pdf_base64, "filename": f"{user['name']}_certificate.pdf"}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
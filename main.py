# main.py
from fastapi import FastAPI, Request, HTTPException
from fastapi.templating import Jinja2Templates
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Dict, Any, Optional
import asyncio
import uuid
from datetime import datetime

app = FastAPI(title="Smart Worksheet Assistant", description="Async FastAPI with Web Workers")

# CORS middleware for development (allows frontend AJAX from any origin)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup templates and static files
templates = Jinja2Templates(directory="templates")
app.mount("/static", StaticFiles(directory="static"), name="static")

# Pydantic model for worksheet data
class WorksheetData(BaseModel):
    name: str
    date: str
    class_name: str = Field(..., alias="class")  # handle 'class' field name
    teacher: str
    subject: str
    grade: str
    unit: str
    lesson: str
    topic: str
    content: str
    skills: str
    attitudes: str
    values: str
    activities: str
    materials: str
    assessment: str

    class Config:
        allow_population_by_field_name = True
        schema_extra = {
            "example": {
                "name": "John Doe",
                "date": "2026-05-06",
                "class": "10th Grade",
                "teacher": "Ms. Smith",
                "subject": "Physics",
                "grade": "A",
                "unit": "Mechanics",
                "lesson": "Newton's Laws",
                "topic": "Forces",
                "content": "Introduction to forces and motion...",
                "skills": "Critical thinking, problem solving",
                "attitudes": "Curiosity, persistence",
                "values": "Scientific integrity",
                "activities": "Group discussion, lab experiment",
                "materials": "Textbook, simulation software",
                "assessment": "Quiz and presentation"
            }
        }

# In-memory storage for demo (replace with DB in production)
saved_worksheets = []

@app.get("/")
async def index(request: Request):
    """Serve the main worksheet template"""
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={} # Or any other variables you need
    )

@app.post("/api/submit")
async def submit_worksheet(data: WorksheetData):
    """
    Async endpoint to save worksheet data.
    Simulates database storage with async delay.
    """
    # Simulate async I/O operation (e.g., saving to database)
    await asyncio.sleep(0.3)

    # Generate an ID and timestamp
    worksheet_id = str(uuid.uuid4())[:8]
    saved_data = data.dict(by_alias=True)
    saved_data["id"] = worksheet_id
    saved_data["timestamp"] = datetime.now().isoformat()

    # Store in memory (for demo purposes)
    saved_worksheets.append(saved_data)

    return {
        "status": "success",
        "message": f"Worksheet '{data.topic}' saved successfully!",
        "worksheet_id": worksheet_id,
        "timestamp": saved_data["timestamp"]
    }

@app.post("/api/server-recommend")
async def server_recommend(request: Request):
    """
    Async endpoint that provides teaching recommendations based on worksheet content.
    Demonstrates server-side async processing.
    """
    body = await request.json()
    topic = body.get("topic", "").strip()
    content = body.get("content", "").strip()
    skills = body.get("skills", "").strip()

    if not topic and not content:
        raise HTTPException(status_code=400, detail="Please provide at least topic or content")

    # Simulate async heavy processing (e.g., calling LLM or complex algorithm)
    await asyncio.sleep(0.5)

    # Generate recommendations based on keywords
    recommendations = []
    if "force" in topic.lower() or "motion" in topic.lower():
        recommendations.append("📐 Use real-world examples like car crashes or sports to demonstrate forces.")
    if "experiment" in content.lower():
        recommendations.append("🔬 Set up a hands-on experiment station for students to test hypotheses.")
    if "group" in skills.lower():
        recommendations.append("👥 Implement peer-assessment rubrics to enhance collaborative skills.")

    if not recommendations:
        recommendations = [
            "💡 Incorporate a short formative assessment mid-lesson to check understanding.",
            "🎨 Use visual aids (diagrams, videos) to reinforce key concepts.",
            "📝 Provide scaffolded notes for students who need additional support."
        ]

    return {
        "status": "success",
        "recommendations": recommendations,
        "analyzed_topic": topic,
        "message": "Server-side AI recommendations generated asynchronously"
    }

@app.get("/api/health")
async def health_check():
    """Simple health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}
from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class Profile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    bio: Optional[str] = ""
    skills: List[str] = []
    interests: List[str] = []
    github_url: Optional[str] = ""
    linkedin_url: Optional[str] = ""
    location: Optional[str] = ""
    looking_for: Optional[str] = "collaboration"  # team/mentor/mentee/collaboration
    badge_ids: List[str] = []
    projects_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProfileCreate(BaseModel):
    name: str
    email: str
    bio: Optional[str] = ""
    skills: List[str] = []
    interests: List[str] = []
    github_url: Optional[str] = ""
    linkedin_url: Optional[str] = ""
    location: Optional[str] = ""
    looking_for: Optional[str] = "collaboration"

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    bio: Optional[str] = None
    skills: Optional[List[str]] = None
    interests: Optional[List[str]] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    location: Optional[str] = None
    looking_for: Optional[str] = None

class Project(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    tech_stack: List[str] = []
    team_members: List[str] = []  # profile IDs
    creator_id: str
    creator_name: str = ""
    status: str = "planning"  # planning/active/completed
    looking_for_roles: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProjectCreate(BaseModel):
    title: str
    description: str
    tech_stack: List[str] = []
    creator_id: str
    status: Optional[str] = "planning"
    looking_for_roles: List[str] = []

class Opportunity(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str  # teammate/hire/hackathon
    title: str
    description: str
    skills_needed: List[str] = []
    creator_id: str
    creator_name: str = ""
    status: str = "open"  # open/closed
    applicants: List[str] = []  # profile IDs
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OpportunityCreate(BaseModel):
    type: str
    title: str
    description: str
    skills_needed: List[str] = []
    creator_id: str

class Activity(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    type: str  # project_created/team_joined/opportunity_posted/profile_created
    actor_id: str
    actor_name: str
    content: str
    metadata: dict = {}
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Badge(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    icon: str
    criteria: str
    rarity: str  # common/rare/epic/legendary

class UserBadge(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    user_id: str
    badge_id: str
    badge_name: str
    badge_icon: str
    earned_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Mentorship(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    mentor_id: str
    mentor_name: str = ""
    mentee_id: str
    mentee_name: str = ""
    status: str = "pending"  # pending/active/completed
    topics: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MentorshipCreate(BaseModel):
    mentor_id: str
    mentee_id: str
    topics: List[str] = []

# ==================== HELPER FUNCTIONS ====================

def serialize_datetime(obj):
    """Convert datetime to ISO string for MongoDB"""
    if isinstance(obj, dict):
        return {k: serialize_datetime(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [serialize_datetime(item) for item in obj]
    elif isinstance(obj, datetime):
        return obj.isoformat()
    return obj

def deserialize_datetime(obj, fields=['created_at', 'updated_at', 'timestamp', 'earned_at']):
    """Convert ISO string back to datetime"""
    if isinstance(obj, dict):
        for field in fields:
            if field in obj and isinstance(obj[field], str):
                obj[field] = datetime.fromisoformat(obj[field])
    return obj

async def create_activity(type: str, actor_id: str, actor_name: str, content: str, metadata: dict = {}):
    """Helper to create activity feed items"""
    activity = Activity(
        type=type,
        actor_id=actor_id,
        actor_name=actor_name,
        content=content,
        metadata=metadata
    )
    doc = serialize_datetime(activity.model_dump())
    await db.activities.insert_one(doc)

async def check_and_award_badges(profile_id: str):
    """Check criteria and award badges"""
    profile = await db.profiles.find_one({"id": profile_id}, {"_id": 0})
    if not profile:
        return
    
    # Get all badges
    badges = await db.badges.find({}, {"_id": 0}).to_list(100)
    
    # Check each badge criteria
    for badge in badges:
        # Check if user already has this badge
        existing = await db.user_badges.find_one({"user_id": profile_id, "badge_id": badge['id']})
        if existing:
            continue
        
        # Award badge based on criteria
        should_award = False
        
        if badge['criteria'] == 'first_profile':
            should_award = True
        elif badge['criteria'] == 'first_project' and profile.get('projects_count', 0) >= 1:
            should_award = True
        elif badge['criteria'] == '5_projects' and profile.get('projects_count', 0) >= 5:
            should_award = True
        elif badge['criteria'] == '5_skills' and len(profile.get('skills', [])) >= 5:
            should_award = True
        
        if should_award:
            user_badge = UserBadge(
                user_id=profile_id,
                badge_id=badge['id'],
                badge_name=badge['name'],
                badge_icon=badge['icon']
            )
            doc = serialize_datetime(user_badge.model_dump())
            await db.user_badges.insert_one(doc)
            
            # Update profile badge_ids
            await db.profiles.update_one(
                {"id": profile_id},
                {"$addToSet": {"badge_ids": badge['id']}}
            )

# ==================== ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "BuildSpace API"}

# Profile Routes
@api_router.post("/profiles", response_model=Profile)
async def create_profile(input: ProfileCreate):
    profile = Profile(**input.model_dump())
    doc = serialize_datetime(profile.model_dump())
    await db.profiles.insert_one(doc)
    
    # Create activity
    await create_activity(
        type="profile_created",
        actor_id=profile.id,
        actor_name=profile.name,
        content=f"{profile.name} joined BuildSpace!",
        metadata={"profile_id": profile.id}
    )
    
    # Award first profile badge
    await check_and_award_badges(profile.id)
    
    return profile

@api_router.get("/profiles", response_model=List[Profile])
async def get_profiles(limit: int = 50):
    profiles = await db.profiles.find({}, {"_id": 0}).sort("created_at", -1).to_list(limit)
    for profile in profiles:
        deserialize_datetime(profile)
    return profiles

@api_router.get("/profiles/{profile_id}", response_model=Profile)
async def get_profile(profile_id: str):
    profile = await db.profiles.find_one({"id": profile_id}, {"_id": 0})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    deserialize_datetime(profile)
    return profile

@api_router.put("/profiles/{profile_id}", response_model=Profile)
async def update_profile(profile_id: str, input: ProfileUpdate):
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    result = await db.profiles.update_one(
        {"id": profile_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    # Check for new badges
    await check_and_award_badges(profile_id)
    
    profile = await db.profiles.find_one({"id": profile_id}, {"_id": 0})
    deserialize_datetime(profile)
    return profile

@api_router.get("/profiles/{profile_id}/matches")
async def get_profile_matches(profile_id: str, limit: int = 10):
    """Find matching projects and opportunities based on skills"""
    profile = await db.profiles.find_one({"id": profile_id}, {"_id": 0})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    user_skills = set(profile.get('skills', []))
    
    # Find matching projects
    all_projects = await db.projects.find({"status": {"$ne": "completed"}}, {"_id": 0}).to_list(100)
    project_matches = []
    
    for project in all_projects:
        if project['creator_id'] == profile_id:
            continue
        project_skills = set(project.get('tech_stack', []))
        overlap = user_skills.intersection(project_skills)
        if overlap:
            match_score = len(overlap) / max(len(user_skills), len(project_skills)) * 100
            project['match_score'] = round(match_score, 1)
            project_matches.append(project)
    
    # Sort by match score
    project_matches.sort(key=lambda x: x['match_score'], reverse=True)
    
    # Find matching opportunities
    all_opportunities = await db.opportunities.find({"status": "open"}, {"_id": 0}).to_list(100)
    opportunity_matches = []
    
    for opp in all_opportunities:
        if opp['creator_id'] == profile_id:
            continue
        opp_skills = set(opp.get('skills_needed', []))
        overlap = user_skills.intersection(opp_skills)
        if overlap:
            match_score = len(overlap) / max(len(user_skills), len(opp_skills)) * 100
            opp['match_score'] = round(match_score, 1)
            opportunity_matches.append(opp)
    
    opportunity_matches.sort(key=lambda x: x['match_score'], reverse=True)
    
    return {
        "projects": project_matches[:limit],
        "opportunities": opportunity_matches[:limit]
    }

# Project Routes
@api_router.post("/projects", response_model=Project)
async def create_project(input: ProjectCreate):
    # Get creator name
    creator = await db.profiles.find_one({"id": input.creator_id}, {"_id": 0})
    creator_name = creator['name'] if creator else "Unknown"
    
    project = Project(
        **input.model_dump(),
        creator_name=creator_name,
        team_members=[input.creator_id]
    )
    doc = serialize_datetime(project.model_dump())
    await db.projects.insert_one(doc)
    
    # Update profile projects count
    await db.profiles.update_one(
        {"id": input.creator_id},
        {"$inc": {"projects_count": 1}}
    )
    
    # Create activity
    await create_activity(
        type="project_created",
        actor_id=input.creator_id,
        actor_name=creator_name,
        content=f"{creator_name} created a new project: {project.title}",
        metadata={"project_id": project.id, "title": project.title}
    )
    
    # Check badges
    await check_and_award_badges(input.creator_id)
    
    return project

@api_router.get("/projects", response_model=List[Project])
async def get_projects(status: Optional[str] = None, limit: int = 50):
    query = {}
    if status:
        query["status"] = status
    
    projects = await db.projects.find(query, {"_id": 0}).sort("created_at", -1).to_list(limit)
    for project in projects:
        deserialize_datetime(project, ['created_at', 'updated_at'])
    return projects

@api_router.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str):
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    deserialize_datetime(project, ['created_at', 'updated_at'])
    return project

@api_router.post("/projects/{project_id}/join")
async def join_project(project_id: str, profile_id: str):
    # Get profile name
    profile = await db.profiles.find_one({"id": profile_id}, {"_id": 0})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    # Add to team members
    result = await db.projects.update_one(
        {"id": project_id},
        {"$addToSet": {"team_members": profile_id}, "$set": {"updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Get project
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    
    # Create activity
    await create_activity(
        type="team_joined",
        actor_id=profile_id,
        actor_name=profile['name'],
        content=f"{profile['name']} joined the project: {project['title']}",
        metadata={"project_id": project_id, "title": project['title']}
    )
    
    return {"message": "Successfully joined project"}

# Opportunity Routes
@api_router.post("/opportunities", response_model=Opportunity)
async def create_opportunity(input: OpportunityCreate):
    # Get creator name
    creator = await db.profiles.find_one({"id": input.creator_id}, {"_id": 0})
    creator_name = creator['name'] if creator else "Unknown"
    
    opportunity = Opportunity(**input.model_dump(), creator_name=creator_name)
    doc = serialize_datetime(opportunity.model_dump())
    await db.opportunities.insert_one(doc)
    
    # Create activity
    await create_activity(
        type="opportunity_posted",
        actor_id=input.creator_id,
        actor_name=creator_name,
        content=f"{creator_name} posted a new opportunity: {opportunity.title}",
        metadata={"opportunity_id": opportunity.id, "type": opportunity.type}
    )
    
    return opportunity

@api_router.get("/opportunities", response_model=List[Opportunity])
async def get_opportunities(type: Optional[str] = None, status: Optional[str] = None, limit: int = 50):
    query = {}
    if type:
        query["type"] = type
    if status:
        query["status"] = status
    
    opportunities = await db.opportunities.find(query, {"_id": 0}).sort("created_at", -1).to_list(limit)
    for opp in opportunities:
        deserialize_datetime(opp)
    return opportunities

@api_router.get("/opportunities/{opportunity_id}", response_model=Opportunity)
async def get_opportunity(opportunity_id: str):
    opportunity = await db.opportunities.find_one({"id": opportunity_id}, {"_id": 0})
    if not opportunity:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    deserialize_datetime(opportunity)
    return opportunity

@api_router.post("/opportunities/{opportunity_id}/apply")
async def apply_opportunity(opportunity_id: str, profile_id: str):
    result = await db.opportunities.update_one(
        {"id": opportunity_id},
        {"$addToSet": {"applicants": profile_id}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Opportunity not found")
    
    return {"message": "Application submitted"}

# Feed Routes
@api_router.get("/feed", response_model=List[Activity])
async def get_feed(limit: int = 50):
    activities = await db.activities.find({}, {"_id": 0}).sort("timestamp", -1).to_list(limit)
    for activity in activities:
        deserialize_datetime(activity, ['timestamp'])
    return activities

# Search Route
@api_router.get("/search")
async def search(q: str = "", type: Optional[str] = None, skills: Optional[str] = None):
    results = {
        "profiles": [],
        "projects": [],
        "opportunities": []
    }
    
    # Search profiles
    if not type or type == "profiles":
        query = {}
        if q:
            query["$or"] = [
                {"name": {"$regex": q, "$options": "i"}},
                {"bio": {"$regex": q, "$options": "i"}},
                {"skills": {"$regex": q, "$options": "i"}}
            ]
        if skills:
            skill_list = [s.strip() for s in skills.split(",")]
            query["skills"] = {"$in": skill_list}
        
        results["profiles"] = await db.profiles.find(query, {"_id": 0}).to_list(20)
    
    # Search projects
    if not type or type == "projects":
        query = {}
        if q:
            query["$or"] = [
                {"title": {"$regex": q, "$options": "i"}},
                {"description": {"$regex": q, "$options": "i"}},
                {"tech_stack": {"$regex": q, "$options": "i"}}
            ]
        if skills:
            skill_list = [s.strip() for s in skills.split(",")]
            query["tech_stack"] = {"$in": skill_list}
        
        results["projects"] = await db.projects.find(query, {"_id": 0}).to_list(20)
    
    # Search opportunities
    if not type or type == "opportunities":
        query = {}
        if q:
            query["$or"] = [
                {"title": {"$regex": q, "$options": "i"}},
                {"description": {"$regex": q, "$options": "i"}},
                {"skills_needed": {"$regex": q, "$options": "i"}}
            ]
        if skills:
            skill_list = [s.strip() for s in skills.split(",")]
            query["skills_needed"] = {"$in": skill_list}
        
        results["opportunities"] = await db.opportunities.find(query, {"_id": 0}).to_list(20)
    
    return results

# Stats Routes
@api_router.get("/stats/tech-trends")
async def get_tech_trends():
    """Aggregate tech stack data across all projects"""
    projects = await db.projects.find({}, {"_id": 0, "tech_stack": 1}).to_list(1000)
    
    tech_count = {}
    for project in projects:
        for tech in project.get('tech_stack', []):
            tech_count[tech] = tech_count.get(tech, 0) + 1
    
    # Sort by count
    sorted_tech = sorted(tech_count.items(), key=lambda x: x[1], reverse=True)
    
    return {
        "trending": [{"name": tech, "count": count} for tech, count in sorted_tech[:10]],
        "all": [{"name": tech, "count": count} for tech, count in sorted_tech]
    }

@api_router.get("/stats/platform")
async def get_platform_stats():
    """Get overall platform statistics"""
    total_profiles = await db.profiles.count_documents({})
    total_projects = await db.projects.count_documents({})
    total_opportunities = await db.opportunities.count_documents({})
    active_projects = await db.projects.count_documents({"status": "active"})
    open_opportunities = await db.opportunities.count_documents({"status": "open"})
    
    return {
        "total_profiles": total_profiles,
        "total_projects": total_projects,
        "total_opportunities": total_opportunities,
        "active_projects": active_projects,
        "open_opportunities": open_opportunities
    }

# Badge Routes
@api_router.get("/badges", response_model=List[Badge])
async def get_badges():
    badges = await db.badges.find({}, {"_id": 0}).to_list(100)
    return badges

@api_router.get("/profiles/{profile_id}/badges", response_model=List[UserBadge])
async def get_user_badges(profile_id: str):
    user_badges = await db.user_badges.find({"user_id": profile_id}, {"_id": 0}).to_list(100)
    for badge in user_badges:
        deserialize_datetime(badge, ['earned_at'])
    return user_badges

# Mentorship Routes
@api_router.post("/mentorship", response_model=Mentorship)
async def create_mentorship(input: MentorshipCreate):
    # Get mentor and mentee names
    mentor = await db.profiles.find_one({"id": input.mentor_id}, {"_id": 0})
    mentee = await db.profiles.find_one({"id": input.mentee_id}, {"_id": 0})
    
    mentorship = Mentorship(
        **input.model_dump(),
        mentor_name=mentor['name'] if mentor else "Unknown",
        mentee_name=mentee['name'] if mentee else "Unknown"
    )
    doc = serialize_datetime(mentorship.model_dump())
    await db.mentorships.insert_one(doc)
    
    return mentorship

@api_router.get("/mentorship", response_model=List[Mentorship])
async def get_mentorships(profile_id: Optional[str] = None, status: Optional[str] = None):
    query = {}
    if profile_id:
        query["$or"] = [{"mentor_id": profile_id}, {"mentee_id": profile_id}]
    if status:
        query["status"] = status
    
    mentorships = await db.mentorships.find(query, {"_id": 0}).to_list(100)
    for m in mentorships:
        deserialize_datetime(m)
    return mentorships

@api_router.put("/mentorship/{mentorship_id}")
async def update_mentorship(mentorship_id: str, status: str):
    result = await db.mentorships.update_one(
        {"id": mentorship_id},
        {"$set": {"status": status}}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Mentorship not found")
    
    return {"message": "Mentorship updated"}

# Seed initial badges
@api_router.post("/seed/badges")
async def seed_badges():
    """Seed initial badges (run once)"""
    existing = await db.badges.count_documents({})
    if existing > 0:
        return {"message": "Badges already seeded"}
    
    badges_data = [
        {"name": "First Steps", "description": "Created your first profile", "icon": "🌟", "criteria": "first_profile", "rarity": "common"},
        {"name": "Project Pioneer", "description": "Created your first project", "icon": "🚀", "criteria": "first_project", "rarity": "common"},
        {"name": "Tech Explorer", "description": "Added 5+ skills to your profile", "icon": "🔧", "criteria": "5_skills", "rarity": "rare"},
        {"name": "Builder", "description": "Created 5 projects", "icon": "🏗️", "criteria": "5_projects", "rarity": "epic"},
        {"name": "Team Player", "description": "Joined 3 different projects", "icon": "🤝", "criteria": "3_joins", "rarity": "rare"},
        {"name": "Mentor", "description": "Mentored 3 developers", "icon": "🎓", "criteria": "3_mentees", "rarity": "epic"},
        {"name": "Early Adopter", "description": "Joined BuildSpace early", "icon": "⚡", "criteria": "early_user", "rarity": "legendary"}
    ]
    
    for badge_data in badges_data:
        badge = Badge(**badge_data)
        doc = serialize_datetime(badge.model_dump())
        await db.badges.insert_one(doc)
    
    return {"message": f"Seeded {len(badges_data)} badges"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

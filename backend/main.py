from utils.logger import logger
from contextlib import asynccontextmanager
from typing import List, Dict, Any, Optional
import os
import datetime
import json
import asyncio
import asyncio.subprocess
import logging

logger = logging.getLogger(__name__)

# Standard imports only at top level for faster load
from fastapi import FastAPI, UploadFile, File, HTTPException, Form, status, Depends, Request
from fastapi.responses import FileResponse, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

import database
import models
import auth
from sqlalchemy.orm import Session
from agent import get_agent_response
from ocr_service import get_available_engines, extract_text_from_image, extract_text_from_pdf
from redactor_service import PDFRedactor
from langchain_core.prompts import ChatPromptTemplate
import redis
import json

# ── Redis Initialization ──
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
try:
    redis_client = redis.from_url(REDIS_URL, decode_responses=True)
    logger.info("Connected to Redis")
except Exception as e:
    redis_client = None
    logger.error(f"Redis connection failed: {e}")


# ---------------------------------------------------------------------------
# Lifespan — opens / closes the SQLite checkpointer cleanly
# ---------------------------------------------------------------------------
from agent import init_checkpointer, close_checkpointer

@asynccontextmanager
async def lifespan(app: FastAPI):
    # ── Database Initialization ──
    from database import engine
    from models import Base
    await asyncio.to_thread(Base.metadata.create_all, bind=engine)
    
    # ── LLM & Agent Initialization ──
    from agent import init_checkpointer
    from llm_factory import get_llm
    
    await init_checkpointer()
    # Pre-initialize LLM (lazy initialization happens here)
    await asyncio.to_thread(get_llm)
    
    yield
    
    from agent import close_checkpointer
    await close_checkpointer()

# ---------------------------------------------------------------------------
# App
# ---------------------------------------------------------------------------
limiter = Limiter(key_func=get_remote_address)
app = FastAPI(
    title="Brain Half API",
    description="AI-powered career productivity suite",
    version="2.0.0",
    lifespan=lifespan,
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── GZip Middleware ──
from starlette.middleware.gzip import GZipMiddleware
app.add_middleware(GZipMiddleware, minimum_size=500)

# ── CORS ──
FRONTEND_URL = os.getenv("FRONTEND_URL", "*")
if FRONTEND_URL == "*":
    allow_origins = ["*"]
else:
    allow_origins = [url.strip() for url in FRONTEND_URL.split(",") if url.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Request Logging Middleware ──
import time

@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = round((time.time() - start_time) * 1000, 1)
    if request.url.path not in ["/health", "/favicon.ico"]:
        logger.info(f"{request.method} {request.url.path} → {response.status_code} ({duration}ms)")
    return response

# ── Health Check ──
@app.get("/health", tags=["System"])
async def health_check():
    """Health check endpoint for monitoring and load balancers."""
    health = {
        "status": "healthy",
        "version": "2.0.0",
        "timestamp": datetime.datetime.utcnow().isoformat(),
    }

    # Check Redis
    try:
        if redis_client:
            redis_client.ping()
            health["redis"] = "connected"
        else:
            health["redis"] = "not configured"
    except Exception:
        health["redis"] = "disconnected"
        health["status"] = "degraded"

    # Check Database
    try:
        db = next(database.get_db())
        db.execute(models.text("SELECT 1"))
        health["database"] = "connected"
        db.close()
    except Exception:
        health["database"] = "disconnected"
        health["status"] = "unhealthy"

    status_code = 200 if health["status"] != "unhealthy" else 503
    from fastapi.responses import JSONResponse
    return JSONResponse(content=health, status_code=status_code)

# ── Routing ──
from password_reset_routes import router as auth_router
from blog_routes import router as blog_router, admin_router as blog_admin_router

# ── Sitemap Generation ──
@app.get("/sitemap.xml")
async def get_sitemap(db: Session = Depends(database.get_db)):
    # Fetch base URL from environment (default to brainhalf.com if not set)
    base_url = os.getenv("SITEMAP_BASE_URL", "https://brainhalf.com").rstrip("/")
    static_pages = [
        "", "/cv-builder", "/extractor", "/pdf-merger",
        "/document-to-pdf", "/redaction-tool", "/blogs", "/contact"
    ]

    # Fetch published blogs
    blogs = db.query(models.BlogPost).filter(models.BlogPost.status == "published").all()

    xml_content = '<?xml version="1.0" encoding="UTF-8"?>\n'
    xml_content += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'

    # Static pages
    for page in static_pages:
        xml_content += f'  <url>\n    <loc>{base_url}{page}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n'

    # Dynamic blog pages
    for blog in blogs:
        lastmod = blog.updated_at.date().isoformat() if blog.updated_at else blog.created_at.date().isoformat()
        xml_content += f'  <url>\n    <loc>{base_url}/blogs/{blog.slug}</loc>\n    <lastmod>{lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>\n'

    xml_content += '</urlset>'
    return Response(content=xml_content, media_type="application/xml")

app.include_router(auth_router)
app.include_router(blog_router)
app.include_router(blog_admin_router)

# Ensure uploads directory exists
UPLOAD_DIR = "uploads/profiles"
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Global lazy LLM getter
def get_llm():
    from llm_factory import get_llm
    return get_llm()

# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    thread_id: Optional[str] = "default"

class Token(BaseModel):
    access_token: str
    token_type: str

class CVSaveRequest(BaseModel):
    id: Optional[int] = None
    content: dict
    filename: str = "My CV"

class UserCreate(BaseModel):
    email: str
    password: str
    first_name: str
    last_name: str
    phone: str
    gender: str
    address: str

class UserResponse(BaseModel):
    id: int
    email: str
    first_name: str | None = None
    last_name: str | None = None
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class TextInput(BaseModel):
    text: str

class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None

class PasswordUpdate(BaseModel):
    old_password: str
    new_password: str


class ImproveRequest(BaseModel):
    text: str
    section: str = "general"

class ExtractedData(BaseModel):
    filename: str
    summary: str
    fields: Dict[str, Any]
    raw_text: str

class ContactRequest(BaseModel):
    name: str
    email: str
    subject: str
    message: str


# ---------------------------------------------------------------------------
# /chat
# ---------------------------------------------------------------------------

@app.post("/chat")
@limiter.limit("20/minute")
async def chat_with_agent(
    request: Request,
    chat_request: ChatRequest,
    db: Session = Depends(database.get_db),
    current_user: Optional[models.User] = Depends(auth.get_current_user_optional)
):
    try:
        user_prefix = f"user_{current_user.id}_" if current_user else "guest_"
        thread_id = chat_request.thread_id or "default"
        internal_thread_id = f"{user_prefix}{thread_id}"

        last_user_msg = next(
            (msg for msg in reversed(chat_request.messages) if msg.role == "user"),
            None,
        )

        if not last_user_msg:
            return {
                "role": "assistant",
                "content": "I'm ready to help! What's on your mind?",
                "cv_update": None,
                "download": None,
            }

        # If logged in, ensure thread exists and log user message
        if current_user:
            thread = db.query(models.ChatThread).filter(models.ChatThread.id == thread_id).first()
            if not thread:
                # Create default thread name from first message
                title = last_user_msg.content[:40] + ("..." if len(last_user_msg.content) > 40 else "")
                thread = models.ChatThread(id=thread_id, user_id=current_user.id, title=title)
                db.add(thread)
                db.commit()

            # Verify ownership
            if thread.user_id != current_user.id:
                raise HTTPException(status_code=403, detail="Access denied")

            user_msg_record = models.ChatMessage(
                thread_id=thread.id,
                user_id=current_user.id,
                role="user",
                content=last_user_msg.content,
            )
            db.add(user_msg_record)
            db.commit()

        # Get AI response
        result = await get_agent_response(
            user_message=last_user_msg.content,
            thread_id=internal_thread_id,
        )

        # If logged in, log assistant message
        if current_user:
            assistant_msg_record = models.ChatMessage(
                thread_id=thread_id,
                user_id=current_user.id,
                role="assistant",
                content=result["reply"],
                cv_snapshot=result.get("cv_update")
            )
            db.add(assistant_msg_record)
            db.commit()
            
            # Invalidate cache on chat change if it affects CV
            if result.get("cv_update") and redis_client:
                try:
                    redis_client.delete(f"cv_list:{current_user.id}")
                except: pass

        return {
            "role": "assistant",
            "content": result["reply"],
            "cv_update": result.get("cv_update"),   # dict or None
            "download": result.get("download"),      # path string or None
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"CHAT ERROR: {e}")
        raise HTTPException(status_code=500, detail=f"AI Agent Error: {str(e)}")

@app.get("/chat/threads")
async def get_threads(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    threads = db.query(models.ChatThread).filter(models.ChatThread.user_id == current_user.id).order_by(models.ChatThread.updated_at.desc()).all()
    return {"threads": threads}

@app.post("/chat/threads")
async def create_thread(
    request: Request,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    body = await request.json()
    title = body.get("title", "New Chat")
    import uuid
    thread_id = str(uuid.uuid4())
    
    new_thread = models.ChatThread(id=thread_id, user_id=current_user.id, title=title)
    db.add(new_thread)
    db.commit()
    return {"thread_id": thread_id, "title": title}

@app.get("/chat/threads/{thread_id}/messages")
async def get_thread_messages(
    thread_id: str,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    thread = db.query(models.ChatThread).filter(models.ChatThread.id == thread_id).first()
    if not thread:
        return {"messages": []}
    if thread.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    messages = db.query(models.ChatMessage).filter(models.ChatMessage.thread_id == thread_id).order_by(models.ChatMessage.created_at.asc()).all()
    return {"messages": messages}

@app.delete("/chat/threads/{thread_id}")
async def delete_thread(
    thread_id: str,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    thread = db.query(models.ChatThread).filter(models.ChatThread.id == thread_id).first()
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    if thread.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    db.query(models.ChatMessage).filter(models.ChatMessage.thread_id == thread_id).delete()
    db.delete(thread)
    db.commit()
    return {"status": "success"}


# ---------------------------------------------------------------------------
# /upload  (OCR + structured extraction)
# ---------------------------------------------------------------------------

@app.get("/ocr/engines")
async def list_ocr_engines():
    return {"engines": get_available_engines()}


@app.post("/upload")
async def upload_files(
    files: List[UploadFile] = File(...),
    schema: str = Form(None),
    ocr_engine: str = Form("tesseract"),
):
    tasks = [process_single_file(f, schema, ocr_engine) for f in files]
    results = await asyncio.gather(*tasks)
    return results


async def process_single_file(
    file: UploadFile, schema: Optional[str] = None, ocr_engine: str = "tesseract"
) -> dict:
    try:
        content = await file.read()

        if file.content_type.startswith("image/"):
            text = extract_text_from_image(content, engine=ocr_engine)
        elif file.content_type == "application/pdf":
            text = extract_text_from_pdf(content, engine=ocr_engine)
        else:
            return {"filename": file.filename, "summary": "Error",
                    "fields": {"error": "Unsupported file type"}, "raw_text": ""}

        if not text.strip():
            return {"filename": file.filename, "summary": "Error",
                    "fields": {"error": "No text extracted"}, "raw_text": ""}

        if schema:
            instruction_text = (
                f"Extract SPECIFICALLY the following fields: {schema}. "
                "Do not invent fields not asked for. "
                "Each requested field MUST be its own separate key in the 'fields' dictionary."
            )
        else:
            instruction_text = (
                "Identify ALL distinct entities such as Names, Dates, Amounts, Addresses, "
                "Phone Numbers, Invoice Numbers, Vendor Names, Items, Quantities, Totals, "
                "and any other distinct fields. "
                "CRITICAL: Each piece of information MUST be its own SEPARATE key in the 'fields' dictionary. "
                "Do NOT combine multiple values into a single key or a single text blob."
            )

        system_prompt = f"""You are an AI data extraction assistant.
Analyze the following text extracted from a document.
{instruction_text}
Return ONLY valid JSON. No markdown, no explanation.
Structure:
{{{{
    "summary": "Brief one-line summary of the document",
    "fields": {{{{
        "field_name_1": "value_1",
        "field_name_2": "value_2"
    }}}}
}}}}"""

        chain = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "{text}"),
        ]) | get_llm()

        result = await chain.ainvoke({"text": text})

        cleaned = result.content.strip().removeprefix("```json").removesuffix("```").strip()
        try:
            data = json.loads(cleaned)
            return {
                "filename": file.filename,
                "summary": data.get("summary", ""),
                "fields": data.get("fields", {}),
                "raw_text": text,
            }
        except Exception:
            return {
                "filename": file.filename,
                "summary": "Error parsing LLM response",
                "fields": {"raw_response": result.content},
                "raw_text": text,
            }

    except Exception as e:
        return {"filename": file.filename, "summary": "Processing Error",
                "fields": {"error": str(e)}, "raw_text": ""}


class RefineRequest(BaseModel):
    current_data: Dict[str, Any]
    raw_text: str
    instructions: str

# ---------------------------------------------------------------------------
# /refine (Intelligent correction)
# ---------------------------------------------------------------------------

@app.post("/refine")
async def refine_extraction(request: RefineRequest):
    try:
        system_prompt = f"""You are an expert data refinement assistant.
Your goal is to correct and improve structured data based on user instructions and the raw text provided.

CURRENT DATA:
{json.dumps(request.current_data, indent=2)}

USER INSTRUCTIONS:
{request.instructions}

RAW DOCUMENT TEXT:
{request.raw_text}

Analyze the instructions and the raw text to produce a CORRECTED version of the 'fields' and 'summary'.
Return ONLY valid JSON. No markdown, no explanation.
Structure:
{{{{
    "summary": "Brief updated summary",
    "fields": {{{{
        "key": "updated_value"
    }}}}
}}}}"""

        chain = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "Refine the extraction based on my instructions."),
        ]) | get_llm()

        result = await chain.ainvoke({})
        cleaned = result.content.strip().removeprefix("```json").removesuffix("```").strip()
        return json.loads(cleaned)

    except Exception as e:
        logger.error(f"REFINE ERROR: {e}")
        raise HTTPException(status_code=500, detail=str(e))





# ---------------------------------------------------------------------------
# /cv/improve
# ---------------------------------------------------------------------------

@app.post("/cv/improve")
async def improve_cv_text(request: ImproveRequest):
    system_prompt = f"""You are a professional CV editor.
Improve the following text for a {request.section} section of a resume.
Make it more professional, impactful, and concise. Use active verbs.
Return ONLY the improved text, no explanations."""

    chain = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        ("human", "{text}"),
    ]) | get_llm()
    result = await chain.ainvoke({"text": request.text})
    return {"improved_text": result.content.strip()}


# ---------------------------------------------------------------------------
# Auth routes
# ---------------------------------------------------------------------------

@app.post("/signup", response_model=Token)
@limiter.limit("5/minute")
async def signup(request: Request, user: UserCreate, db: Session = Depends(database.get_db)):
    if auth.get_user(db, email=user.email):
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(
        email=user.email,
        hashed_password=hashed_password,
        first_name=user.first_name,
        last_name=user.last_name,
        phone=user.phone,
        gender=user.gender,
        address=user.address,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    from datetime import timedelta
    expires = timedelta(minutes=int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")))
    token = auth.create_access_token(data={"sub": new_user.email}, expires_delta=expires)
    return {"access_token": token, "token_type": "bearer"}


@app.post("/token", response_model=Token)
@limiter.limit("5/minute")
async def login(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(database.get_db),
):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    from datetime import timedelta
    expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    token = auth.create_access_token(data={"sub": user.email}, expires_delta=expires)
    return {"access_token": token, "token_type": "bearer"}


@app.get("/users/me")
async def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return {
        "email": current_user.email, 
        "id": current_user.id,
        "first_name": current_user.first_name,
        "last_name": current_user.last_name,
        "avatar_url": current_user.avatar_url,
        "is_admin": current_user.is_admin,
        "created_at": current_user.created_at
    }

@app.put("/users/me/profile")
async def update_profile(
    data: UserUpdate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if data.first_name is not None:
        current_user.first_name = data.first_name
    if data.last_name is not None:
        current_user.last_name = data.last_name
    if data.email is not None:
        # Check if email is already taken
        if data.email != current_user.email:
            existing = auth.get_user(db, email=data.email)
            if existing: raise HTTPException(status_code=400, detail="Email already taken")
            current_user.email = data.email
            
    db.commit()
    db.refresh(current_user)
    return {"message": "Profile updated", "user": {"first_name": current_user.first_name, "last_name": current_user.last_name, "email": current_user.email}}

@app.put("/users/me/password")
async def update_password(
    data: PasswordUpdate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if not auth.verify_password(data.old_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect old password")
    
    current_user.hashed_password = auth.get_password_hash(data.new_password)
    db.commit()
    return {"message": "Password updated successfully"}

@app.post("/users/me/photo")
async def upload_photo(
    file: UploadFile = File(...),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Only images are allowed")
    
    # Save file
    import uuid
    ext = file.filename.split(".")[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    file_path = f"{UPLOAD_DIR}/{filename}"
    
    with open(file_path, "wb") as f:
        f.write(await file.read())
    
    # Update DB
    avatar_url = f"/users/profiles/{filename}"
    current_user.avatar_url = avatar_url
    db.commit()
    
    return {"avatar_url": avatar_url}

@app.get("/users/profiles/{filename}")
async def get_profile_photo(filename: str):
    file_path = f"{UPLOAD_DIR}/{filename}"
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Photo not found")
    return FileResponse(file_path)


# ---------------------------------------------------------------------------
# CV persistence
# ---------------------------------------------------------------------------

@app.post("/cv/save")
async def save_cv(
    cv_data: CVSaveRequest,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    content_str = json.dumps(cv_data.content)
    
    if cv_data.id:
        existing = (
            db.query(models.CV)
            .filter(models.CV.id == cv_data.id, models.CV.user_id == current_user.id)
            .first()
        )
        if not existing:
            raise HTTPException(status_code=404, detail="CV not found or access denied")
        
        existing.content = content_str
        existing.filename = cv_data.filename
        db.commit()
        cv_id = existing.id
    else:
        new_cv = models.CV(
            user_id=current_user.id,
            filename=cv_data.filename,
            content=content_str,
        )
        db.add(new_cv)
        db.commit()
        db.refresh(new_cv)
        cv_id = new_cv.id

    # Invalidate Cache 🚀
    if redis_client:
        try:
            redis_client.delete(f"cv_list:{current_user.id}")
            # Delete specific load caches
            prefix = f"cv_load:{current_user.id}:*"
            # Note: redis.delete pattern doesn't work directly with wildcard in some clients
            # but we can at least delete the current/latest one
            redis_client.delete(f"cv_load:{current_user.id}:{cv_id or 'latest'}")
            redis_client.delete(f"cv_load:{current_user.id}:latest")
        except: pass

    return {"status": "success", "message": "CV saved successfully", "cv_id": cv_id}

@app.get("/cv/list")
async def list_cvs(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    cache_key = f"cv_list:{current_user.id}"
    if redis_client:
        try:
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
        except: pass

    cvs = (
        db.query(models.CV)
        .filter(models.CV.user_id == current_user.id)
        .order_by(models.CV.updated_at.desc())
        .all()
    )
    res = [
        {
            "id": cv.id,
            "filename": cv.filename,
            "updated_at": cv.updated_at.isoformat() if cv.updated_at else cv.created_at.isoformat(),
            "type": "Professional"
        }
        for cv in cvs
    ]

    if redis_client:
        try:
            redis_client.setex(cache_key, 600, json.dumps(res))
        except: pass

    return res

@app.get("/cv")
@app.get("/cv/load")
async def load_cv(
    cv_id: Optional[int] = None,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    cache_key = f"cv_load:{current_user.id}:{cv_id or 'latest'}"
    if redis_client:
        try:
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
        except: pass

    query = db.query(models.CV).filter(models.CV.user_id == current_user.id)
    
    if cv_id:
        cv = query.filter(models.CV.id == cv_id).first()
    else:
        cv = query.order_by(models.CV.created_at.desc()).first()

    if not cv or not cv.content:
        return {"content": None}

    res = {"content": json.loads(cv.content), "filename": cv.filename, "id": cv.id}
    
    if redis_client:
        try:
            redis_client.setex(cache_key, 300, json.dumps(res))
        except: pass

    return res

@app.delete("/cv/{cv_id}")
async def delete_cv(
    cv_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    cv = (
        db.query(models.CV)
        .filter(models.CV.id == cv_id, models.CV.user_id == current_user.id)
        .first()
    )
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found or access denied")

    db.delete(cv)
    db.commit()
    return {"status": "success", "message": "CV deleted successfully"}


from fastapi.responses import StreamingResponse
import io

@app.get("/download")
async def download_cv(
    cv_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    cv = (
        db.query(models.CV)
        .filter(
            models.CV.id == cv_id,
            models.CV.user_id == current_user.id
        )
        .first()
    )
    if not cv:
        raise HTTPException(status_code=404, detail="CV not found or access denied")

    cv_data = json.loads(cv.content)
    filename = cv.filename or "cv.json"
    
    # Return JSON for now (future: PDF)
    json_str = json.dumps(cv_data, indent=2)
    return StreamingResponse(
        io.BytesIO(json_str.encode("utf-8")),
        media_type="application/json",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}.json"',
            "Access-Control-Expose-Headers": "Content-Disposition",
        }
    )

# ---------------------------------------------------------------------------
# /redact (Smart PII Redaction)
# ---------------------------------------------------------------------------
from starlette.background import BackgroundTasks

@app.post("/redact")
@app.post("/api/redact")
async def redact_pdf(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    categories: str = Form("EMAIL,PHONE,SSN,CREDIT_CARD")
):
    """
    Sanitize a PDF by permanently redacting PII and scrubbing metadata.
    """
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported for redaction.")

    # Unique temporary paths
    import uuid
    unique_id = str(uuid.uuid4())
    temp_input = f"temp_in_{unique_id}.pdf"
    temp_output = f"temp_out_{unique_id}.pdf"

    async def cleanup_files():
        await asyncio.sleep(60) # Wait for download to likely complete
        for p in [temp_input, temp_output]:
            if os.path.exists(p):
                try:
                    os.remove(p)
                except:
                    pass

    try:
        # Save uploaded file to temp path
        content = await file.read()
        with open(temp_input, "wb") as f:
            f.write(content)

        # Initialize and run redactor
        category_list = [cat.strip() for cat in categories.split(",") if cat.strip()]
        redactor = PDFRedactor(temp_input, temp_output)
        redactor.redact(categories=category_list)

        # Add background cleanup
        background_tasks.add_task(cleanup_files)

        # Return the redacted file
        return FileResponse(
            temp_output,
            media_type="application/pdf",
            filename=f"{file.filename.replace('.pdf', '')}_redacted.pdf",
            headers={"Access-Control-Expose-Headers": "Content-Disposition"}
        )

    except Exception as e:
        # Emergency cleanup on failure
        if os.path.exists(temp_input): os.remove(temp_input)
        if os.path.exists(temp_output): os.remove(temp_output)
        logger.error(f"Redaction API Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# ---------------------------------------------------------------------------
# /convert-to-pdf (Document to PDF)
# ---------------------------------------------------------------------------

@app.post("/api/convert-to-pdf")
async def convert_to_pdf(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...)
):
    """
    Converts DOCX, DOC, PPT, or PPTX to PDF using LibreOffice Headless via subprocess.
    """
    valid_extensions = (".doc", ".docx", ".ppt", ".pptx")
    filename_lower = file.filename.lower()
    
    if not filename_lower.endswith(valid_extensions):
        raise HTTPException(status_code=400, detail="Only Word and PowerPoint files are supported.")

    import uuid
    unique_id = str(uuid.uuid4())
    temp_dir = f"temp_convert_{unique_id}"
    os.makedirs(temp_dir, exist_ok=True)
    
    # Secure filename
    safe_filename = file.filename.replace(" ", "_").replace("/", "_")
    input_path = os.path.join(temp_dir, safe_filename)
    
    try:
        content = await file.read()
        with open(input_path, "wb") as f:
            f.write(content)

        # LibreOffice needs a writable HOME when running as a systemd service
        lo_home = os.path.join(temp_dir, "lo_home")
        os.makedirs(lo_home, exist_ok=True)

        # Execute LibreOffice Headless with private UserInstallation profile
        # Use -env:UserInstallation to ensure it doesn't conflict with existing profiles
        proc = await asyncio.create_subprocess_exec(
            "/usr/bin/soffice",
            "--headless",
            "--norestore",
            "--nofirststartwizard",
            "-env:UserInstallation=file://" + os.path.abspath(lo_home),
            "--convert-to", "pdf",
            input_path,
            "--outdir", temp_dir,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            env={**os.environ, "HOME": lo_home, "LANG": "en_US.UTF-8"}
        )

        try:
            stdout, stderr = await asyncio.wait_for(proc.communicate(), timeout=90)
        except asyncio.TimeoutError:
            proc.kill()
            raise Exception("Conversion timed out after 90 seconds.")

        if proc.returncode != 0:
            error_msg = stderr.decode(errors="replace") if stderr else "Unknown conversion error"
            raise Exception(f"LibreOffice Error: {error_msg}")

        pdf_filename = safe_filename.rsplit(".", 1)[0] + ".pdf"
        output_path = os.path.join(temp_dir, pdf_filename)

        if not os.path.exists(output_path):
            # Check if it was renamed (sometimes happens if safe_filename isn't perfectly safe)
            files_found = os.listdir(temp_dir)
            pdf_files = [f for f in files_found if f.endswith(".pdf")]
            if pdf_files:
                output_path = os.path.join(temp_dir, pdf_files[0])
            else:
                raise Exception(f"Conversion completed but output PDF not found. Files in dir: {files_found}")

        # Cleanup after download
        async def cleanup_files():
            await asyncio.sleep(60)
            import shutil
            if os.path.exists(temp_dir):
                shutil.rmtree(temp_dir, ignore_errors=True)

        background_tasks.add_task(cleanup_files)

        return FileResponse(
            output_path,
            media_type="application/pdf",
            filename=file.filename.rsplit(".", 1)[0] + ".pdf",
            headers={"Access-Control-Expose-Headers": "Content-Disposition"}
        )

    except Exception as e:
        import shutil
        if os.path.exists(temp_dir):
            shutil.rmtree(temp_dir, ignore_errors=True)
        logger.error(f"Conversion API Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# ---------------------------------------------------------------------------
# /contact
# ---------------------------------------------------------------------------
from email_utils import send_contact_email

@app.post("/contact")
async def contact_form(request: ContactRequest):
    try:
        await send_contact_email(
            name=request.name,
            email=request.email,
            subject=request.subject,
            message_body=request.message
        )
        return {"status": "success", "message": "Your message has been sent successfully!"}
    except Exception as e:
        logger.error(f"CONTACT ERROR: {e}")
        raise HTTPException(status_code=500, detail="Failed to send message. Please try again later.")

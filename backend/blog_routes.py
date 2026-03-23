from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
import json

import models
from database import get_db
import blog_schemas as schemas
from auth import get_current_user
from utils.storage import upload_and_optimize, delete_image
from utils.slugs import slugify

router = APIRouter(prefix="/blogs", tags=["Blog System"])
admin_router = APIRouter(prefix="/admin-blog", tags=["Blog Admin"])

# --- Helper: Check Admin Status ---
def check_admin(user: models.User = Depends(get_current_user)):
    if not user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to access these admin features."
        )
    return user

# --- PUBLIC BLOG ENDPOINTS ---

@router.get("/", response_model=List[schemas.BlogOut])
def list_blogs(
    db: Session = Depends(get_db), 
    skip: int = 0, 
    limit: int = 10,
    q: Optional[str] = None,
    category: Optional[str] = None,
    tag: Optional[str] = None
):
    """Retrieves all published blogs with filters and pagination."""
    query = db.query(models.BlogPost).filter(models.BlogPost.status == "published")
    if q:
        query = query.filter(models.BlogPost.title.ilike(f"%{q}%"))
    if category:
        query = query.filter(models.BlogPost.category == category)
    if tag:
        query = query.filter(models.BlogPost.tags.ilike(f"%{tag}%"))
    
    return query.order_by(models.BlogPost.published_at.desc()).offset(skip).limit(limit).all()

@router.get("/{slug}", response_model=schemas.BlogOut)
def get_blog_by_slug(slug: str, db: Session = Depends(get_db)):
    """Retrieves a single published blog by its slug."""
    post = db.query(models.BlogPost).filter(
        models.BlogPost.slug == slug, 
        models.BlogPost.status == "published"
    ).first()
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found.")
    return post

@router.get("/related/{id}", response_model=List[schemas.BlogOut])
def related_blogs(id: int, db: Session = Depends(get_db)):
    """Suggests related articles based on the same category."""
    post = db.query(models.BlogPost).filter(models.BlogPost.id == id).first()
    if not post:
        return []
    
    related = db.query(models.BlogPost).filter(
        models.BlogPost.status == "published",
        models.BlogPost.category == post.category,
        models.BlogPost.id != post.id
    ).limit(3).all()
    
    return related

# --- ADMIN BLOG ENDPOINTS ---

@admin_router.get("/all", response_model=List[schemas.BlogOut])
def admin_list_blogs(
    db: Session = Depends(get_db), 
    admin: models.User = Depends(check_admin)
):
    """Admin only: list all blogs (including drafts)."""
    return db.query(models.BlogPost).order_by(models.BlogPost.created_at.desc()).all()

@admin_router.post("/", response_model=schemas.BlogOut)
def create_blog(
    blog_data: schemas.BlogCreate, 
    db: Session = Depends(get_db), 
    admin: models.User = Depends(check_admin)
):
    """Admion only: create a new blog post."""
    # Generate unique slug
    base_slug = blog_data.slug or slugify(blog_data.title)
    final_slug = base_slug
    # Simple deduplication (improved later if needed)
    counter = 1
    while db.query(models.BlogPost).filter(models.BlogPost.slug == final_slug).first():
        final_slug = f"{base_slug}-{counter}"
        counter += 1
    
    post = models.BlogPost(
        **blog_data.model_dump(exclude={"slug"}),
        slug=final_slug,
        author_id=admin.id
    )
    if blog_data.status == "published":
        post.published_at = datetime.utcnow()
    
    db.add(post)
    db.commit()
    db.refresh(post)
    return post

@admin_router.put("/{id}", response_model=schemas.BlogOut)
def update_blog(
    id: int, 
    blog_update: schemas.BlogUpdate, 
    db: Session = Depends(get_db), 
    admin: models.User = Depends(check_admin)
):
    """Admin only: update an existing blog post."""
    post = db.query(models.BlogPost).filter(models.BlogPost.id == id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found.")
    
    update_data = blog_update.model_dump(exclude_unset=True)
    
    # If slug is changing, verify uniqueness
    if "slug" in update_data and update_data["slug"] != post.slug:
         # Deduplicate
         base_slug = update_data["slug"]
         final_slug = base_slug
         counter = 1
         while db.query(models.BlogPost).filter(models.BlogPost.slug == final_slug).first():
             final_slug = f"{base_slug}-{counter}"
             counter += 1
         update_data["slug"] = final_slug
    
    # Handle status change (set published_at if publishing)
    if "status" in update_data and update_data["status"] == "published" and post.status != "published":
        post.published_at = datetime.utcnow()

    for key, value in update_data.items():
        setattr(post, key, value)
    
    db.commit()
    db.refresh(post)
    return post

@admin_router.delete("/{id}")
def delete_blog(
    id: int, 
    db: Session = Depends(get_db), 
    admin: models.User = Depends(check_admin)
):
    """Admin only: delete a blog post and its featured image."""
    post = db.query(models.BlogPost).filter(models.BlogPost.id == id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Blog post not found.")
    
    if post.featured_image:
        delete_image(post.featured_image)
        
    db.delete(post)
    db.commit()
    return {"message": "Blog post deleted successfully."}

@admin_router.post("/upload-media")
async def upload_media(
    file: UploadFile = File(...), 
    admin: models.User = Depends(check_admin)
):
    """Admin only: upload and optimize media to WebP."""
    url = await upload_and_optimize(file)
    if not url:
        raise HTTPException(status_code=400, detail="Failed to upload/optimize image.")
    return {"url": url}

# --- USER MANAGEMENT ENDPOINTS ---

class UserAdminOut(BaseModel):
    id: int
    email: str
    first_name: Optional[str]
    last_name: Optional[str]
    phone: Optional[str]
    created_at: datetime
    is_admin: bool

    class Config:
        from_attributes = True

@admin_router.get("/users", response_model=List[UserAdminOut])
def get_admin_users(
    db: Session = Depends(get_db),
    admin: models.User = Depends(check_admin),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = None
):
    """Admin only: list all registered users with search and pagination."""
    query = db.query(models.User)
    
    if search:
        search_filter = f"%{search}%"
        query = query.filter(
            (models.User.email.ilike(search_filter)) |
            (models.User.first_name.ilike(search_filter)) |
            (models.User.last_name.ilike(search_filter))
        )
    
    return query.order_by(models.User.created_at.desc()).offset(skip).limit(limit).all()

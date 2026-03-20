from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, List

class BlogBase(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    title: str
    content: str
    meta_description: Optional[str] = None
    featured_image: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[str] = None
    status: Optional[str] = "draft"

class BlogCreate(BlogBase):
    slug: Optional[str] = None

class BlogUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    slug: Optional[str] = None
    meta_description: Optional[str] = None
    featured_image: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[str] = None
    status: Optional[str] = None

class UserOut(BaseModel):
    id: int
    email: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    avatar_url: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)

class BlogOut(BlogBase):
    id: int
    slug: str
    author_id: int
    author: Optional[UserOut] = None
    published_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

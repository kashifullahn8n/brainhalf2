from sqlalchemy import Column, Integer, String, ForeignKey, Text, DateTime, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "brainhalf_users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    gender = Column(String, nullable=True)
    address = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    cvs = relationship("CV", back_populates="owner")


class CV(Base):
    __tablename__ = "brainhalf_cvs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("brainhalf_users.id"), index=True)
    filename = Column(String, nullable=True)
    content = Column(Text, nullable=True)
    original_pdf_path = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    owner = relationship("User", back_populates="cvs")


class ChatThread(Base):
    __tablename__ = "brainhalf_chat_threads"

    id = Column(String, primary_key=True)
    user_id = Column(Integer, ForeignKey("brainhalf_users.id"), nullable=False, index=True)
    title = Column(String, default="New Chat")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User")


class ChatMessage(Base):
    __tablename__ = "brainhalf_chat_messages"

    id = Column(Integer, primary_key=True, autoincrement=True)
    thread_id = Column(String, ForeignKey("brainhalf_chat_threads.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("brainhalf_users.id"), nullable=False, index=True)
    role = Column(String)
    content = Column(Text)
    cv_snapshot = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    thread = relationship("ChatThread")
    user = relationship("User")
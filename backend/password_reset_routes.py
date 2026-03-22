from utils.logger import logger
from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, EmailStr
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from fastapi import Request
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import uuid

router = APIRouter()
limiter = Limiter(key_func=get_remote_address)

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

# In-memory token store
reset_tokens = {}

@router.post("/forgot-password")
@limiter.limit("3/minute")
async def forgot_password(req: Request, request: ForgotPasswordRequest):
    # Import locally to avoid circular dependencies
    import auth, database, email_utils
    
    db = next(database.get_db())
    user = auth.get_user(db, email=request.email)
    
    if not user:
        # For security, we simulate a success message even if email wasn't found
        return {"message": "If that email is registered, a reset link has been sent."}
    
    token = str(uuid.uuid4())
    reset_tokens[token] = {
        "email": user.email,
        "expires": datetime.utcnow() + timedelta(hours=1)
    }
    
    # Send the actual reset email asynchronously
    try:
        await email_utils.send_password_reset_email(user.email, token)
        logger.info(f"Password reset email sent to {user.email}")
    except Exception as e:
        logger.error(f"Failed to send reset email: {str(e)}")
        # We still return success to prevent email enumeration, but log the error
    
    return {"message": "If that email is registered, a reset link has been sent."}

@router.post("/reset-password")
@limiter.limit("5/minute")
async def reset_password(req: Request, request: ResetPasswordRequest):
    import auth, database
    
    token_data = reset_tokens.get(request.token)
    
    if not token_data or token_data["expires"] < datetime.utcnow():
        reset_tokens.pop(request.token, None)
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    
    db = next(database.get_db())
    email = token_data["email"]
    user = auth.get_user(db, email=email)
    
    if not user:
        raise HTTPException(status_code=404, detail="User no longer exists")
    
    user.hashed_password = auth.get_password_hash(request.new_password)
    db.commit()
    
    reset_tokens.pop(request.token, None)
    
    return {"message": "Password updated successfully"}

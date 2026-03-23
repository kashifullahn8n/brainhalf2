import sys
import os
from sqlalchemy import create_session
from sqlalchemy.orm import Session
from database import SessionLocal
import models

def make_admin(email: str):
    db: Session = SessionLocal()
    try:
        user = db.query(models.User).filter(models.User.email == email).first()
        if not user:
            print(f"User with email {email} not found.")
            return
        
        user.is_admin = True
        db.commit()
        print(f"User {email} is now an admin.")
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python make_admin.py <email>")
    else:
        make_admin(sys.argv[1])

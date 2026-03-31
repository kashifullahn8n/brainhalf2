import sys
import os
import asyncio
import models
from database import AsyncSessionLocal
from sqlalchemy import select

async def make_admin(email: str):
    async with AsyncSessionLocal() as db:
        stmt = select(models.User).where(models.User.email == email)
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()
        
        if not user:
            print(f"User {email} not found")
            return

        user.is_admin = True
        await db.commit()
        print(f"User {email} is now an admin")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python make_admin.py <email>")
    else:
        asyncio.run(make_admin(sys.argv[1]))

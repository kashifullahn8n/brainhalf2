import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from dotenv import load_dotenv

load_dotenv()

# Async DB URL: postgresql+asyncpg://...
# Accepts both DATABASE_URL (standard) and DB_URL (legacy) env vars
DB_URL = os.getenv("DATABASE_URL") or os.getenv("DB_URL", "postgresql://localhost:5432/brainhalf")
if DB_URL.startswith("postgresql://"):
    SQLALCHEMY_DATABASE_URL = DB_URL.replace("postgresql://", "postgresql+asyncpg://", 1)
elif DB_URL.startswith("postgres://"):
    SQLALCHEMY_DATABASE_URL = DB_URL.replace("postgres://", "postgresql+asyncpg://", 1)
else:
    SQLALCHEMY_DATABASE_URL = DB_URL

# Async engine with optimized pool settings for high concurrency
engine = create_async_engine(
    SQLALCHEMY_DATABASE_URL,
    echo=False,
    pool_size=20,
    max_overflow=10,
    pool_timeout=30,
    pool_recycle=1800,
)

# Async session factory
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

Base = declarative_base()

# Async dependency for FastAPI
async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()

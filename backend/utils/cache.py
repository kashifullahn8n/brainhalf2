import os
import json
import orjson
from typing import Any, Optional
from redis.asyncio import Redis, from_url
from utils.logger import logger

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")

class CacheManager:
    _instance: Optional[Redis] = None

    @classmethod
    async def get_client(cls) -> Redis:
        if cls._instance is None:
            try:
                cls._instance = from_url(REDIS_URL, decode_responses=True)
                await cls._instance.ping()
                logger.info("Connected to Redis (Async)")
            except Exception as e:
                logger.error(f"Redis connection failed: {e}")
                return None
        return cls._instance

    @classmethod
    async def get(cls, key: str) -> Optional[Any]:
        client = await cls.get_client()
        if not client: return None
        try:
            data = await client.get(key)
            return orjson.loads(data) if data else None
        except Exception as e:
            logger.error(f"Cache GET error for {key}: {e}")
            return None

    @classmethod
    async def set(cls, key: str, value: Any, expire: int = 3600):
        client = await cls.get_client()
        if not client: return
        try:
            await client.setex(key, expire, orjson.dumps(value))
        except Exception as e:
            logger.error(f"Cache SET error for {key}: {e}")

    @classmethod
    async def delete(cls, key: str):
        client = await cls.get_client()
        if not client: return
        try:
            await client.delete(key)
        except Exception as e:
            logger.error(f"Cache DELETE error for {key}: {e}")

    @classmethod
    async def close(cls):
        if cls._instance:
            await cls._instance.close()
            cls._instance = None

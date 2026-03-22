from utils.logger import logger
import os
import uuid
import io
from PIL import Image
from fastapi import UploadFile

# Local Storage settings
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOAD_ROOT = os.path.join(BASE_DIR, "uploads", "blog")

# Ensure directory exists
os.makedirs(UPLOAD_ROOT, exist_ok=True)

async def upload_and_optimize(file: UploadFile) -> str:
    """
    Saves an image to local storage after converting it to WebP format.
    Returns the relative URL for the image.
    """
    try:
        # Generate a unique filename
        ext = "webp"
        unique_id = uuid.uuid4().hex
        filename = f"{unique_id}.{ext}"
        save_path = os.path.join(UPLOAD_ROOT, filename)

        # Read file content
        content = await file.read()
        img = Image.open(io.BytesIO(content))

        # Convert to RGB if necessary (rgba to rgb for webp)
        if img.mode in ("RGBA", "P"):
            img = img.convert("RGB")

        # Save as WebP with 80% quality
        img.save(save_path, "WEBP", quality=80, optimize=True)

        # In production, this should return the full URL or a path Nginx can serve
        # For now, return a logical path
        return f"/uploads/blog/{filename}"
    except Exception as e:
        logger.error(f"Error optimizing image: {e}")
        return ""

def delete_image(path: str):
    """Deletes an image from local storage."""
    try:
        if not path:
            return
        # Convert URL path back to local path
        relative_path = path.replace("/uploads/blog/", "")
        local_path = os.path.join(UPLOAD_ROOT, relative_path)
        if os.path.exists(local_path):
            os.remove(local_path)
    except Exception as e:
        logger.error(f"Error deleting image: {e}")

import re
import unicodedata

def slugify(text: str) -> str:
    """
    Converts a string to a URL-friendly slug.
    Example: "How to Build a Blog!" -> "how-to-build-a-blog"
    """
    text = unicodedata.normalize('NFKD', text)
    text = text.encode('ascii', 'ignore').decode('ascii')
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[-\s]+', '-', text)
    return text

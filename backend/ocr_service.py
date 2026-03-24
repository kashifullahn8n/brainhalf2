from utils.lambda_client import processor
import base64
import logging
from PIL import Image
import io
import pypdf

logger = logging.getLogger(__name__)

def get_available_engines() -> list[dict]:
    """Return a list of available OCR engines."""
    return [
        {
            "id": "lambda-ocr",
            "name": "Cloud OCR (AWS Lambda)",
            "description": "Powerful cloud OCR using Tesseract 5.0. No server overhead.",
        }
    ]

# ---------- Image OCR ----------

def extract_text_from_image(image_bytes: bytes, engine: str = "lambda-ocr") -> str:
    """Extract text from an image using the selected engine."""
    
    # Try AWS Lambda first
    res = processor.invoke_processor(action="ocr", file_bytes=image_bytes)
    if res and res.get('extracted_text'):
        return res['extracted_text']
    
    # Fallback to local if available (optional)
    try:
        import pytesseract
        image = Image.open(io.BytesIO(image_bytes))
        return pytesseract.image_to_string(image)
    except Exception as e:
        return f"Error extracting text: {str(e)}"

# ---------- PDF text extraction ----------

def extract_text_from_pdf(pdf_bytes: bytes, engine: str = "lambda-ocr") -> str:
    """
    Extract text from a PDF byte stream.
    Tries native extraction first. If it fails or is scanned, 
    we could also call Lambda (but usually native is enough for selectable PDFs).
    """
    try:
        pdf_file = io.BytesIO(pdf_bytes)
        reader = pypdf.PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            t = page.extract_text()
            if t: text += t + "\n"

        # If very little text was extracted, it might be a scanned PDF.
        # Could theoretically use Lambda OCR here too by rendering pages to images
        if len(text.strip()) < 10:
            return "[Scanned PDF detected. Selectable text extraction only. Use Image OCR instead.]"

        return text
    except Exception as e:
        return f"Error extracting text from PDF: {str(e)}"


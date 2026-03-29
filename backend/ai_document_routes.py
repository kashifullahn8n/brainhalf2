"""
AI Document Intelligence — Backend Routes
Provides /api/ai-doc/analyze, /api/ai-doc/ask, /api/ai-doc/translate
Uses the multi-tier LLM factory (Groq → Gemini → OpenRouter) for all AI work.
"""

import json
import io
import logging
from typing import Optional

from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Request
from pydantic import BaseModel
from langchain_core.prompts import ChatPromptTemplate

from llm_factory import get_llm
from ocr_service import extract_text_from_image, extract_text_from_pdf

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/ai-doc", tags=["AI Document Intelligence"])

# ── Helpers ──

def _extract_text_from_file(content: bytes, content_type: str, filename: str) -> str:
    """Extract raw text from uploaded file bytes."""
    if content_type == "application/pdf":
        return extract_text_from_pdf(content)
    elif content_type.startswith("image/"):
        return extract_text_from_image(content)
    elif content_type in (
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/msword",
    ):
        try:
            import docx
            doc = docx.Document(io.BytesIO(content))
            return "\n".join(p.text for p in doc.paragraphs if p.text.strip())
        except ImportError:
            raise HTTPException(
                status_code=400,
                detail="DOCX support requires python-docx. Install it with: pip install python-docx",
            )
    elif content_type.startswith("text/"):
        return content.decode("utf-8", errors="ignore")
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {content_type}")


# ── Schemas ──

class AskRequest(BaseModel):
    question: str
    document_text: str

class TranslateRequest(BaseModel):
    text: str
    target_language: str


# ── 1. ANALYZE — Upload file → summary, insights, tone ──

@router.post("/analyze")
async def analyze_document(file: UploadFile = File(...)):
    """
    Upload any document (PDF, image, DOCX, TXT) and get an AI-powered
    summary, key insights, entities, and tone analysis.
    """
    content = await file.read()

    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Empty file uploaded.")

    try:
        raw_text = _extract_text_from_file(content, file.content_type, file.filename)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Text extraction failed: {str(e)}")

    if not raw_text or len(raw_text.strip()) < 20:
        raise HTTPException(
            status_code=400,
            detail="Could not extract enough text from this file. Try a different format or a clearer scan.",
        )

    # Truncate very long documents to avoid LLM token limits
    max_chars = 12000
    truncated = raw_text[:max_chars]
    was_truncated = len(raw_text) > max_chars

    system_prompt = """You are an elite AI document analyst. Analyze the following document text thoroughly.

Return ONLY valid JSON with this exact structure (no markdown, no explanation):
{{
    "summary": "A clear, 3-5 bullet-point summary of the document's key points. Use '•' as bullet markers.",
    "insights": {{
        "key_entities": ["List of important people, organizations, or proper nouns mentioned"],
        "dates": ["Any important dates mentioned (e.g., deadlines, effective dates)"],
        "amounts": ["Any monetary amounts, quantities, or numerical figures"],
        "action_items": ["Any tasks, requirements, or next steps mentioned or implied"],
        "important_clauses": ["Any critical terms, conditions, or stipulations"]
    }},
    "tone": {{
        "formality": "formal | semi-formal | informal",
        "sentiment": "positive | neutral | negative | mixed",
        "document_type": "Best guess of document type (e.g., Contract, Invoice, Research Paper, Letter, Report, Legal Filing, etc.)",
        "urgency": "high | medium | low | none"
    }},
    "word_count": 0,
    "language": "Detected language of the document"
}}

IMPORTANT: Every array must contain at least one item. If none found, use ["None detected"].
IMPORTANT: The summary MUST use bullet points with '•' character."""

    try:
        chain = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "{text}"),
        ]) | get_llm()

        result = await chain.ainvoke({"text": truncated})
        cleaned = result.content.strip().removeprefix("```json").removesuffix("```").strip()
        data = json.loads(cleaned)

        return {
            "status": "success",
            "filename": file.filename,
            "raw_text": raw_text,
            "was_truncated": was_truncated,
            "analysis": data,
        }

    except json.JSONDecodeError:
        # If LLM returned non-JSON, wrap it
        return {
            "status": "partial",
            "filename": file.filename,
            "raw_text": raw_text,
            "was_truncated": was_truncated,
            "analysis": {
                "summary": result.content.strip() if result else "Analysis failed.",
                "insights": {"key_entities": ["Parse error"], "dates": [], "amounts": [], "action_items": [], "important_clauses": []},
                "tone": {"formality": "unknown", "sentiment": "unknown", "document_type": "Unknown", "urgency": "unknown"},
                "word_count": len(raw_text.split()),
                "language": "Unknown",
            },
        }
    except Exception as e:
        logger.error(f"AI Document Analysis Error: {e}")
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")


# ── 2. ASK — Q&A about the document ──

@router.post("/ask")
async def ask_document(request: AskRequest):
    """
    Ask a natural language question about a document.
    Sends the document text + question to the LLM.
    """
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    if not request.document_text.strip():
        raise HTTPException(status_code=400, detail="No document text provided.")

    # Truncate document to fit within token limits
    max_chars = 10000
    doc_text = request.document_text[:max_chars]

    system_prompt = """You are an AI document assistant. The user has uploaded a document and wants to ask questions about it.

DOCUMENT CONTENT:
{document}

Answer the user's question based ONLY on the information in the document above.
If the answer is not in the document, say "I couldn't find this information in the document."
Be concise, accurate, and helpful. Use bullet points for lists."""

    try:
        chain = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "{question}"),
        ]) | get_llm()

        result = await chain.ainvoke({
            "document": doc_text,
            "question": request.question,
        })

        return {
            "status": "success",
            "answer": result.content.strip(),
        }

    except Exception as e:
        logger.error(f"AI Document Q&A Error: {e}")
        raise HTTPException(status_code=500, detail=f"AI Q&A failed: {str(e)}")


# ── 3. TRANSLATE — Translate document text ──

@router.post("/translate")
async def translate_document(request: TranslateRequest):
    """
    Translate document text into a target language using AI.
    """
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="No text provided for translation.")

    if not request.target_language.strip():
        raise HTTPException(status_code=400, detail="Target language is required.")

    # Truncate to fit within token limits
    max_chars = 8000
    text = request.text[:max_chars]

    system_prompt = f"""You are a professional translator. Translate the following text into {request.target_language}.

Rules:
- Preserve the original formatting (paragraphs, lists, etc.)
- Maintain technical terms if they don't have a standard translation
- Ensure natural, fluent output in the target language
- Return ONLY the translated text, no explanations or notes"""

    try:
        chain = ChatPromptTemplate.from_messages([
            ("system", system_prompt),
            ("human", "{text}"),
        ]) | get_llm()

        result = await chain.ainvoke({"text": text})

        return {
            "status": "success",
            "translated_text": result.content.strip(),
            "target_language": request.target_language,
        }

    except Exception as e:
        logger.error(f"AI Translation Error: {e}")
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")

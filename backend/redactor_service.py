from utils.logger import logger
import fitz  # PyMuPDF
import re
import os
import io
import logging
from typing import List, Dict, Set, Optional

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class PDFRedactor:
    """
    A professional-grade PII redactor for PDF documents.
    Uses true redaction by permanently deleting text content and scrubbing metadata.
    """

    # Comprehensive Regex Patterns for PII
    PATTERNS = {
        "EMAIL": r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}",
        "PHONE": r"(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}",
        "SSN": r"\b\d{3}-\d{2}-\d{4}\b",
        "CREDIT_CARD": r"\b(?:\d[ -]*?){13,16}\b",
        "DATE_OF_BIRTH": r"\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b",
        "IP_ADDRESS": r"\b(?:\d{1,3}\.){3}\d{1,3}\b"
    }

    def __init__(self, input_path: str, output_path: Optional[str] = None):
        self.input_path = input_path
        self.output_path = output_path or input_path.replace(".pdf", "_redacted.pdf")
        self.doc = None

    def _open_doc(self):
        if not os.path.exists(self.input_path):
            raise FileNotFoundError(f"Input file not found: {self.input_path}")
        self.doc = fitz.open(self.input_path)

    def _close_doc(self):
        if self.doc:
            self.doc.close()

    def redact(self, categories: Optional[List[str]] = None) -> str:
        """
        Main method to perform redaction based on selected categories.
        If categories is None, all default patterns are used.
        """
        try:
            self._open_doc()
            
            # Filter patterns based on requested categories
            selected_patterns = {}
            if categories:
                selected_patterns = {cat: self.PATTERNS[cat] for cat in categories if cat in self.PATTERNS}
            else:
                selected_patterns = self.PATTERNS

            if not selected_patterns:
                logger.warning("No valid redaction categories selected.")
                return self.input_path

            # Iterate through pages to search and annotate
            for page in self.doc:
                for category, pattern in selected_patterns.items():
                    # Find all matches for the regex
                    # We use page.get_text("text") but for coordinates we need search_for
                    # PyMuPDF's search_for is limited with regex, so we use re.finditer on page text
                    text = page.get_text("text")
                    for match in re.finditer(pattern, text):
                        matched_text = match.group()
                        # Find the precise bounding boxes for this text instances on the page
                        areas = page.search_for(matched_text)
                        for area in areas:
                            # Add redaction annotation
                            page.add_redact_annot(area, fill=(0, 0, 0)) # Solid black fill

                # Apply redactions to this page
                page.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE)

            # Scrub Metadata
            self._scrub_metadata()

            # Save with garbage collection to ensure data is permanently gone
            self.doc.save(
                self.output_path,
                garbage=4,
                deflate=True,
                clean=True
            )
            
            logger.info(f"Redaction complete. Saved to: {self.output_path}")
            return self.output_path

        except Exception as e:
            logger.error(f"Redaction failed: {str(e)}")
            raise
        finally:
            self._close_doc()

    def _scrub_metadata(self):
        """Clears all document metadata."""
        if self.doc:
            empty_metadata = {
                "producer": "Brain Half PII Redactor",
                "format": "PDF 1.7",
                "title": "",
                "author": "",
                "subject": "",
                "keywords": "",
                "creator": "",
                "creationDate": "",
                "modDate": "",
                "trapped": ""
            }
            self.doc.set_metadata(empty_metadata)

if __name__ == "__main__":
    # Sample Execution
    import sys
    
    # Create a dummy test file if needed or provide a real path
    test_pdf = "sample_input.pdf"
    
    if os.path.exists(test_pdf):
        redactor = PDFRedactor(test_pdf)
        redactor.redact(categories=["EMAIL", "PHONE", "SSN"])
        logger.info(f"Redacted PDF saved as: {redactor.output_path}")
    else:
        logger.warning(f"Please provide a valid PDF at {test_pdf} for testing.")

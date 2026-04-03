import os
import json
import base64
import subprocess
import tempfile
import pytesseract
from PIL import Image
import io

def handler(event, context):
    """
    AWS Lambda Handler for Brainhalf Heavy Jobs
    Supports: 
    - job_type='doc_to_pdf': Converts DOCX/PPTX to PDF via LibreOffice
    - job_type='ocr': Extracts text from images/PDFs via Tesseract
    """
    try:
        # Support both 'action' and 'job_type' for compatibility
        job_type = event.get('action') or event.get('job_type')
        input_data_b64 = event.get('file_b64')
        filename = event.get('filename', 'document.docx')
        
        if not input_data_b64:
            return {"statusCode": 400, "body": json.dumps({"error": "No file data provided"})}
            
        file_bytes = base64.b64decode(input_data_b64)
        
        with tempfile.TemporaryDirectory() as tmp_dir:
            input_path = os.path.join(tmp_dir, filename)
            with open(input_path, 'wb') as f:
                f.write(file_bytes)
                
            if job_type == 'doc_to_pdf':
                # LibreOffice Headless conversion
                os.environ['HOME'] = tmp_dir
                subprocess.run([
                    'libreoffice', '--headless', '--invisible', '--nodefault', '--nofirststartwizard',
                    '--nolockcheck', '--nologo', '--norestore',
                    '--convert-to', 'pdf', '--outdir', tmp_dir, input_path
                ], check=True, capture_output=True)
                
                pdf_path = os.path.join(tmp_dir, f"{os.path.splitext(filename)[0]}.pdf")
                with open(pdf_path, 'rb') as f:
                    output_b64 = base64.b64encode(f.read()).decode('utf-8')
                    
                return {
                    "statusCode": 200,
                    "body": json.dumps({
                        "result_b64": output_b64,
                        "content_type": "application/pdf"
                    })
                }
                
            elif job_type == 'ocr':
                # Tesseract OCR
                image = Image.open(input_path)
                text = pytesseract.image_to_string(image)
                
                return {
                    "statusCode": 200,
                    "body": json.dumps({
                        "text": text,
                        "extracted_text": text, # Compatibility with backend
                        "engine": "tesseract-5.0"
                    })
                }
                
            else:
                return {"statusCode": 400, "body": json.dumps({"error": "Unsupported job_type"})}
                
    except Exception as e:
        return {
            "statusCode": 500,
            "body": json.dumps({"error": str(e)})
        }

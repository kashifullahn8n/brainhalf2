import base64
import json
import os
import subprocess
import glob
import shutil
import pytesseract
from PIL import Image

def cleanup_tmp():
    """Aggressively deletes all files in /tmp to enforce Zero Data Retention."""
    files = glob.glob('/tmp/*')
    for f in files:
        if os.path.isfile(f):
            try:
                os.remove(f)
            except Exception as e:
                print(f"Error removing {f}: {e}")

def lambda_handler(event, context):
    try:
        # Handle API Gateway or direct Invocation payloads
        body = event.get('body')
        if body and isinstance(body, str):
            event = json.loads(body)
            
        action = event.get('action')
        file_base64 = event.get('file_base64')
        
        if not action or not file_base64:
            return {
                'statusCode': 400,
                'body': json.dumps({'error': 'Missing action or file_base64'})
            }

        # Decode base64 
        file_data = base64.b64decode(file_base64)
        
        if action == "doc_to_pdf":
            input_path = '/tmp/input.docx'
            output_dir = '/tmp'
            
            with open(input_path, 'wb') as f:
                f.write(file_data)
                
            # LibreOffice requires a writable HOME directory.
            # Lambda gives us /tmp, so we set HOME=/tmp in the environment.
            env = os.environ.copy()
            env['HOME'] = '/tmp'
            
            # Binary search logic for LibreOffice
            binary = None
            possible_paths = [
                '/opt/instdir/program/soffice.bin',
                '/opt/instdir/program/soffice',
                '/tmp/instdir/program/soffice.bin',
                '/tmp/instdir/program/soffice',
                '/usr/bin/libreoffice',
                '/usr/bin/soffice',
                'libreoffice',
                'soffice'
            ]
            for name in possible_paths:
                full_path = shutil.which(name) or (name if os.path.exists(name) else None)
                if full_path:
                    binary = full_path
                    break
            
            if not binary:
                raise Exception(f"LibreOffice not found. Paths searched: {possible_paths}")

            # Stable flag for headless execution
            env['SAL_USE_VCLPLUGIN'] = 'gen'

            cmd = [
                binary,
                '--headless',
                '--convert-to', 'pdf',
                '--outdir', output_dir,
                input_path
            ]
            
            subprocess.run(cmd, env=env, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            
            output_pdf_path = '/tmp/input.pdf'
            if not os.path.exists(output_pdf_path):
                raise Exception("PDF conversion failed: Output file not found.")
                
            with open(output_pdf_path, 'rb') as f:
                pdf_base64 = base64.b64encode(f.read()).decode('utf-8')
                
            return {
                'statusCode': 200,
                'body': json.dumps({'pdf_base64': pdf_base64})
            }
            
        elif action == "ocr":
            input_path = '/tmp/input.png'
            with open(input_path, 'wb') as f:
                f.write(file_data)
                
            # Perform OCR on the image
            image = Image.open(input_path)
            extracted_text = pytesseract.image_to_string(image)
            
            return {
                'statusCode': 200,
                'body': json.dumps({'extracted_text': extracted_text})
            }
            
        else:
            return {
                'statusCode': 400,
                'body': json.dumps({'error': 'Invalid action.'})
            }

    except Exception as e:
        return {
            'statusCode': 500,
            'body': json.dumps({'error': str(e)})
        }
    finally:
        cleanup_tmp()

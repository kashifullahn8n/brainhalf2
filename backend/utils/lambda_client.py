import boto3
import json
import base64
import os
import logging
from typing import Optional

logger = logging.getLogger(__name__)

class LambdaProcessor:
    def __init__(self):
        self.region = os.getenv("AWS_REGION", "us-east-1")
        self.function_name = os.getenv("AWS_LAMBDA_FUNCTION_NAME", "BrainHalfDocumentProcessor")
        # We assume the EC2/Lightsail has an IAM Role attached, so no need for keys in code
        try:
            self.client = boto3.client("lambda", region_name=self.region)
        except Exception as e:
            logger.error(f"Failed to initialize boto3 lambda client: {e}")
            self.client = None

    def invoke_processor(self, action: str, file_bytes: bytes, filename: str = "document.docx") -> Optional[dict]:
        """
        Calls the AWS Lambda processor.
        action: 'doc_to_pdf' or 'ocr'
        """
        if not self.client:
            logger.error("Lambda client is not initialized.")
            return None

        try:
            file_b64 = base64.b64encode(file_bytes).decode('utf-8')
            
            payload = {
                "action": action,
                "file_b64": file_b64,
                "filename": filename
            }
            
            response = self.client.invoke(
                FunctionName=self.function_name,
                InvocationType='RequestResponse',
                Payload=json.dumps(payload)
            )
            
            response_payload = json.loads(response['Payload'].read().decode('utf-8'))
            
            # Lambda returns status code in-body for error handling
            if response_payload.get('statusCode') == 200:
                return json.loads(response_payload.get('body', '{}'))
            else:
                logger.error(f"Lambda Error ({response_payload.get('statusCode')}): {response_payload.get('body')}")
                return None
                
        except Exception as e:
            logger.error(f"Error invoking Lambda: {e}")
            return None

# Singleton instance
processor = LambdaProcessor()

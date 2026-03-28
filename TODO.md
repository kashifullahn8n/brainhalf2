# Fix api/api/convert-to-pdf 500 Error - Lambda Deployment Plan

## Current Status
- ✅ Identified root cause: AWS Lambda "BrainHalfDocumentProcessor" invocation failing
- ✅ Full stack trace confirmed (backend → lambda_client → boto3)
- ✅ Policies ready (lambda-policy.json, ec2-trust-policy.json)
- ❌ AWS CLI: Signature mismatch error (credentials issue)

## Steps to Complete

### 1. [x] Verify AWS Setup (CLI login & Lambda exists)
   - **FAILED**: `SignatureDoesNotMatch` - AWS credentials invalid/missing
   - **Action Required**: Configure AWS CLI credentials
   
   **Fix Commands:**
   ```bash
   aws configure  # Enter Access Key ID, Secret Key, region=us-east-1, output=json
   # OR use IAM Role on EC2 (recommended for production)
   ```

### 2. [ ] Create IAM Role for EC2
   ```bash
   aws iam create-role --role-name BrainHalfEC2Role --assume-role-policy-document file://ec2-trust-policy.json
   aws iam put-role-policy --role-name BrainHalfEC2Role --policy-name LambdaInvoke --policy-document file://lambda-policy.json
   ```

### 3. [ ] Deploy Lambda Function
   ```bash
   cd lambda_processor
   zip -r function.zip . lambda_function.py requirements.txt
   aws lambda update-function-code --function-name BrainHalfDocumentProcessor --zip-file fileb://function.zip --region us-east-1
   ```

### 4. [ ] Attach IAM Role to EC2 Instance
   - AWS Console: EC2 → Security → Modify IAM Role → BrainHalfEC2Role

### 5. [ ] Test Backend Endpoint
   ```bash
   cd backend && curl -F "file=@test.doc" http://localhost:8000/convert-to-pdf -o output.pdf
   ```

### 6. [ ] Restart Services
   ```bash
   docker-compose restart  # backend
   ```

### 7. [ ] Test Frontend DocToPDF page

## Immediate Action
Configure AWS CLI first, then re-run Step 1 verification.

## Fallback (No AWS)
- [ ] Local LibreOffice: `sudo apt install libreoffice` + subprocess in backend

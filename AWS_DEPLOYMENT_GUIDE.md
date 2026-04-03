# ☁️ AWS Deployment Guide: Lightsail & Lambda

This guide provides step-by-step instructions for deploying the **BrainHalf Backend API** to AWS Lightsail and the **Heavy Document Processor** to AWS Lambda.

---

## 🏗️ 1. AWS Lambda Deployment (Doc Processor)
The document processor handles LibreOffice (PDF conversion) and Tesseract (OCR). Since these are compute-heavy, we use AWS Lambda (Serverless) for cost-efficiency and privacy.

### Prerequisites:
- AWS CLI configured
- Docker installed locally
- AWS ECR (Elastic Container Registry) created

### Deployment Steps:
1. **Create ECR Repository:**
   ```bash
   aws ecr create-repository --repository-name brainhalf-doc-processor
   ```

2. **Build & Push Docker Image:**
   ```bash
   # Navigate to lambda directory
   cd lambda

   # Login to ECR (replace with your AWS Account ID)
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin account_id.dkr.ecr.us-east-1.amazonaws.com

   # Build image
   docker build -t brainhalf-doc-processor .

   # Tag and Push
   docker tag brainhalf-doc-processor:latest account_id.dkr.ecr.us-east-1.amazonaws.com/brainhalf-doc-processor:latest
   docker push account_id.dkr.ecr.us-east-1.amazonaws.com/brainhalf-doc-processor:latest
   ```

3. **Create Lambda Function:**
   - Go to **AWS Lambda Console** → **Create function**.
   - Select **Container image**.
   - Browse for your ECR image.
   - **Configuration:**
     - **Architecture:** x86_64
     - **Timeout:** 90 seconds (important for large documents)
     - **Memory:** 2048 MB (LibreOffice needs RAM)
     - **Ephemeral Storage (/tmp):** 512 MB

4. **IAM Permissions:**
   - Ensure the Backend EC2/Lightsail has `lambda:InvokeFunction` permission for this Lambda.

---

## 🛳️ 2. AWS Lightsail Deployment (Main API)
The main API runs on FastAPI and acts as the project's brain.

### Option A: Lightsail Container Service (Recommended)
This is the easiest way to deploy Docker containers on Lightsail.

1. **Create Container Service:**
   - Open Lightsail Console → **Containers**.
   - Choose **$5 Micro Plan** (sufficient for the API).

2. **Push Image to Lightsail:**
   - Install the Lightsail Control Plugin for AWS CLI.
   - Run:
     ```bash
     aws lightsail push-container-image --service-name brainhalf-api --label v1 --image brainhalf-backend:latest
     ```

3. **Deploy Container:**
   - Set Environment Variables (see `.env.example` in backend).
   - Set Port: **8000**.
   - Enable **Public Endpoint**.

### Option B: Lightsail Instance (Traditional Virtual Machine)
1. **Launch Instance:**
   - OS: Ubuntu 22.04 LTS.
   - Blueprint: OS Only.

2. **Server Setup:**
   ```bash
   sudo apt update && sudo apt install docker.io docker-compose -y
   ```

3. **Run with Docker Compose:**
   - Clone repo on server.
   - Run: `docker-compose up -d --build`.

---

## 💾 3. Database: Amazon Aurora or Lightsail Managed DB
- Use **PostgreSQL 15+**.
- Ensure **Asyncpg** is used in the `DATABASE_URL`.
- **ConnectionString:** `postgresql+asyncpg://user:pass@endpoint:5432/db`

---

## 🔑 4. Production Environment Variables (Backend)
Configure these in the Lightsail Container Service or `.env` file on the server:

| Variable | Description |
| :--- | :--- |
| `DATABASE_URL` | Production Postgres URI (asyncpg) |
| `REDIS_URL` | Redis endpoint for caching |
| `FRONTEND_URL` | `https://brainhalf.com` |
| `JWT_SECRET_KEY` | Secure random string |
| `AWS_REGION` | Usually `us-east-1` |
| `GOOGLE_CLIENT_ID` | Your Google OAuth ID |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` |

---

## 🚀 5. Performance Tuning
- **Concurrent Workers:** The Dockerfile is configured for `uvloop`. Ensure `WORKERS=4` for an $5-10 plan.
- **Caching:** Caching is enabled via Redis. Ensure `CacheManager` connects to a persistent Redis instance.
- **Log Level:** Use `LOG_LEVEL=warning` in production to save disk space.

---

## 🛠️ Troubleshooting
- **Lambda Timeout:** If PDF conversion fails, check Lambda logs in CloudWatch. Increase timeout to 120s if needed.
- **CORS Errors:** Verify `FRONTEND_URL` exactly matches your Vercel address.
- **Database Connection:** Ensure SSL is enabled if using a managed DB.

---
**Maintained by**: BrainHalf Team  
**Last Updated**: April 2026

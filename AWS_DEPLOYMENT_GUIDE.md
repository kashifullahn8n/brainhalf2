# ☁️ AWS Deployment Guide: Production Sync (LibreOffice 25.8)

This guide provides precise, step-by-step instructions for deploying the **BrainHalf Production Stack** to AWS Lightsail and AWS Lambda.

---

## 🏗️ 1. AWS Lambda: Heavy Document Processor
Uses the specialized high-performance **Shelf** LibreOffice base image for blazing-fast PDF conversion and Tesseract OCR.

### Prerequisites:
- AWS CLI configured (`aws configure`)
- Docker Desktop or Engine running
- AWS ECR Repository: `brainhalf-doc-processor`

### Deployment Commands:
1. **Login to AWS ECR:**
   Replace `281861730071` with your AWS Account ID (from `.env`):
   ```bash
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 281861730071.dkr.ecr.us-east-1.amazonaws.com
   ```

2. **Build the Image:**
   This build pulls the optimized `shelf/lambda-libreoffice-base:25.8` layer.
   ```bash
   cd lambda
   docker build --platform linux/amd64 -t brainhalf-doc-processor .
   ```

3. **Tag & Push:**
   ```bash
   docker tag brainhalf-doc-processor:latest 281861730071.dkr.ecr.us-east-1.amazonaws.com/brainhalf-doc-processor:latest
   docker push 281861730071.dkr.ecr.us-east-1.amazonaws.com/brainhalf-doc-processor:latest
   ```

4. **Lambda Infrastructure (One-time Setup):**
   - **Base Image:** Use the ECR image pushed above.
   - **RAM:** 3008 MB (Recommended for LibreOffice 25.8 stability).
   - **Timeout:** 90 seconds.
   - **Environment Variables:** Set `HOME=/tmp` inside the Lambda console settings.

---

## 🛳️ 2. AWS Lightsail: Backend API (FastAPI)
Deploy the core brain to a Lightsail Container Service ($5/mo plan).

### Steps:
1. **Install Lightsail Control Plugin:**
   [Install here](https://lightsail.aws.amazon.com/ls/docs/en_us/articles/amazon-lightsail-install-software-control-plugin)

2. **Build API Image:**
   ```bash
   cd backend
   docker build --platform linux/amd64 -t brainhalf-backend .
   ```

3. **Push to Lightsail Service:**
   ```bash
   aws lightsail push-container-image --service-name brainhalf-api --label v1 --image brainhalf-backend:latest
   ```

4. **Active Deployment:**
   - In Lightsail Dashboard → Containers → **Create Deployment**.
   - Set **Public Endpoint** to port **8000**.
   - Add **Health Check**: `GET /health` with `status: 200`.

---

## 💾 3. Database: Production Connection
Ensure your production database is accessible to the Lightsail service IP or use a Lightsail Managed Database.

| Mode | Connection String Requirement |
| :--- | :--- |
| **Dev** | `postgresql://user:pass@localhost:5432/db` |
| **Prod** | `postgresql+asyncpg://user:pass@production-endpoint:5432/db` |

---

## 🔑 4. Environment Checklist (Production)
Inject these into your Lightsail Container environment variables:

- `DATABASE_URL`: Production Postgres (with `+asyncpg`)
- `REDIS_URL`: For cache/session management
- `FRONTEND_URL`: `https://brainhalf.com`
- `AWS_REGION`: `us-east-1`
- `SECRET_KEY`: (Secure random string)
- `GROQ_API_KEY`: (Production GS-Key)
- `GOOGLE_CLIENT_ID`: (Auth ID)

---

## 🛠️ Security & Privacy Rule
- **SSL**: Lightsail & Vercel handle SSL certificates automatically.
- **Data**: No files are stored after processing (enforced by `tempfile.TemporaryDirectory` logic).
- **Redaction**: All redaction logic happens via `pdf-lib` and `fitz` in-memory.

---
**Status**: Production Ready 🚀  
**Core Version**: v2.5.8 (LibreOffice)  
**Last Updated**: April 2026

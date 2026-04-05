# Brainhalf

**Privacy-first AI career and document productivity suite.**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fkashifullahn8n%2Fbrainhalf2&root-directory=frontend&env=NEXT_PUBLIC_API_URL,NEXT_PUBLIC_GOOGLE_CLIENT_ID)

Build ATS-optimized CVs, merge PDFs, redact sensitive data, extract document insights, and convert documents to PDF. 6 professional AI tools, 100% free, 100% private.

**Live**: [brainhalf.com](https://brainhalf.com)

---

## Tools

| Tool | Description |
|------|-------------|
| **AI CV Builder** | 12+ premium templates, AI rewrites, ATS scoring, career coaching |
| **PDF Merger** | Combine unlimited PDFs in seconds, files never stored |
| **Doc to PDF** | Convert DOCX/PPTX to PDF via serverless LibreOffice |
| **PII Redactor** | Permanently erase sensitive data at the pixel level |
| **AI Data Extractor** | 98%+ accuracy OCR from PDFs and images |
| **AI Doc Intelligence** | Summaries, Q&A, key insights, translations |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion, Zustand |
| **Backend** | FastAPI (async), PostgreSQL (asyncpg), Redis (caching + rate limiting) |
| **AI** | LangChain + Groq (LLaMA 3.1 70B), LangGraph agent |
| **Doc Processing** | PyMuPDF, LibreOffice (headless), Tesseract OCR via AWS Lambda |
| **Auth** | JWT + Google OAuth 2.0 |

---

## Architecture

```
brainhalf.com (Vercel)        api.brainhalf.com (Lightsail)      Lambda
+-----------------+           +--------------------+           +------------------+
| Next.js 16 SSR  |  ------>  | FastAPI + Redis    |  ------> | LibreOffice      |
| React 19 SPA    |   HTTPS   | PostgreSQL         |  invoke  | Tesseract OCR    |
| Tailwind CSS 4  |           | Rate Limiting      |          | (pay-per-use)    |
+-----------------+           +--------------------+           +------------------+
```

- **Frontend on Vercel**: Zero-config deployment, edge CDN, automatic SSL
- **Backend on AWS Lightsail**: Docker container ($5/mo), Postgres + Redis
- **Heavy tasks on AWS Lambda**: Doc-to-PDF and OCR offloaded to serverless (no server blocking)

---

## Local Development

### Prerequisites

- Node.js 20+
- Python 3.11+
- PostgreSQL 15+
- Redis 7+

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Opens at `http://localhost:3000`.

### Backend

```bash
cd backend
cp .env.example .env
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API available at `http://localhost:8000`. Health check: `GET /health`.

### Backend with Docker

```bash
cd backend
cp .env.example .env
docker compose up -d
```

Starts PostgreSQL, Redis, and the FastAPI backend together.

---

## Environment Variables

### Frontend (`frontend/.env.local`)

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API URL (e.g. `https://api.brainhalf.com`) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID |
| `NEXT_PUBLIC_GA_ID` | No | Google Analytics 4 measurement ID |

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | PostgreSQL connection string with `+asyncpg` |
| `REDIS_URL` | Yes | Redis connection URL |
| `SECRET_KEY` | Yes | JWT signing key (random string) |
| `GROQ_API_KEY` | Yes | Groq API key for LLM inference |
| `FRONTEND_URL` | Yes | Frontend origin for CORS |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID |
| `AWS_REGION` | No | AWS region for Lambda (default: `us-east-1`) |
| `AWS_LAMBDA_FUNCTION_NAME` | No | Lambda function name for doc processing |

See [`backend/.env.example`](backend/.env.example) and [`frontend/.env.example`](frontend/.env.example) for full templates.

---

## Deployment

### Frontend (Vercel)

1. Import the repo on [vercel.com](https://vercel.com)
2. Set root directory to `frontend`
3. Add environment variables (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`)
4. Deploy -- Vercel auto-detects Next.js

### Backend (AWS Lightsail)

```bash
cd backend
docker build --platform linux/amd64 -t brainhalf-backend .
aws lightsail push-container-image --service-name brainhalf-api --label v1 --image brainhalf-backend:latest
```

Set public endpoint to port 8000, health check path `/health`.

### Lambda (Doc Processing)

```bash
cd lambda
docker build --platform linux/amd64 -t brainhalf-doc-processor .
# Tag and push to ECR, then deploy as Lambda container image
```

See [`AWS_DEPLOYMENT_GUIDE.md`](AWS_DEPLOYMENT_GUIDE.md) for step-by-step instructions.

---

## Project Structure

```
brainhalf2/
  frontend/             Next.js 16 application
    src/
      app/              App Router pages (server components + metadata)
      views/            Client-side page views
      components/       Shared UI components
      hooks/            Custom React hooks
      context/          Auth context
      i18n/             Internationalization
      lib/              Utilities (axios, analytics)
  backend/              FastAPI application
    main.py             API routes
    models.py           SQLAlchemy models
    auth.py             JWT + OAuth authentication
    ocr_service.py      OCR via Lambda
    utils/              Cache, Lambda client, logging
  lambda/               AWS Lambda doc processor
    lambda_function.py  Handler (LibreOffice + Tesseract)
    Dockerfile          Container image definition
```

---

## Privacy

- Documents are processed in memory and immediately discarded
- No files are stored after processing
- 256-bit AES encryption in transit
- PII redaction is irreversible at the pixel level
- No data sold or used for AI training

---

## License

Proprietary. All rights reserved.

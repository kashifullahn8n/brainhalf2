# 🧠 BrainHalf - Privacy-First AI Career Intelligence

BrainHalf is a high-performance, in-browser AI suite designed for rapid CV optimization, document extraction (OCR), and career strategy. Built with **Next.js 16 (App Router)** and **FastAPI**, it leverages high-speed inference via Groq and heavy document processing through AWS Lambda.

## 🚀 Technology Stack
- **Frontend**: Next.js 16 (React 19), Tailwind CSS 4, Framer Motion, Zustand.
- **Backend**: FastAPI (Python), PostgreSQL (Async), Redis (Caching).
- **AI Engine**: LangChain + Groq (LLaMA 3.1 70B) + LangGraph.
- **Document Processing**: PyMuPDF + LibreOffice (Headless) + pytesseract + AWS Lambda.
- **Deployment**: Vercel (Frontend) + AWS Lightsail (Backend API) + AWS Lambda (Serverless Jobs).

## 🛠️ Local Development
### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

## 🌍 Production Infrastructure (Target: <$10/mo)
- **Frontend**: Managed by Vercel ($0).
- **Primary API**: AWS Lightsail $5/mo instance (FastAPI + Redis + Postgres).
- **Processing Power**: AWS Lambda for PDF/OCR jobs (Pay-as-you-go).

## 🛡️ Privacy & Security
- 100% In-browser processing where possible.
- Zero-permanent-storage for user documents.
- PII Redaction engine integrated.

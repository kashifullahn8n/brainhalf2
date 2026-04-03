# Brainhalf - Privacy-First AI Career & Document Productivity Suite

Brainhalf.com is a professional, privacy-first career and document productivity platform. Built with a modern, high-performance architecture, it provides advanced tools for CV building, AI-driven document analysis, and SEO-optimized career resources.

## 🚀 Core Products

- **ATS-Optimized CV Builder**: Interactive, high-end CV editor with premium templates (Creative, Elegant, Modern, Professional).
- **AI Career Assistant**: Intelligent guidance for resume enhancement and professional profile management.
- **AI Data Extractor (OCR)**: Seamless text extraction from documents using high-speed AI OCR.
- **PDF Productivity Tools**:
  - **PDF Merger**: Fast, secure client-side PDF merging.
  - **Doc-to-PDF**: High-fidelity document conversion.
  - **PII Redactor**: Privacy-focused AI-powered sensitive information removal.

## 🛠 Modern Tech Stack

### Frontend
- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS 4
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **State Management**: Zustand
- **PDF Handling**: pdf-lib, jsPDF, html2canvas

### Backend & AI
- **Framework**: FastAPI (Async Python)
- **AI Engine**: LangChain + LangGraph + Groq (High-speed inference)
- **Database**: PostgreSQL (inside AWS Lightsail)
- **Document Processing**: PyMuPDF (fitz), PyPDF
- **Heavy Jobs**: AWS Lambda (Docker Container)

## 🏁 Deployment Architecture

- **Frontend**: [Vercel](https://vercel.com) (Next.js 15 Edge)
- **Backend API**: [AWS Lightsail](https://aws.amazon.com/lightsail/) ($5/month Ubuntu instance)
- **Heavy Jobs (OCR/PDF Conv)**: [AWS Lambda](https://aws.amazon.com/lambda/) (Docker Container)
- **Database**: Self-hosted PostgreSQL on AWS Lightsail

## 🛠 Development & Setup

### Prerequisites
- Node.js 20+
- Python 3.11+
- Docker (for local heavy jobs)

### Local Development

#### 1. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload
```

#### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## 🛡 Security & Privacy
- **Privacy-First**: Zero-data-storage policy where possible.
- **Local Processing**: Heavy preference for client-side processing to ensure user data never leaves the browser.
- **JWT Auth**: Secure identity management with Python-JOSE.

## 📖 License
[Insert License Information]

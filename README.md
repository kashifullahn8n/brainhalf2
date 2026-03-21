# Brainhalf - Career & Document Management Platform

Brainhalf is a comprehensive document and career management platform built with FastAPI and React. It provides advanced tools for CV building, AI-driven PDF processing, and content management.

## 🚀 Features

- **CV Builder**: Interactive CV editor with multiple professional templates (Creative, Modern, Professional, Two-Column).
- **PDF Tools**: Merge PDF files, convert documents to PDF, and AI-powered redaction for sensitive information.
- **AI Integration**: AI-optimized content suggestions for resumes and document analysis using LangChain, Groq, and Gemini.
- **Blog System**: Full CMS with WebP image optimization and SEO features.
- **OCR Support**: Extract text from images and documents using Tesseract.
- **Security**: JWT-based authentication, password hashing, and rate limiting.

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Zustand.
- **Backend**: FastAPI (Python), SQLAlchemy (PostgreSQL/SQLite), Redis, LangChain.
- **Infrastructure**: Docker, Docker Compose, Nginx.

## 🏁 Getting Started

### Prerequisites

- Docker and Docker Compose
- Node.js (for local development)
- Python 3.11+ (for local development)

### Running with Docker

1.  Clone the repository.
2.  Create `.env` files in both `backend/` and `frontend/` using the provided `.env.example` templates.
3.  Run the application:
    ```bash
    docker-compose up --build
    ```
4.  The frontend will be available at `http://localhost` and the backend at `http://localhost:8000`.

### Local Development

#### Backend
1.  Navigate to `backend/`.
2.  Install dependencies: `pip install -r requirements.txt`.
3.  Start the API: `uvicorn main:app --reload`.

#### Frontend
1.  Navigate to `frontend/`.
2.  Install dependencies: `npm install`.
3.  Start the dev server: `npm run dev`.

## 📖 API Documentation

FastAPI provides automatic interactive API documentation:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 🛡 Security

- JWT Authentication for protected endpoints.
- Rate limiting implemented on sensitive routes.
- Secure environment variable management.

## 📄 License

[Insert License Information]

# 🧠 Brainiac – ATS Resume Scorer

An AI-powered web application that scores a resume against a job description
using OpenAI GPT-4o-mini, simulating how an Applicant Tracking System evaluates candidates.

## Stack

| Layer    | Tech |
|----------|------|
| Frontend | React 18 + TypeScript + Vite |
| Backend  | FastAPI + Uvicorn (Python 3.10+) |
| AI       | OpenAI `gpt-4o-mini` |
| Parsing  | pdfminer.six (PDF), python-docx (DOCX) |

## Project structure

```
Brainiac/
├── client/               # React + TypeScript frontend
│   ├── src/
│   │   ├── components/   # BgBlobs, Clock, UploadStep, JDStep, ResultStep …
│   │   ├── hooks/        # useClock
│   │   ├── api.ts        # axios calls to backend
│   │   ├── types.ts      # shared TypeScript interfaces
│   │   └── App.tsx       # root component / state machine
│   └── vite.config.ts
├── server/
│   ├── main.py           # FastAPI app with /score endpoint
│   └── requirements.txt
├── .env.example
├── start.sh              # one-command dev launcher
└── README.md
```

## Quick start

### 1. Configure your API key
```bash
cp .env.example .env
# edit .env and set OPENAI_API_KEY=sk-...
```

### 2. Install frontend dependencies (first run only)
```bash
cd client && npm install
```

### 3. Install backend dependencies (first run only)
```bash
pip install -r server/requirements.txt
```

### 4. Launch everything
```bash
./start.sh
```

Open **http://localhost:5173** in your browser.

## API reference

### `POST /score`
Multipart form-data:

| Field | Type | Description |
|-------|------|-------------|
| `resume` | file | PDF, DOCX, or TXT (≤ 10 MB) |
| `job_description` | string | Plain-text job posting |

**Response** `200 OK`:
```json
{
  "score": 78,
  "verdict": "Good Match",
  "summary": "...",
  "matched_keywords": ["Python", "REST API", "..."],
  "missing_keywords": ["Kubernetes", "..."],
  "suggestions": ["Add quantified achievements…", "..."]
}
```

### `GET /health`
Returns `{"status": "ok"}`.

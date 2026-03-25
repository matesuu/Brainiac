"""
Brainiac – ATS Resume Scorer  |  FastAPI backend
"""

from __future__ import annotations

import io
import json
import os
import re
import tempfile
import textwrap
from pathlib import Path

import openai
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── Optional parsers (graceful fallback if not installed) ────────────
try:
    from pdfminer.high_level import extract_text as pdf_extract
    HAS_PDF = True
except ImportError:
    HAS_PDF = False

try:
    import docx as _docx
    HAS_DOCX = True
except ImportError:
    HAS_DOCX = False


# ── App setup ────────────────────────────────────────────────────────
app = FastAPI(title="Brainiac ATS API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── OpenAI client ────────────────────────────────────────────────────
_api_key = os.getenv("OPENAI_API_KEY", "")
client = openai.OpenAI(api_key=_api_key)


# ── Response schema ──────────────────────────────────────────────────
class ScoreResult(BaseModel):
    score: int
    verdict: str
    summary: str
    matched_keywords: list[str]
    missing_keywords: list[str]
    suggestions: list[str]


# ── Text extraction helpers ──────────────────────────────────────────
def extract_text_from_upload(upload: UploadFile) -> str:
    filename = (upload.filename or "").lower()
    raw = upload.file.read()

    if filename.endswith(".txt"):
        return raw.decode("utf-8", errors="replace")

    if filename.endswith(".pdf"):
        if not HAS_PDF:
            raise HTTPException(
                status_code=422,
                detail="PDF parsing unavailable. Please convert to TXT or DOCX.",
            )
        return pdf_extract(io.BytesIO(raw))

    if filename.endswith((".doc", ".docx")):
        if not HAS_DOCX:
            raise HTTPException(
                status_code=422,
                detail="DOCX parsing unavailable. Please convert to TXT.",
            )
        with tempfile.NamedTemporaryFile(suffix=".docx", delete=False) as tmp:
            tmp.write(raw)
            tmp_path = tmp.name
        try:
            doc = _docx.Document(tmp_path)
            return "\n".join(p.text for p in doc.paragraphs)
        finally:
            Path(tmp_path).unlink(missing_ok=True)

    raise HTTPException(
        status_code=422,
        detail=f"Unsupported file type: {upload.filename}. Use PDF, DOCX, or TXT.",
    )


# ── Prompt builder ───────────────────────────────────────────────────
SYSTEM_PROMPT = textwrap.dedent("""
    You are an expert Applicant Tracking System (ATS) and career coach.
    Your job is to objectively score a candidate's resume against a job description
    and return a JSON object – nothing else, no markdown fences.

    The JSON must match this exact schema:
    {
      "score": <integer 0-100>,
      "verdict": <"Strong Match" | "Good Match" | "Fair Match" | "Weak Match">,
      "summary": <string, 2-3 sentences>,
      "matched_keywords": [<string>, ...],
      "missing_keywords": [<string>, ...],
      "suggestions": [<string>, ...]
    }

    Scoring rubric:
    - 80-100 → Strong Match
    - 60-79  → Good Match
    - 40-59  → Fair Match
    - 0-39   → Weak Match

    matched_keywords: important skills/tools/qualifications present in BOTH documents (max 15).
    missing_keywords: important skills/tools/qualifications in the JD but absent from the resume (max 10).
    suggestions: 3-5 concrete, actionable improvements the candidate can make to their resume.
    Return ONLY the JSON object, no extra text.
""").strip()


def build_user_message(resume_text: str, job_description: str) -> str:
    # Truncate to keep within context limits
    resume_trimmed = resume_text[:6000]
    jd_trimmed = job_description[:4000]
    return (
        f"=== RESUME ===\n{resume_trimmed}\n\n"
        f"=== JOB DESCRIPTION ===\n{jd_trimmed}"
    )


# ── Score endpoint ───────────────────────────────────────────────────
@app.post("/score", response_model=ScoreResult)
async def score(
    resume: UploadFile = File(..., description="PDF, DOCX, or TXT resume"),
    job_description: str = Form(..., description="Plain-text job description"),
) -> ScoreResult:
    # 1. Validate file size (10 MB)
    contents = await resume.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File must be under 10 MB.")
    resume.file = io.BytesIO(contents)  # reset for parser

    # 2. Extract text
    resume_text = extract_text_from_upload(resume)
    if not resume_text or len(resume_text.strip()) < 50:
        raise HTTPException(
            status_code=422,
            detail="Could not extract meaningful text from the resume. Try a different format.",
        )

    if not job_description or len(job_description.strip()) < 30:
        raise HTTPException(status_code=422, detail="Job description is too short.")

    # 3. Call OpenAI
    if not _api_key:
        raise HTTPException(
            status_code=500,
            detail="OPENAI_API_KEY is not configured on the server.",
        )

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            temperature=0.2,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user",   "content": build_user_message(resume_text, job_description)},
            ],
        )
    except openai.AuthenticationError:
        raise HTTPException(status_code=500, detail="Invalid OpenAI API key.")
    except openai.RateLimitError:
        raise HTTPException(status_code=429, detail="OpenAI rate limit reached. Try again shortly.")
    except openai.OpenAIError as exc:
        raise HTTPException(status_code=502, detail=f"OpenAI error: {exc}")

    # 4. Parse JSON response
    raw = (response.choices[0].message.content or "").strip()
    # Strip accidental markdown fences
    raw = re.sub(r"^```[a-z]*\n?", "", raw)
    raw = re.sub(r"\n?```$", "", raw)

    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=502,
            detail="The AI returned an unexpected response. Please try again.",
        )

    # 5. Coerce & validate fields
    score_val = max(0, min(100, int(data.get("score", 0))))
    verdict = data.get("verdict", "Weak Match")
    if verdict not in {"Strong Match", "Good Match", "Fair Match", "Weak Match"}:
        verdict = "Weak Match"

    return ScoreResult(
        score=score_val,
        verdict=verdict,
        summary=str(data.get("summary", "")),
        matched_keywords=[str(k) for k in data.get("matched_keywords", [])],
        missing_keywords=[str(k) for k in data.get("missing_keywords", [])],
        suggestions=[str(s) for s in data.get("suggestions", [])],
    )


# ── Health check ─────────────────────────────────────────────────────
@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

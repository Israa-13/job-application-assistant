import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # ── Groq ──────────────────────────────────────────────
    GROQ_API_KEY = os.getenv("GROQ_API_KEY")
    GROQ_MODEL   = "meta-llama/llama-4-scout-17b-16e-instruct"

    # ── Temperature per call ──────────────────────────────
    TEMP_ANALYSIS    = 0.1   # match score + gap analysis  → consistent
    TEMP_REWRITER    = 0.4   # CV bullet rewriter           → grounded creativity
    TEMP_COVER_LETTER = 0.7  # cover letter                 → natural writing
    TEMP_KEYWORDS    = 0.1   # ATS keyword check            → consistent

    # ── Flask ─────────────────────────────────────────────
    FLASK_PORT   = int(os.getenv("FLASK_PORT", 5000))
    FLASK_ENV    = os.getenv("FLASK_ENV", "development")
    FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

    # ── File Upload ───────────────────────────────────────
    MAX_CV_SIZE_MB   = 5
    ALLOWED_EXTENSIONS = {"pdf"}

    @staticmethod
    def validate():
        if not Config.GROQ_API_KEY:
            raise ValueError("GROQ_API_KEY is missing from .env")
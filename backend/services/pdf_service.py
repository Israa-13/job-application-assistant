import pdfplumber
import io
import re
from config import Config


def extract_text_from_pdf(file) -> str:
    """
    Accept either a file path (str) or a file-like object (Flask request.files).
    Returns extracted text as a single cleaned string.
    Raises ValueError if the file is empty, too large, or unreadable.
    """
    # ── Size check ────────────────────────────────────────
    file.seek(0, 2)                        # seek to end
    size_mb = file.tell() / (1024 * 1024)
    file.seek(0)                           # reset to start

    if size_mb > Config.MAX_CV_SIZE_MB:
        raise ValueError(
            f"File is {size_mb:.1f} MB — maximum allowed is {Config.MAX_CV_SIZE_MB} MB."
        )

    # ── Extract ───────────────────────────────────────────
    raw_bytes = file.read()

    try:
        with pdfplumber.open(io.BytesIO(raw_bytes)) as pdf:
            pages = []
            for page in pdf.pages:
                text = page.extract_text()
                if text:
                    pages.append(text.strip())
    except Exception as e:
        raise ValueError(f"Could not read PDF: {str(e)}")

    # ── Validate output ───────────────────────────────────
    if not pages:
        raise ValueError(
            "No text could be extracted. "
            "The PDF may be scanned or image-based — please use a text-based PDF."
        )

    full_text = "\n\n".join(pages)

    # ── Clean ─────────────────────────────────────────────
    full_text = _clean_text(full_text)

    # ── Token budget guard (~12K TPM limit on free tier) ──
    # Rough estimate: 1 token ≈ 4 chars. Cap at 6000 tokens worth of CV text.
    max_chars = 6000 * 4
    if len(full_text) > max_chars:
        full_text = full_text[:max_chars]

    return full_text


def _clean_text(text: str) -> str:
    """
    Remove common PDF extraction noise without losing meaningful content.
    """
    lines = text.splitlines()
    cleaned = []

    for line in lines:
        line = line.strip()

        # Drop empty lines and single-character noise
        if len(line) < 2:
            continue

        # Drop lines that are purely non-alphanumeric (table borders, etc.)
        if not any(c.isalnum() for c in line):
            continue

        cleaned.append(line)

    result = "\n".join(cleaned)

    # Fix merged words from LaTeX PDFs: insert space before a capital
    # that immediately follows a lowercase letter (e.g. "BasedinLahore" → "Based in Lahore")
    result = re.sub(r'([a-z])([A-Z])', r'\1 \2', result)

    return result
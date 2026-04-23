from config import Config


def allowed_file(filename: str) -> bool:
    """
    Check that the uploaded file has an allowed extension.
    Covers the case where someone uploads a .docx or image by mistake.
    """
    return (
        "." in filename and
        filename.rsplit(".", 1)[1].lower() in Config.ALLOWED_EXTENSIONS
    )


def validate_jd(jd_text: str) -> str:
    """
    Basic validation for the job description text field.
    Returns a cleaned string or raises ValueError with a user-friendly message.
    """
    if not jd_text or not jd_text.strip():
        raise ValueError("Job description cannot be empty.")

    cleaned = jd_text.strip()

    if len(cleaned) < 50:
        raise ValueError(
            "Job description is too short — please paste the full job posting."
        )

    # Cap JD length at ~4000 tokens worth of text to stay within token budget
    max_chars = 4000 * 4
    if len(cleaned) > max_chars:
        cleaned = cleaned[:max_chars]

    return cleaned
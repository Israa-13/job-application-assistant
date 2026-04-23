import json
from groq import Groq
from config import Config

client = Groq(api_key=Config.GROQ_API_KEY)


def _call(system: str, user: str, temperature: float) -> str:
    """
    Single reusable function that talks to the Groq API.
    All four analysis functions go through this.
    """
    response = client.chat.completions.create(
        model=Config.GROQ_MODEL,
        temperature=temperature,
        max_tokens=1000,
        messages=[
            {"role": "system", "content": system},
            {"role": "user",   "content": user},
        ],
    )
    return response.choices[0].message.content


def _parse_json(raw: str) -> dict:
    """
    Safely parse JSON from LLM output.
    Strips markdown fences and fixes control characters inside string values.
    """
    import re

    cleaned = raw.strip()

    # Strip markdown fences
    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[-1]
    if cleaned.endswith("```"):
        cleaned = cleaned.rsplit("```", 1)[0]

    cleaned = cleaned.strip()

    # First attempt — try parsing as-is
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        pass

    # Second attempt — escape literal newlines/tabs only inside string values.
    # This regex matches JSON strings and replaces control chars within them.
    def fix_string(match):
        s = match.group(0)
        s = s.replace('\n', '\\n')
        s = s.replace('\r', '\\r')
        s = s.replace('\t', '\\t')
        return s

    fixed = re.sub(r'"(?:[^"\\]|\\.)*"', fix_string, cleaned, flags=re.DOTALL)

    return json.loads(fixed)


# ── Call 1 — Match Score & Gap Analysis ──────────────────

def analyze_match(cv_text: str, jd_text: str) -> dict:
    """
    Returns a match score (0-100) and gap analysis between the CV and JD.

    Output shape:
    {
        "score": 74,
        "matching_skills": ["Python", "Flask", ...],
        "missing_skills":  ["Docker", "CI/CD", ...],
        "gaps":            ["Candidate lacks production deployment experience...", ...],
        "verdict":         "Strong technical fit but missing DevOps exposure."
    }
    """
    system = (
        "You are an expert recruiter and career coach. "
        "Respond ONLY with a valid JSON object. "
        "No markdown, no explanation, no preamble — pure JSON only."
    )
    user = f"""Compare this CV against the job description and return a JSON object.

CV:
{cv_text}

Job Description:
{jd_text}

Return exactly this JSON structure:
{{
  "score": <integer 0-100>,
  "matching_skills": [<list of matching skills/keywords as strings>],
  "missing_skills": [<list of missing skills/keywords as strings>],
  "gaps": [<list of 2-3 sentences identifying key gaps>],
  "verdict": "<one sentence overall summary>"
}}"""

    raw = _call(system, user, Config.TEMP_ANALYSIS)
    return _parse_json(raw)


# ── Call 2 — CV Bullet Rewriter ───────────────────────────

def rewrite_bullets(cv_text: str, jd_text: str) -> dict:
    """
    Rewrites CV bullet points to better match the job description.
    Returns original and rewritten pairs so the frontend can show a diff.

    Output shape:
    {
        "rewritten_bullets": [
            {"original": "...", "rewritten": "..."},
            ...
        ]
    }
    """
    system = (
        "You are an expert CV writer specializing in ATS optimization. "
        "Respond ONLY with a valid JSON object. "
        "No markdown, no explanation, no preamble — pure JSON only."
    )
    user = f"""Rewrite the bullet points from this CV to better match the job description.

CV:
{cv_text}

Job Description:
{jd_text}

Rules:
- Use strong action verbs
- Mirror keywords from the JD naturally
- Do NOT invent specific numbers or metrics not present in the original
- Stay truthful to the original meaning
- Keep each rewritten bullet to one or two sentences

Return exactly this JSON structure:
{{
  "rewritten_bullets": [
    {{"original": "<original bullet>", "rewritten": "<rewritten bullet>"}},
    ...
  ]
}}"""

    raw = _call(system, user, Config.TEMP_REWRITER)
    return _parse_json(raw)


# ── Call 3 — Cover Letter ─────────────────────────────────

def generate_cover_letter(cv_text: str, jd_text: str, tone: str = "professional") -> dict:
    """
    Generates a tailored cover letter.
    tone can be: "professional", "conversational", or "confident"

    Output shape:
    {
        "cover_letter": "<full cover letter text>"
    }
    """
    system = (
        "You are an expert cover letter writer. "
        "Write in a natural, human tone. "
        "Never use filler openers like 'I am writing to express my interest.' "
        "Respond ONLY with a valid JSON object. "
        "No markdown, no explanation — pure JSON only."
    )
    user = f"""Write a cover letter for this candidate applying to this job.

CV:
{cv_text}

Job Description:
{jd_text}

Requirements:
- Tone: {tone}
- Open with a specific hook related to the role or company
- Highlight 2-3 most relevant experiences from the CV
- Address any visible gaps honestly but positively
- Close with a confident call to action
- Maximum 3 paragraphs, under 350 words

Return exactly this JSON structure:
{{
  "cover_letter": "<full cover letter text with paragraphs separated by newlines>"
}}"""

    raw = _call(system, user, Config.TEMP_COVER_LETTER)
    return _parse_json(raw)


# ── Call 4 — ATS Keyword Check ────────────────────────────

def check_keywords(cv_text: str, jd_text: str) -> dict:
    """
    Extracts important ATS keywords from the JD and checks
    whether each appears in the CV.

    Output shape:
    {
        "keywords": [
            {"keyword": "Docker", "in_cv": false, "importance": "high"},
            {"keyword": "Python", "in_cv": true,  "importance": "high"},
            ...
        ]
    }
    """
    system = (
        "You are an ATS optimization specialist. "
        "Respond ONLY with a valid JSON object. "
        "No markdown, no explanation, no preamble — pure JSON only."
    )
    user = f"""Extract the most important ATS keywords from this job description
and check whether each one appears in the CV.

CV:
{cv_text}

Job Description:
{jd_text}

Rules:
- Focus on technical skills, tools, frameworks, and role-specific terms
- Importance is "high" if mentioned multiple times or is clearly central to the role
- in_cv should be true only if the keyword genuinely appears in the CV
- Return 10-15 keywords maximum

Return exactly this JSON structure:
{{
  "keywords": [
    {{"keyword": "<keyword>", "in_cv": <true or false>, "importance": "<high|medium|low>"}},
    ...
  ]
}}"""

    raw = _call(system, user, Config.TEMP_KEYWORDS)
    return _parse_json(raw)


# ── Main entry point ──────────────────────────────────────

def run_full_analysis(cv_text: str, jd_text: str, tone: str = "professional") -> dict:
    """
    Runs all four calls and bundles results into one response dict.
    This is what analyze.py will call — one function, one result.
    """
    return {
        "match":        analyze_match(cv_text, jd_text),
        "bullets":      rewrite_bullets(cv_text, jd_text),
        "cover_letter": generate_cover_letter(cv_text, jd_text, tone),
        "keywords":     check_keywords(cv_text, jd_text),
    }
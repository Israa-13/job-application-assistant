# Job Application Assistant

An AI-powered full-stack web application that analyzes a candidate's CV against a job description and returns a match score, rewritten CV bullets, a tailored cover letter, and an ATS keyword report.

Built as a capstone project for an AI Engineering certification program.

---

## What It Does

The user uploads their CV as a PDF and pastes a job description. The application runs four sequential LLM analyses and returns the results in a tabbed interface:

- **Match Score** — a 0-100 compatibility score with matching skills, missing skills, and identified gaps
- **ATS Keywords** — important keywords from the JD grouped by importance, with each flagged as present or missing in the CV
- **CV Bullets** — all CV bullet points rewritten side-by-side to better match the JD's language and keywords
- **Cover Letter** — a tailored cover letter generated in the user's chosen tone (professional, conversational, or confident)

---

## Tech Stack

**Backend**
- Flask — REST API server
- pdfplumber — PDF text extraction
- Groq API with Llama 4 Scout (`meta-llama/llama-4-scout-17b-16e-instruct`) — LLM inference
- flask-cors — cross-origin request handling
- python-dotenv — environment variable management
- gunicorn — production WSGI server

**Frontend**
- React with Vite — UI and build tooling
- Tailwind CSS — styling
- Axios — HTTP client

**Deployment**
- Vercel — frontend
- Render — backend

---

## Project Structure

```
job-application-assistant/
├── backend/
│   ├── app.py                  # Flask app factory, CORS, blueprint registration
│   ├── config.py               # Environment variables, model config, temperatures
│   ├── requirements.txt
│   ├── .env.example
│   ├── routes/
│   │   └── analyze.py          # POST /api/analyze, GET /api/health
│   ├── services/
│   │   ├── pdf_service.py      # PDF extraction and cleaning
│   │   └── llm_service.py      # All four Groq API calls
│   └── utils/
│       └── helpers.py          # File and JD validation
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── pages/
        │   └── Home.jsx        # Two-column layout
        ├── components/
        │   ├── UploadPanel.jsx # CV upload, JD input, tone selector, submit
        │   ├── ResultsPanel.jsx# Tabbed results container
        │   ├── ScoreCard.jsx   # Match score ring and skills breakdown
        │   ├── KeywordBadges.jsx # ATS keyword pills grouped by importance
        │   ├── BulletDiff.jsx  # Side-by-side original vs rewritten bullets
        │   ├── CoverLetter.jsx # Cover letter display with copy button
        │   └── Loader.jsx      # Spinner shown during analysis
        ├── hooks/
        │   └── useAnalysis.js  # State management and API call logic
        └── services/
            └── api.js          # Axios call to /api/analyze
```

---

## Local Setup

### Prerequisites

- Python 3.10+
- Node.js 18+
- A Groq API key (free at console.groq.com)

### Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

Copy `.env.example` to `.env` and fill in your values:

```
GROQ_API_KEY=your_groq_api_key_here
FLASK_ENV=development
FLASK_PORT=5000
FRONTEND_URL=http://localhost:5173
```

Start the server:

```bash
python app.py
```

Flask will run on `http://localhost:5000`. Verify with `GET /api/health`.

### Frontend

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env`:

```
VITE_API_URL=http://localhost:5000
```

Start the dev server:

```bash
npm run dev
```

React will run on `http://localhost:5173`.

---

## API Reference

### POST /api/analyze

Accepts `multipart/form-data` with the following fields:

| Field | Type | Required | Description |
|---|---|---|---|
| `cv` | File (PDF) | Yes | Candidate CV, max 5 MB |
| `job_description` | Text | Yes | Full job description, min 50 chars |
| `tone` | Text | No | Cover letter tone: `professional` (default), `conversational`, `confident` |

**Success response (200):**

```json
{
  "match": {
    "score": 85,
    "matching_skills": ["Python", "Flask", "LLMs"],
    "missing_skills": ["Docker", "Microservices"],
    "gaps": ["Candidate lacks production deployment experience."],
    "verdict": "Strong technical fit but missing DevOps exposure."
  },
  "bullets": {
    "rewritten_bullets": [
      { "original": "...", "rewritten": "..." }
    ]
  },
  "cover_letter": {
    "cover_letter": "..."
  },
  "keywords": {
    "keywords": [
      { "keyword": "Python", "in_cv": true, "importance": "high" }
    ]
  }
}
```

**Error responses:**

| Status | Reason |
|---|---|
| 400 | Missing CV, missing JD, or JD too short |
| 422 | PDF could not be read (scanned or corrupted) |
| 500 | LLM analysis failed |

### GET /api/health

Returns `{"status": "ok"}` — used to verify the server is running.

---

## Prompt Design

The application makes four separate LLM calls rather than one combined call. This gives better output quality, easier debugging, and allows results to be displayed progressively.

Each call uses a different temperature tuned to the task:

| Call | Temperature | Reason |
|---|---|---|
| Match score + gap analysis | 0.1 | Needs consistency and accuracy |
| CV bullet rewriting | 0.4 | Needs creativity grounded in facts |
| Cover letter | 0.7 | Needs natural, varied writing |
| ATS keyword check | 0.1 | Needs consistency and accuracy |

All calls except the cover letter request pure JSON output. The cover letter call returns JSON with a single string field to keep parsing consistent across all four calls.

---

## Problems Encountered and Solutions

**1. Groq client failing with `unexpected keyword argument proxies`**

The `groq` package pinned in `requirements.txt` (version 0.9.0) was incompatible with the version of `httpx` that was installed. The Groq client internally passes a `proxies` argument that newer httpx versions no longer accept.

Solution: upgraded groq to version 1.2.0 which is compatible with the installed httpx version. Updated `requirements.txt` accordingly.

---

**2. LLM returning invalid JSON with control characters**

The first parse fix replaced all newline characters globally before calling `json.loads`. This resolved the original error (literal newlines inside string values) but introduced a new one — structural newlines between JSON keys were also being escaped, which broke the JSON structure entirely.

Solution: used a regex that matches only content inside quoted strings and escapes control characters within those matches, leaving structural newlines untouched. Added a first-attempt parse before applying the regex so clean responses are never modified unnecessarily.

---

**3. PDF text extraction merging words together**

CVs compiled with LaTeX (via Overleaf) produced merged words in pdfplumber output, for example `ArtificialIntelligence` instead of `Artificial Intelligence` and `BasedinLahore` instead of `Based in Lahore`. This is a known issue with how some LaTeX PDF renderers encode character spacing.

Solution: added a regex substitution in `_clean_text()` that inserts a space before any uppercase letter that immediately follows a lowercase letter. This correctly splits most merged words without affecting intentional camelCase or acronyms.

---

**4. Windows Firewall blocking Flask on first run**

On the first run of `python app.py`, Windows Firewall showed a prompt asking whether to allow Python on public and private networks.

Solution: allow access on both network types. This is a standard one-time Windows prompt for any program that opens a local port and does not indicate a security issue.

---

**5. `.env` file seeded incorrectly**

The PowerShell `Set-Content` command intended to write key-value pairs to the `.env` file was instead pasted as literal text into the file itself, resulting in the command string being stored rather than the environment variable values.

Solution: open the `.env` file directly in VS Code, delete all contents, and manually paste only the four key-value pairs without any surrounding command syntax.

---

**6. Vite project initialisation warning about non-empty directory**

Running `npm create vite@latest . -- --template react` inside the existing `frontend` folder (which already contained manually created files) prompted a warning about the directory not being empty.

Solution: selected "Ignore files and continue" rather than "Remove existing files". This preserves all manually created files and only adds the Vite configuration on top.

---

## Deployment

Deployment is planned. The intended setup is:

- **Backend** on Render (free tier Web Service)
- **Frontend** on Vercel (free tier)

### Backend on Render

1. Create a new Web Service on render.com connected to this repository
2. Set Root Directory to `backend`
3. Set Build Command to `pip install -r requirements.txt`
4. Set Start Command to `gunicorn app:create_app()`
5. Add environment variables: `GROQ_API_KEY`, `FLASK_ENV=production`, `FLASK_PORT=5000`, `FRONTEND_URL=<your Vercel URL>`

Note: the free tier on Render spins down after 15 minutes of inactivity. The first request after inactivity will have a cold start of approximately 30 seconds.

### Frontend on Vercel

1. Create a new Project on vercel.com connected to this repository
2. Set Root Directory to `frontend`
3. Set Framework Preset to Vite
4. Add environment variable: `VITE_API_URL=<your Render URL>`

After deploying the frontend, go back to Render and update `FRONTEND_URL` to the Vercel deployment URL so CORS is configured correctly for production.

---

## Planned Features

**Course and resource recommendations for missing skills**

After the gap analysis runs, a fifth LLM call will take the list of missing skills and return curated learning resources for each — free courses, documentation, and tutorials. These will appear as a new tab in the results panel alongside the existing four. The goal is to make the tool useful not just for the immediate application but for longer-term skill development.

**Downloadable rewritten CV**

An option to download the rewritten CV bullets as a formatted PDF. The plan is to reconstruct the full CV on the backend by injecting the rewritten bullets back into the original structure and generating a clean PDF using a library such as ReportLab or WeasyPrint. The download will be triggered by a button in the CV Bullets tab.

---

## Known Limitations

- The LLM occasionally mentions skills or experiences in the cover letter that are not present in the CV. The bullet rewriter prompt explicitly forbids inventing metrics, but cover letters are harder to constrain.
- PDFs that are scanned images rather than text-based will fail extraction. The error message informs the user to use a text-based PDF.
- The free tier Groq model has a limit of 1,000 requests per day. For production use beyond personal or portfolio purposes, a paid plan would be required.

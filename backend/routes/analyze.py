from flask import Blueprint, request, jsonify
from services.pdf_service import extract_text_from_pdf
from services.llm_service import run_full_analysis
from utils.helpers import allowed_file, validate_jd

analyze_bp = Blueprint("analyze", __name__)


@analyze_bp.route("/analyze", methods=["POST"])
def analyze():
    # ── 1. Check CV file is present ───────────────────────
    if "cv" not in request.files:
        return jsonify({"error": "No CV file uploaded."}), 400

    cv_file = request.files["cv"]

    if cv_file.filename == "":
        return jsonify({"error": "CV file has no filename."}), 400

    if not allowed_file(cv_file.filename):
        return jsonify({"error": "Only PDF files are accepted."}), 400

    # ── 2. Check job description is present ───────────────
    jd_raw = request.form.get("job_description", "")

    try:
        jd_text = validate_jd(jd_raw)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

    # ── 3. Get optional tone for cover letter ─────────────
    tone = request.form.get("tone", "professional")
    if tone not in ("professional", "conversational", "confident"):
        tone = "professional"

    # ── 4. Extract CV text ────────────────────────────────
    try:
        cv_text = extract_text_from_pdf(cv_file)
    except ValueError as e:
        return jsonify({"error": str(e)}), 422

    # ── 5. Run LLM analysis ───────────────────────────────
    try:
        results = run_full_analysis(cv_text, jd_text, tone)
    except Exception as e:
        return jsonify({"error": f"Analysis failed: {str(e)}"}), 500

    # ── 6. Return results ─────────────────────────────────
    return jsonify(results), 200


@analyze_bp.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200
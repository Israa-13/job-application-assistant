import { useState, useRef } from "react";

export default function UploadPanel({ onSubmit, loading }) {
  const [cvFile, setCvFile]         = useState(null);
  const [jd, setJd]                 = useState("");
  const [tone, setTone]             = useState("professional");
  const [dragOver, setDragOver]     = useState(false);
  const fileInputRef                = useRef(null);

  function handleFile(file) {
    if (file && file.type === "application/pdf") {
      setCvFile(file);
    } else {
      alert("Please upload a PDF file.");
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }

  function handleSubmit() {
    if (!cvFile)        return alert("Please upload your CV.");
    if (jd.trim() === "") return alert("Please paste a job description.");
    onSubmit(cvFile, jd, tone);
  }

  return (
    <div className="space-y-6">

      {/* CV Upload */}
      <div>
        <label className="block text-xs uppercase tracking-widest text-slate-400 mb-2">
          Your CV
        </label>
        <div
          onClick={() => fileInputRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
            ${dragOver
              ? "border-indigo-400 bg-indigo-50"
              : cvFile
                ? "border-emerald-300 bg-emerald-50"
                : "border-slate-200 hover:border-slate-300 bg-slate-50"
            }`}>

          {cvFile ? (
            <div className="space-y-1">
              <p className="text-emerald-600 font-medium text-sm">✓ {cvFile.name}</p>
              <p className="text-slate-400 text-xs">Click to replace</p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="text-slate-500 text-sm">Drop your CV here or click to browse</p>
              <p className="text-slate-400 text-xs">PDF only · max 5 MB</p>
            </div>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />
      </div>

      {/* Job Description */}
      <div>
        <label className="block text-xs uppercase tracking-widest text-slate-400 mb-2">
          Job Description
        </label>
        <textarea
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          rows={8}
          placeholder="Paste the full job description here..."
          className="w-full border border-slate-200 rounded-xl p-4 text-sm text-slate-700 placeholder-slate-300 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent transition"
        />
      </div>

      {/* Tone selector */}
      <div>
        <label className="block text-xs uppercase tracking-widest text-slate-400 mb-2">
          Cover Letter Tone
        </label>
        <div className="flex gap-3">
          {["professional", "conversational", "confident"].map((t) => (
            <button
              key={t}
              onClick={() => setTone(t)}
              className={`flex-1 py-2 text-sm rounded-lg border capitalize transition-colors
                ${tone === t
                  ? "border-indigo-400 bg-indigo-50 text-indigo-700 font-medium"
                  : "border-slate-200 text-slate-500 hover:border-slate-300"
                }`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium rounded-xl transition-colors text-sm">
        {loading ? "Analyzing..." : "Analyze my application →"}
      </button>

    </div>
  );
}
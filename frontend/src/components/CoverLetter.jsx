import { useState } from "react";

export default function CoverLetter({ coverLetter }) {
  const [copied, setCopied] = useState(false);
  const text = coverLetter.cover_letter;

  function handleCopy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  // Replace \n escape sequences with real newlines for display
  const paragraphs = text
    .replace(/\\n/g, "\n")
    .split("\n")
    .filter((p) => p.trim() !== "");

  return (
    <div className="space-y-4">

      {/* Copy button */}
      <div className="flex justify-end">
        <button
          onClick={handleCopy}
          className="flex items-center gap-2 px-4 py-2 text-sm border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors">
          {copied ? (
            <>
              <span className="text-emerald-500">✓</span> Copied
            </>
          ) : (
            <>
              <span>⎘</span> Copy to clipboard
            </>
          )}
        </button>
      </div>

      {/* Letter body */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        {paragraphs.map((para, i) => (
          <p key={i} className="text-sm text-slate-700 leading-relaxed">
            {para}
          </p>
        ))}
      </div>

    </div>
  );
}
import { useState } from "react";
import ScoreCard from "./ScoreCard";
import KeywordBadges from "./KeywordBadges";
import BulletDiff from "./BulletDiff";
import CoverLetter from "./CoverLetter";

const TABS = [
  { id: "match",        label: "Match Score"   },
  { id: "keywords",     label: "ATS Keywords"  },
  { id: "bullets",      label: "CV Bullets"    },
  { id: "cover_letter", label: "Cover Letter"  },
];

export default function ResultsPanel({ results }) {
  const [activeTab, setActiveTab] = useState("match");

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">

      {/* Tab bar */}
      <div className="flex border-b border-slate-200 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px
              ${activeTab === tab.id
                ? "border-indigo-500 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
              }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="p-6">
        {activeTab === "match"        && <ScoreCard      match={results.match} />}
        {activeTab === "keywords"     && <KeywordBadges  keywords={results.keywords.keywords} />}
        {activeTab === "bullets"      && <BulletDiff     bullets={results.bullets} />}
        {activeTab === "cover_letter" && <CoverLetter    coverLetter={results.cover_letter} />}
      </div>

    </div>
  );
}
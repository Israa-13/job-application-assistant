export default function ScoreCard({ match }) {
  const { score, verdict, matching_skills, missing_skills, gaps } = match;

  const scoreColor =
    score >= 75 ? "text-emerald-600" :
    score >= 50 ? "text-amber-500"   :
                  "text-red-500";

  const ringColor =
    score >= 75 ? "border-emerald-400" :
    score >= 50 ? "border-amber-400"   :
                  "border-red-400";

  return (
    <div className="space-y-6">

      {/* Score ring */}
      <div className="flex items-center gap-6">
        <div className={`w-24 h-24 rounded-full border-8 ${ringColor} flex items-center justify-center flex-shrink-0`}>
          <span className={`text-3xl font-bold ${scoreColor}`}>{score}</span>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">Match score</p>
          <p className="text-slate-700 text-sm leading-relaxed">{verdict}</p>
        </div>
      </div>

      {/* Matching skills */}
      {matching_skills?.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">Matching skills</p>
          <div className="flex flex-wrap gap-2">
            {matching_skills.map((skill) => (
              <span key={skill} className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs rounded-full border border-emerald-200">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Missing skills */}
      {missing_skills?.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">Missing skills</p>
          <div className="flex flex-wrap gap-2">
            {missing_skills.map((skill) => (
              <span key={skill} className="px-3 py-1 bg-red-50 text-red-600 text-xs rounded-full border border-red-200">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Gaps */}
      {gaps?.length > 0 && (
        <div>
          <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">Key gaps</p>
          <ul className="space-y-2">
            {gaps.map((gap, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-600 leading-relaxed">
                <span className="text-slate-300 mt-0.5">→</span>
                {gap}
              </li>
            ))}
          </ul>
        </div>
      )}

    </div>
  );
}
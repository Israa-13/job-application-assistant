export default function KeywordBadges({ keywords }) {
  const high   = keywords.filter((k) => k.importance === "high");
  const medium = keywords.filter((k) => k.importance === "medium");
  const low    = keywords.filter((k) => k.importance === "low");

  function Badge({ keyword, in_cv }) {
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border
        ${in_cv
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-red-50 text-red-600 border-red-200"
        }`}>
        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${in_cv ? "bg-emerald-500" : "bg-red-400"}`} />
        {keyword}
      </span>
    );
  }

  function Group({ title, items }) {
    if (!items?.length) return null;
    return (
      <div>
        <p className="text-xs uppercase tracking-widest text-slate-400 mb-2">{title}</p>
        <div className="flex flex-wrap gap-2">
          {items.map((k) => <Badge key={k.keyword} {...k} />)}
        </div>
      </div>
    );
  }

  const present = keywords.filter((k) => k.in_cv).length;
  const total   = keywords.length;

  return (
    <div className="space-y-5">

      {/* Summary line */}
      <p className="text-sm text-slate-500">
        <span className="font-medium text-slate-700">{present} of {total}</span> keywords found in your CV.
        {present < total && (
          <span className="text-red-500 ml-1">
            Add the missing ones to improve your ATS score.
          </span>
        )}
      </p>

      <Group title="High importance" items={high} />
      <Group title="Medium importance" items={medium} />
      <Group title="Low importance" items={low} />

      {/* Legend */}
      <div className="flex items-center gap-4 pt-2 border-t border-slate-100">
        <span className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Found in CV
        </span>
        <span className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400" /> Missing
        </span>
      </div>

    </div>
  );
}
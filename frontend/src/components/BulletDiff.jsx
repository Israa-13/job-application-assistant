export default function BulletDiff({ bullets }) {
  const { rewritten_bullets } = bullets;

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        <span className="font-medium text-slate-700">{rewritten_bullets.length} bullets</span> rewritten to better match the job description.
      </p>

      {/* Column headers */}
      <div className="grid grid-cols-2 gap-4">
        <p className="text-xs uppercase tracking-widest text-slate-400">Original</p>
        <p className="text-xs uppercase tracking-widest text-slate-400">Rewritten</p>
      </div>

      {/* Bullet pairs */}
      <div className="space-y-3">
        {rewritten_bullets.map((pair, i) => (
          <div key={i} className="grid grid-cols-2 gap-4">

            {/* Original */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
              <p className="text-sm text-slate-500 leading-relaxed">{pair.original}</p>
            </div>

            {/* Rewritten */}
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3">
              <p className="text-sm text-indigo-800 leading-relaxed">{pair.rewritten}</p>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
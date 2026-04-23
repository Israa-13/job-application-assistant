export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="w-10 h-10 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin" />
      <p className="text-slate-500 text-sm tracking-wide">
        Analyzing your application — this takes 15–20 seconds...
      </p>
    </div>
  );
}
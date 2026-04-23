import { useAnalysis } from "../hooks/useAnalysis";
import UploadPanel from "../components/UploadPanel";
import ResultsPanel from "../components/ResultsPanel";
import Loader from "../components/Loader";

export default function Home() {
  const { results, loading, error, analyze } = useAnalysis();

  return (
    <div className="min-h-screen bg-slate-50">

      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-slate-800">Job Application Assistant</h1>
            <p className="text-xs text-slate-400">Powered by Llama 4 · Groq</p>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

          {/* Left — Upload Panel */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-sm font-medium text-slate-700 mb-5">Your application</h2>
            <UploadPanel onSubmit={analyze} loading={loading} />
          </div>

          {/* Right — Results */}
          <div>
            {loading && <Loader />}

            {error && !loading && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
                <p className="text-sm text-red-600 font-medium">Something went wrong</p>
                <p className="text-sm text-red-500 mt-1">{error}</p>
              </div>
            )}

            {results && !loading && (
              <ResultsPanel results={results} />
            )}

            {!results && !loading && !error && (
              <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-12 text-center">
                <p className="text-slate-400 text-sm">Your results will appear here</p>
                <p className="text-slate-300 text-xs mt-1">Upload your CV and paste a job description to get started</p>
              </div>
            )}
          </div>

        </div>
      </main>

    </div>
  );
}
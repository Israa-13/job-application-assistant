import { useState } from "react";
import { analyzeApplication } from "../services/api";

export function useAnalysis() {
  const [results, setResults]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  async function analyze(cvFile, jobDescription, tone) {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const data = await analyzeApplication(cvFile, jobDescription, tone);
      setResults(data);
    } catch (err) {
      // Show the backend's error message if available, otherwise a fallback
      const message =
        err.response?.data?.error ||
        "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return { results, loading, error, analyze };
}
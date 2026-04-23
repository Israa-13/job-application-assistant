import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL;

export async function analyzeApplication(cvFile, jobDescription, tone) {
  const formData = new FormData();
  formData.append("cv", cvFile);
  formData.append("job_description", jobDescription);
  formData.append("tone", tone);

  const response = await axios.post(`${BASE_URL}/api/analyze`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
}
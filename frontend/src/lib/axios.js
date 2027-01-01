import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.DEV ? "http://127.0.0.1:5001/api" : "/api",
});

export function errorMessage(error, fallback) {
  if (!error.response) return "Could not reach the server. Check your connection and try again.";
  if (error.response.status === 429) return "Too many requests. Wait 20 seconds and try again.";
  if (error.response.status === 413) return "This note is too large to save.";
  if (error.response.status === 404) return "Note not found.";
  return fallback;
}

export default api;

// Browser-facing API configuration.
//
// By default the client calls the API on the same origin using a relative
// path ("/api/..."). In development Vite proxies /api to the backend; in
// production the Express server (or reverse proxy) serves both the client
// and the API from one origin.
//
// Set VITE_API_BASE_URL only when the API lives on a different origin, e.g.
// "https://api.example.com". The browser must be able to reach that URL, and
// the API must allow cross-origin requests.
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "")
  .trim()
  .replace(/\/$/, "");

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`;
}

// Single source of truth for the backend URL.
// Canonical name (pre-existing): REACT_APP_BACKEND_URL.
// VITE_BACKEND_URL is accepted as a fallback so Vite-native setups keep working.
export const BACKEND_URL =
  import.meta.env.REACT_APP_BACKEND_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  "http://localhost:3001";

export default BACKEND_URL;

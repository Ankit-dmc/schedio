// Single source of truth for the backend URL.
// Supports both Vite (VITE_BACKEND_URL) and legacy CRA (REACT_APP_BACKEND_URL)
// env names so Docker/CI can migrate gradually.
export const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ||
  import.meta.env.REACT_APP_BACKEND_URL ||
  "http://localhost:3001";

export default BACKEND_URL;

// Runs before paint to apply the saved theme without a flash.
// Kept as a separate file (instead of an inline <script>) so the
// Content-Security-Policy can use a tight `script-src 'self'`.
try {
  var t = localStorage.getItem("schedio-theme");
  if (t === "dark" || (!t && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
    document.documentElement.classList.add("dark");
  }
} catch (e) {}

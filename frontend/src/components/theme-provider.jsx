import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// Drop-in replacement for the `next-themes` API this app uses, without the
// inline `<script>` that library renders to set the theme before paint.
// That inline script violates our tight `script-src 'self'` CSP
// (script-src-elem block) because a statically-served SPA cannot attach a
// per-response nonce or maintain a config-sensitive hash. Pre-paint theme
// is already handled by the external `/theme-init.js` (same storage key,
// same `dark` class logic), so this provider only needs to keep React state,
// the DOM class, and localStorage in sync at runtime.

const ThemeContext = createContext(null);

function systemTheme() {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

function initialTheme(storageKey, defaultTheme) {
  try {
    return localStorage.getItem(storageKey) || defaultTheme;
  } catch {
    return defaultTheme;
  }
}

export function ThemeProvider({
  children,
  storageKey = "schedio-theme",
  defaultTheme = "system",
  enableSystem = true,
}) {
  const [theme, setThemeState] = useState(() => initialTheme(storageKey, defaultTheme));
  const [sys, setSys] = useState(() => systemTheme());

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => setSys(e.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === storageKey) setThemeState(e.newValue || defaultTheme);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey, defaultTheme]);

  const resolvedTheme = theme === "system" ? sys : theme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedTheme === "dark");
    try {
      root.style.colorScheme = resolvedTheme === "dark" ? "dark" : "light";
    } catch {
      // Ignore: cosmetic only.
    }
  }, [resolvedTheme]);

  const setTheme = useCallback(
    (next) => {
      const value = typeof next === "function" ? next(theme) : next;
      setThemeState(value);
      try {
        localStorage.setItem(storageKey, value);
      } catch {
        // Ignore: private-mode writes throw; DOM class above still applies.
      }
    },
    [storageKey, theme],
  );

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      resolvedTheme,
      systemTheme: enableSystem ? sys : undefined,
      themes: enableSystem ? ["light", "dark", "system"] : ["light", "dark"],
    }),
    [theme, setTheme, resolvedTheme, sys, enableSystem],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (ctx) return ctx;
  // Safe fallback for components rendered outside the provider in tests.
  return {
    theme: "system",
    setTheme: () => {},
    resolvedTheme: "light",
    systemTheme: "light",
    themes: ["light", "dark", "system"],
  };
}

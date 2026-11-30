import React from "react";
import ReactDOM from "react-dom/client";
import { ThemeProvider } from "./components/theme-provider";
import "./index.css";
import App from "./App";
import { ErrorBoundary } from "./components/error-boundary";

// Outermost crash guard (boot included): without this, any throw during the
// initial render — including a lazy chunk failing to load while the backend
// 500s — unmounts the whole tree into a blank #root with no error or retry.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="schedio-theme">
        <App />
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);

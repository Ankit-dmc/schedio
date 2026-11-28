import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: "0.0.0.0",
  },
  preview: {
    port: 3000,
  },
  build: {
    outDir: "../backend/build",
    emptyOutDir: true,
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        advancedChunks: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router-dom|@remix-run)/ },
            { name: "radix", test: /node_modules[\\/]@radix-ui/ },
            { name: "charts", test: /node_modules[\\/]chart\.js/ },
            { name: "syntax", test: /node_modules[\\/](react-syntax-highlighter|refractor|prismjs)/ },
          ],
        },
      },
    },
  },
  envPrefix: ["VITE_", "REACT_APP_"],
});

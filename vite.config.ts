import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: [],
    clearMocks: true
  },
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "FlexibleDatePicker",
      formats: ["es", "cjs"],
      fileName: (format) => format === "es" ? "index.js" : "index.cjs"
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
      output: {
        assetFileNames: (asset) => asset.name === "style.css" ? "style.css" : "assets/[name]-[hash][extname]"
      }
    }
  }
});

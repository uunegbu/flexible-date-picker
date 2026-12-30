import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    clearMocks: true
  },
  build: {
    emptyOutDir: false,
    lib: {
      entry: "src/index.ts",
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

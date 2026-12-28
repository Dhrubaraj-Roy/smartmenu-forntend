import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { getBuildDefines } from "./buildVersion.js";

export default defineConfig({
  plugins: [react()],
  define: getBuildDefines(import.meta.dirname),
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
    css: true,
    maxWorkers: 4,
  },
});

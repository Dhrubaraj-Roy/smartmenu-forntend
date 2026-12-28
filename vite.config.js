import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { getBuildDefines } from "./buildVersion.js";

/**
 * Append a short content hash query string to `/favicon.svg` in `index.html`
 * so browsers invalidate cached favicons whenever `public/favicon.svg` changes.
 */
function faviconCacheBustPlugin(rootDir = import.meta.dirname) {
  const faviconPath = path.resolve(rootDir, "public/favicon.svg");
  return {
    name: "favicon-cache-bust",
    transformIndexHtml(html) {
      if (!existsSync(faviconPath)) return html;
      const hash = createHash("sha256").update(readFileSync(faviconPath)).digest("hex").slice(0, 8);
      return html.replace(
        /href=(["'])\/favicon\.svg(?:\?[^"']*)?\1/,
        `href=$1/favicon.svg?v=${hash}$1`
      );
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), faviconCacheBustPlugin()],
  define: getBuildDefines(import.meta.dirname),
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules/react-dom/") ||
            id.includes("node_modules/react-router")
          ) {
            return "vendor-react";
          }
          if (id.includes("node_modules/@tanstack/react-query")) {
            return "vendor-query";
          }
          return undefined;
        },
      },
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
});

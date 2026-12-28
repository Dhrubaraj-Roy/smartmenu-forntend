import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

const FRONTEND_ROOT = path.resolve(import.meta.dirname, "..");
const DIST_DIR = path.join(FRONTEND_ROOT, "dist");
const TITLE_RE = /<title>[\s\S]*?<\/title>/i;
const META_DESC_RE = /<meta\s+name=["']description["']\s+content=["'][\s\S]*?["']\s*\/?>/i;
const ROOT_DIV_RE = /<div\s+id=["']root["']><\/div>/i;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function replaceExactlyOnce(html, pattern, replacement, label) {
  if (!pattern.test(html)) {
    throw new Error(`Expected ${label} marker in dist/index.html before prerendering.`);
  }
  return html.replace(pattern, () => replacement);
}

async function prerenderLegalRoutes() {
  const templateHtml = readFileSync(path.join(DIST_DIR, "index.html"), "utf-8");

  const vite = await createServer({
    root: FRONTEND_ROOT,
    appType: "custom",
    server: { middlewareMode: true },
    optimizeDeps: { noDiscovery: true },
  });

  try {
    const [
      { LEGAL_NAV_LINKS, LEGAL_PAGES },
      { SUBSCRIPTION_CONTACT },
      { ThemeContext },
      { default: LegalPage },
    ] = await Promise.all([
      vite.ssrLoadModule("/src/constants/legalPages.js"),
      vite.ssrLoadModule("/src/constants/subscriptionPlans.js"),
      vite.ssrLoadModule("/src/context/ThemeContext.js"),
      vite.ssrLoadModule("/src/pages/LegalPage/index.jsx"),
    ]);

    const staticTheme = {
      theme: "light",
      isDark: false,
      setTheme: () => {},
      toggleTheme: () => {},
    };

    for (const { key, to } of LEGAL_NAV_LINKS) {
      const page = LEGAL_PAGES[key];
      const markup = renderToStaticMarkup(
        createElement(
          ThemeContext.Provider,
          { value: staticTheme },
          createElement(
            MemoryRouter,
            { initialEntries: [to] },
            createElement(LegalPage, { pageKey: key })
          )
        )
      );

      const pageTitle = `${page.title} — ${SUBSCRIPTION_CONTACT.businessName}`;
      let renderedHtml = replaceExactlyOnce(
        templateHtml,
        TITLE_RE,
        `<title>${escapeHtml(pageTitle)}</title>`,
        "<title>"
      );
      renderedHtml = replaceExactlyOnce(
        renderedHtml,
        META_DESC_RE,
        `<meta name="description" content="${escapeHtml(page.summary)}" />`,
        '<meta name="description">'
      );
      renderedHtml = replaceExactlyOnce(
        renderedHtml,
        ROOT_DIV_RE,
        `<div id="root">${markup}</div>`,
        '<div id="root"></div>'
      );

      const routeDir = path.join(DIST_DIR, to.replace(/^\/+/, ""));
      mkdirSync(routeDir, { recursive: true });
      writeFileSync(path.join(routeDir, "index.html"), renderedHtml, "utf-8");
      console.log(
        `Prerendered ${to} -> ${path.relative(FRONTEND_ROOT, path.join(routeDir, "index.html"))}`
      );
    }
  } finally {
    await vite.close();
  }
}

prerenderLegalRoutes().catch((error) => {
  console.error("Failed to prerender legal routes:", error);
  process.exitCode = 1;
});

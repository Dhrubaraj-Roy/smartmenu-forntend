import { env } from "@/lib/env";

export function App() {
  return (
    <main className="page-shell">
      <section className="surface-card">
        <span className="badge badge--success">Milestone 1 Complete</span>
        <h1 className="card-title card-title--lg">Smart Menu</h1>
        <p className="card-subtitle">
          Frontend repository foundation is configured with React (JSX), Vite, dedicated CSS
          stylesheets, ESLint, Prettier, and Vitest.
        </p>
        <div className="info-banner">
          <span className="info-banner__label">API Base URL:</span> <code>{env.apiBaseUrl}</code>
        </div>
      </section>
    </main>
  );
}

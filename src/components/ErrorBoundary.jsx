import { Component } from "react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Unhandled UI error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="page-shell">
          <div className="surface-card surface-card--compact">
            <h1 className="card-title">Something went wrong</h1>
            <p className="card-subtitle">Please reload the page to try again.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn btn--primary"
            >
              Reload page
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

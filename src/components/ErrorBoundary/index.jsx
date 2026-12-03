import { Component } from "react";

import Button from "@/components/Button";
import "./styles.css";

class ErrorBoundary extends Component {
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
        <main className="error-boundary-shell">
          <div className="sm-card error-boundary-card">
            <h1 className="sm-card-title">Something went wrong</h1>
            <p className="sm-card-subtitle">Please reload the page to try again.</p>
            <Button className="error-boundary-btn" onClick={() => window.location.reload()}>
              Reload page
            </Button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

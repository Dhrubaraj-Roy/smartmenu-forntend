import { Component, Suspense } from "react";

import useSeasonalTheme from "@/hooks/useSeasonalTheme";
import { SEASONAL_BACKDROPS } from "@/themes/seasonalRegistry";

class BackdropErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.warn("Seasonal backdrop failed to load; continuing without decorative effect.", error);
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

/**
 * Renders whichever seasonal backdrop component is registered for the active DB/env theme.
 * Keyed by seasonalTheme so switching themes clears any prior load error cleanly.
 */
const SeasonalBackdrop = ({ variant = "adaptive" }) => {
  const seasonalTheme = useSeasonalTheme();
  const BackdropComponent = SEASONAL_BACKDROPS[seasonalTheme] ?? null;

  if (!BackdropComponent) {
    return null;
  }

  return (
    <BackdropErrorBoundary key={seasonalTheme}>
      <Suspense fallback={null}>
        <BackdropComponent variant={variant} />
      </Suspense>
    </BackdropErrorBoundary>
  );
};

export default SeasonalBackdrop;

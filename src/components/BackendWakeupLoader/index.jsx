import { useEffect, useState, useSyncExternalStore } from "react";

import {
  calculateLoadingProgress,
  getBackendWakeupSnapshot,
  subscribeBackendWakeup,
} from "@/services/backendWakeup";
import "./styles.css";

const DEFAULT_LOADING_MESSAGE = "Getting things ready — this may take a moment…";

/**
 * Global centered progress loader that renders only when an API request
 * stalls while the backend is waking up, then completes cleanly to 100%.
 */
const BackendWakeupLoader = ({ message = DEFAULT_LOADING_MESSAGE, hidden = false }) => {
  const { phase, barStartedAt } = useSyncExternalStore(
    subscribeBackendWakeup,
    getBackendWakeupSnapshot,
    getBackendWakeupSnapshot
  );

  const [timing, setTiming] = useState({ startedAt: null, elapsedMs: 0 });

  useEffect(() => {
    if (phase !== "bar" || barStartedAt === null) {
      return undefined;
    }

    const tick = () => {
      setTiming({
        startedAt: barStartedAt,
        elapsedMs: Math.max(0, Date.now() - barStartedAt),
      });
    };

    const initialId = window.setTimeout(tick, 0);
    const intervalId = window.setInterval(tick, 150);

    return () => {
      window.clearTimeout(initialId);
      window.clearInterval(intervalId);
    };
  }, [phase, barStartedAt]);

  if (hidden || (phase !== "bar" && phase !== "completing")) {
    return null;
  }

  const isComplete = phase === "completing";
  const elapsedMs = timing.startedAt === barStartedAt ? timing.elapsedMs : 0;
  const progress = calculateLoadingProgress(elapsedMs, isComplete);

  return (
    <div className="sm-loader" aria-busy={!isComplete}>
      <div className="sm-loader__inner">
        <div className="sm-loader__row">
          <span className="sm-loader__message" role="status" aria-live="polite">
            {message}
          </span>
          <span className="sm-loader__percent" data-testid="wakeup-progress-percent">
            {progress}%
          </span>
        </div>

        <div
          className="sm-loader__track"
          role="progressbar"
          aria-label={message}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-valuetext={`${progress}%`}
        >
          <div className="sm-loader__fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  );
};

export default BackendWakeupLoader;

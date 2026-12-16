export const BACKEND_SLEEP_THRESHOLD_MS = 15 * 60 * 1000;
export const SLOW_REQUEST_THRESHOLD_MS = 1200;
export const COMPLETION_HOLD_MS = 280;
export const LAST_AWAKE_STORAGE_KEY = "smartmenu.backend.lastAwakeAt";

const listeners = new Set();

function readLastAwakeAt() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return null;
    }
    const raw = window.localStorage.getItem(LAST_AWAKE_STORAGE_KEY);
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeLastAwakeAt(timestamp) {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return;
    }
    if (timestamp === null) {
      window.localStorage.removeItem(LAST_AWAKE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(LAST_AWAKE_STORAGE_KEY, String(timestamp));
    }
  } catch {
    // Ignore storage write errors in restricted browser environments.
  }
}

export function isBackendPotentiallyCold(lastAwakeAt, now = Date.now()) {
  if (!Number.isFinite(lastAwakeAt) || lastAwakeAt <= 0) {
    return true;
  }
  return now - lastAwakeAt >= BACKEND_SLEEP_THRESHOLD_MS;
}

/**
 * Smooth 0–98% progress curve calibrated to long server cold starts;
 * 100% is emitted only once loading completes with a server response.
 */
export function calculateLoadingProgress(elapsedMs, isComplete = false) {
  if (isComplete) {
    return 100;
  }
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return 0;
  }

  const seconds = elapsedMs / 1000;
  let value;
  if (seconds <= 15) {
    value = (seconds / 15) * 45;
  } else if (seconds <= 35) {
    value = 45 + ((seconds - 15) / 20) * 33;
  } else if (seconds <= 55) {
    value = 78 + ((seconds - 35) / 20) * 15;
  } else {
    value = 93 + 5 * (1 - Math.exp(-(seconds - 55) / 25));
  }

  return Math.max(0, Math.min(98, Math.round(value)));
}

const state = {
  inFlightCount: 0,
  batchResponded: false,
  lastAwakeAt: readLastAwakeAt(),
  phase: "idle", // "idle" | "waiting" | "bar" | "completing"
  barStartedAt: null,
  waitTimerId: null,
  completeTimerId: null,
};

let snapshot = { phase: "idle", barStartedAt: null };

function emitChange() {
  if (snapshot.phase === state.phase && snapshot.barStartedAt === state.barStartedAt) {
    return;
  }
  snapshot = { phase: state.phase, barStartedAt: state.barStartedAt };
  for (const listener of listeners) {
    listener();
  }
}

function clearTimers() {
  if (state.waitTimerId !== null) {
    window.clearTimeout(state.waitTimerId);
    state.waitTimerId = null;
  }
  if (state.completeTimerId !== null) {
    window.clearTimeout(state.completeTimerId);
    state.completeTimerId = null;
  }
}

function scheduleWaitTimer() {
  if (state.waitTimerId !== null) {
    window.clearTimeout(state.waitTimerId);
  }
  state.waitTimerId = window.setTimeout(() => {
    state.waitTimerId = null;
    if (
      state.inFlightCount > 0 &&
      state.phase === "waiting" &&
      isBackendPotentiallyCold(state.lastAwakeAt)
    ) {
      state.phase = "bar";
      state.barStartedAt = Date.now();
      emitChange();
    }
  }, SLOW_REQUEST_THRESHOLD_MS);
}

/**
 * Track an in-flight API request. Only shows the centered wake-up overlay when
 * the backend is potentially sleeping (first hit or 15+ min idle) and no response
 * arrives within SLOW_REQUEST_THRESHOLD_MS.
 */
export function beginBackendRequest({ trackWakeup = true } = {}) {
  if (!trackWakeup || typeof window === "undefined") {
    return () => {};
  }

  state.inFlightCount += 1;

  if (state.phase === "idle" && isBackendPotentiallyCold(state.lastAwakeAt)) {
    state.batchResponded = false;
    state.phase = "waiting";
    state.barStartedAt = null;
    scheduleWaitTimer();
    emitChange();
  }

  let settled = false;
  return ({ responded = false } = {}) => {
    if (settled) {
      return;
    }
    settled = true;

    state.inFlightCount = Math.max(0, state.inFlightCount - 1);
    if (responded) {
      const now = Date.now();
      state.batchResponded = true;
      state.lastAwakeAt = now;
      writeLastAwakeAt(now);

      // Any server response while still waiting proves the backend is awake,
      // so cancel the wake-up threshold for any slower parallel requests.
      if (state.phase === "waiting") {
        if (state.waitTimerId !== null) {
          window.clearTimeout(state.waitTimerId);
          state.waitTimerId = null;
        }
        state.phase = "idle";
        state.barStartedAt = null;
        emitChange();
      }
    }

    if (state.inFlightCount > 0) {
      return;
    }

    if (state.waitTimerId !== null) {
      window.clearTimeout(state.waitTimerId);
      state.waitTimerId = null;
    }

    if (state.phase === "bar") {
      if (state.batchResponded) {
        state.phase = "completing";
        emitChange();
        state.completeTimerId = window.setTimeout(() => {
          state.completeTimerId = null;
          if (state.phase === "completing") {
            state.phase = "idle";
            state.barStartedAt = null;
            emitChange();
          }
        }, COMPLETION_HOLD_MS);
      } else {
        state.phase = "idle";
        state.barStartedAt = null;
        emitChange();
      }
      return;
    }

    if (state.phase === "waiting") {
      state.phase = "idle";
      state.barStartedAt = null;
      emitChange();
    }
  };
}

export function subscribeBackendWakeup(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getBackendWakeupSnapshot() {
  return snapshot;
}

export function resetBackendWakeupState({ lastAwakeAt = null } = {}) {
  if (typeof window !== "undefined") {
    clearTimers();
  }
  state.inFlightCount = 0;
  state.batchResponded = false;
  state.lastAwakeAt = lastAwakeAt;
  writeLastAwakeAt(lastAwakeAt);
  state.phase = "idle";
  state.barStartedAt = null;
  emitChange();
}

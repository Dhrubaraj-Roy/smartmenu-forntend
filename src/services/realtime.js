import { useEffect, useRef, useState } from "react";

import { openEventStreamResponse } from "@/services/client";

const RECONNECT_BASE_DELAY_MS = 1000;
const RECONNECT_MAX_DELAY_MS = 30000;

const activeStreams = new Map();

function buildStreamKey(path, params, authenticated) {
  const entries = Object.entries(params || {})
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .sort(([a], [b]) => a.localeCompare(b));
  return `${authenticated ? "staff" : "public"}:${path}:${JSON.stringify(entries)}`;
}

function parseSseBlock(rawBlock) {
  const lines = rawBlock.split("\n");
  let eventName = "message";
  const dataLines = [];
  let sawComment = false;

  for (const line of lines) {
    if (!line) {
      continue;
    }
    if (line.startsWith(":")) {
      sawComment = true;
      continue;
    }
    const colonIndex = line.indexOf(":");
    const field = colonIndex === -1 ? line : line.slice(0, colonIndex);
    let value = colonIndex === -1 ? "" : line.slice(colonIndex + 1);
    if (value.startsWith(" ")) {
      value = value.slice(1);
    }

    if (field === "event") {
      eventName = value || "message";
    } else if (field === "data") {
      dataLines.push(value);
    }
  }

  if (dataLines.length === 0) {
    return sawComment ? { type: "__heartbeat__", data: null } : null;
  }

  const rawData = dataLines.join("\n");
  let parsedData = rawData;
  try {
    parsedData = JSON.parse(rawData);
  } catch {
    // Keep string payload if non-JSON data arrives
  }

  return { type: eventName, data: parsedData };
}

export function extractSseFrames(buffer) {
  const normalized = buffer.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const blocks = normalized.split("\n\n");
  const remainder = blocks.pop() ?? "";
  const frames = [];

  for (const block of blocks) {
    if (!block.trim()) {
      continue;
    }
    const frame = parseSseBlock(block);
    if (frame) {
      frames.push(frame);
    }
  }

  return { frames, remainder };
}

function setStreamStatus(entry, nextStatus) {
  if (entry.status === nextStatus) {
    return;
  }
  entry.status = nextStatus;
  for (const listener of entry.listeners) {
    listener.onStatusChange?.(nextStatus);
  }
}

function emitStreamEvent(entry, event) {
  for (const listener of entry.listeners) {
    listener.onEvent?.(event);
  }
}

function clearStreamTimers(entry) {
  if (entry.reconnectTimer) {
    clearTimeout(entry.reconnectTimer);
    entry.reconnectTimer = null;
  }
}

function scheduleStreamReconnect(entry) {
  if (entry.closed || entry.listeners.size === 0) {
    return;
  }
  if (
    entry.pauseWhenHidden &&
    typeof document !== "undefined" &&
    document.visibilityState === "hidden"
  ) {
    setStreamStatus(entry, "idle");
    return;
  }

  clearStreamTimers(entry);
  const exponentialDelay = Math.min(
    RECONNECT_MAX_DELAY_MS,
    RECONNECT_BASE_DELAY_MS * 2 ** Math.min(entry.retryAttempt, 5)
  );
  const jitter = Math.floor(Math.random() * 350);
  entry.retryAttempt += 1;
  setStreamStatus(entry, "fallback");

  entry.reconnectTimer = setTimeout(() => {
    entry.reconnectTimer = null;
    connectStreamEntry(entry);
  }, exponentialDelay + jitter);
}

async function connectStreamEntry(entry) {
  if (entry.closed || entry.connecting || entry.listeners.size === 0) {
    return;
  }
  if (
    entry.pauseWhenHidden &&
    typeof document !== "undefined" &&
    document.visibilityState === "hidden"
  ) {
    setStreamStatus(entry, "idle");
    return;
  }

  clearStreamTimers(entry);
  entry.connecting = true;
  if (entry.status === "idle") {
    setStreamStatus(entry, "connecting");
  }

  const abortController = new AbortController();
  entry.abortController = abortController;

  try {
    const response = await openEventStreamResponse(entry.path, {
      params: entry.params,
      authenticated: entry.authenticated,
      signal: abortController.signal,
    });

    if (!response.body || typeof response.body.getReader !== "function") {
      throw new Error("Streaming response body is not supported in this browser.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buffer = "";

    if (entry.abortController === abortController) {
      entry.connecting = false;
    }

    while (!entry.closed && !abortController.signal.aborted) {
      const { value, done } = await reader.read();
      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const { frames, remainder } = extractSseFrames(buffer);
      buffer = remainder;

      for (const frame of frames) {
        if (entry.abortController !== abortController) {
          break;
        }
        if (entry.status !== "connected") {
          const isReconnect = entry.hasConnectedOnce;
          entry.hasConnectedOnce = true;
          entry.retryAttempt = 0;
          setStreamStatus(entry, "connected");
          if (isReconnect) {
            emitStreamEvent(entry, { type: "reconnected", data: {} });
          }
        }

        if (frame.type !== "__heartbeat__") {
          emitStreamEvent(entry, frame);
        }
      }
    }

    try {
      await reader.cancel();
    } catch {
      // Ignore cancel cleanup errors
    }
  } catch (error) {
    if (entry.abortController === abortController) {
      entry.connecting = false;
    }
    if (error?.name === "AbortError" || entry.closed) {
      return;
    }
    if (
      entry.abortController === abortController &&
      (error?.status === 401 || error?.status === 403 || error?.status === 404)
    ) {
      setStreamStatus(entry, "fallback");
      return;
    }
  } finally {
    if (entry.abortController === abortController) {
      entry.connecting = false;
      entry.abortController = null;
    }
  }

  if (!entry.closed && !abortController.signal.aborted && entry.listeners.size > 0) {
    scheduleStreamReconnect(entry);
  }
}

function handleVisibilityChange(entry) {
  if (typeof document === "undefined" || !entry.pauseWhenHidden) {
    return;
  }
  if (document.visibilityState === "hidden") {
    clearStreamTimers(entry);
    const activeAbort = entry.abortController;
    entry.abortController = null;
    entry.connecting = false;
    activeAbort?.abort();
    setStreamStatus(entry, "idle");
    return;
  }

  if (!entry.closed && entry.listeners.size > 0 && entry.status !== "connected") {
    entry.retryAttempt = 0;
    connectStreamEntry(entry);
  }
}

function subscribeToStream(options, listener) {
  const key = buildStreamKey(options.path, options.params, options.authenticated);
  let entry = activeStreams.get(key);

  if (!entry) {
    entry = {
      key,
      path: options.path,
      params: options.params || {},
      authenticated: Boolean(options.authenticated),
      pauseWhenHidden: Boolean(options.pauseWhenHidden),
      status: "idle",
      connecting: false,
      closed: false,
      hasConnectedOnce: false,
      retryAttempt: 0,
      reconnectTimer: null,
      abortController: null,
      listeners: new Set(),
      visibilityHandler: null,
    };

    if (entry.pauseWhenHidden && typeof document !== "undefined") {
      entry.visibilityHandler = () => handleVisibilityChange(entry);
      document.addEventListener("visibilitychange", entry.visibilityHandler);
    }

    activeStreams.set(key, entry);
  }

  entry.listeners.add(listener);
  listener.onStatusChange?.(entry.status);

  if (!entry.connecting && entry.status !== "connected" && !entry.reconnectTimer) {
    connectStreamEntry(entry);
  }

  return () => {
    entry.listeners.delete(listener);
    if (entry.listeners.size === 0) {
      entry.closed = true;
      clearStreamTimers(entry);
      entry.abortController?.abort();
      entry.abortController = null;
      if (entry.visibilityHandler && typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", entry.visibilityHandler);
      }
      activeStreams.delete(key);
    }
  };
}

export function resetRealtimeStreams() {
  for (const entry of activeStreams.values()) {
    entry.closed = true;
    clearStreamTimers(entry);
    entry.abortController?.abort();
    if (entry.visibilityHandler && typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", entry.visibilityHandler);
    }
  }
  activeStreams.clear();
}

export function useLiveEventStream({
  path,
  params,
  enabled = true,
  authenticated = false,
  pauseWhenHidden = !authenticated,
  onEvent,
} = {}) {
  const isActive = Boolean(enabled && path);
  const [status, setStatus] = useState("idle");
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  const paramsKey = buildStreamKey(path || "", params, authenticated);

  useEffect(() => {
    if (!isActive) {
      return undefined;
    }

    const parsedParams = params || {};
    return subscribeToStream(
      {
        path,
        params: parsedParams,
        authenticated,
        pauseWhenHidden,
      },
      {
        onStatusChange: (nextStatus) => {
          setStatus(nextStatus);
        },
        onEvent: (event) => {
          onEventRef.current?.(event);
        },
      }
    );
    // paramsKey stably represents params & path changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, path, authenticated, pauseWhenHidden, paramsKey]);

  const effectiveStatus = isActive ? status : "idle";

  return {
    status: effectiveStatus,
    isConnected: effectiveStatus === "connected",
  };
}

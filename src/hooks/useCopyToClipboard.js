import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Copy text to the system clipboard and expose transient copied-field feedback.
 */
export function useCopyToClipboard(resetDelayMs = 2000) {
  const [copiedField, setCopiedField] = useState("");
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copy = useCallback(
    async (field, value) => {
      if (typeof navigator === "undefined" || !navigator?.clipboard?.writeText) {
        setCopiedField("");
        return false;
      }

      try {
        await navigator.clipboard.writeText(value);
        setCopiedField(field);
        if (timerRef.current) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setCopiedField((current) => (current === field ? "" : current));
          timerRef.current = null;
        }, resetDelayMs);
        return true;
      } catch {
        setCopiedField("");
        return false;
      }
    },
    [resetDelayMs]
  );

  return { copiedField, copy };
}

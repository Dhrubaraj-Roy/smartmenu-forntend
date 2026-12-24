import { useEffect, useRef, useState } from "react";

import "./BackdropCanvas.css";

function getIsDarkTheme() {
  if (typeof document === "undefined") {
    return false;
  }
  return document.documentElement.getAttribute("data-theme") === "dark";
}

function getPrefersReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return Boolean(window.matchMedia("(prefers-reduced-motion: reduce)")?.matches);
}

function isJsdomEnvironment() {
  if (typeof window === "undefined") {
    return true;
  }
  return /jsdom/i.test(window.navigator?.userAgent || "");
}

/**
 * Shared fixed backdrop shell handling reactive reduced-motion detection,
 * DPR-scaled canvas resize/wrap, theme observation, and static fallback rendering.
 */
const BackdropCanvas = ({ className = "", variant = "adaptive", createScene, renderFallback }) => {
  const canvasRef = useRef(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(getPrefersReducedMotion);
  const [canvasActive, setCanvasActive] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mediaQuery) {
      return undefined;
    }

    const handleChange = (event) => {
      setPrefersReducedMotion(Boolean(event.matches));
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }

    return undefined;
  }, []);

  const canAttemptCanvas = !prefersReducedMotion && !isJsdomEnvironment();

  useEffect(() => {
    if (!canAttemptCanvas) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return undefined;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return undefined;
    }

    let width = Math.max(0, window.innerWidth || 0);
    let height = Math.max(0, window.innerHeight || 0);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let isDark = getIsDarkTheme();
    let rafId = null;
    let lastTime = performance.now();

    const scene = createScene({ width, height, isDark });

    const syncCanvasSize = () => {
      const nextWidth = Math.max(0, window.innerWidth || 0);
      const nextHeight = Math.max(0, window.innerHeight || 0);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

      scene.onResize?.({
        prevWidth: width,
        prevHeight: height,
        width: nextWidth,
        height: nextHeight,
      });

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();
    setCanvasActive(true);

    const observer = new MutationObserver(() => {
      isDark = getIsDarkTheme();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    window.addEventListener("resize", syncCanvasSize);

    const renderFrame = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);
        scene.renderFrame({
          ctx,
          width,
          height,
          dt,
          seconds: now * 0.001,
          isDark,
        });
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", syncCanvasSize);
      observer.disconnect();
    };
  }, [canAttemptCanvas, createScene]);

  const showFallback = !canAttemptCanvas || !canvasActive;

  return (
    <div
      className={`sm-seasonal-backdrop sm-seasonal-backdrop--${variant} ${className} no-print`.trim()}
      aria-hidden="true"
    >
      {canAttemptCanvas && <canvas ref={canvasRef} className="sm-seasonal-backdrop__canvas" />}
      {showFallback && renderFallback?.()}
    </div>
  );
};

export default BackdropCanvas;

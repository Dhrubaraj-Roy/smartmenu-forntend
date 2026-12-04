import { useEffect, useRef, useState } from "react";

import "./styles.css";

const FALLBACK_FLAKES = Array.from({ length: 24 }, (_, index) => ({
  id: index,
  style: {
    "--flake-left": `${((index * 31 + 5) % 96) + 2}%`,
    "--flake-top": `${((index * 19 + 7) % 86) + 4}%`,
    "--flake-size": `${[2, 2.5, 3, 2.2, 3.5][index % 5]}px`,
    "--flake-opacity": (0.35 + (index % 4) * 0.15).toFixed(2),
  },
}));

const MAX_PILE_HEIGHT = 12;
const INITIAL_MIN_PILE = 1.5;

function seedSnowPile(width) {
  const cols = Math.max(2, Math.ceil(width));
  const pile = new Float32Array(cols);
  for (let x = 0; x < cols; x += 1) {
    const wave =
      Math.sin(x * 0.045) * 0.8 +
      Math.sin(x * 0.13 + 1.4) * 0.55 +
      Math.sin(x * 0.31 + 0.7) * 0.35;
    pile[x] = Math.max(INITIAL_MIN_PILE, 2.6 + wave);
  }
  return pile;
}

function createFlake(width, height, startAtTop = false) {
  const radius = 0.95 + Math.random() * 1.45;
  return {
    x: Math.random() * width,
    y: startAtTop ? -4 - Math.random() * 24 : Math.random() * Math.max(1, height - 10),
    r: radius,
    vy: 22 + radius * 14 + Math.random() * 12,
    swayAmp: 6 + Math.random() * 10,
    swayFreq: 0.4 + Math.random() * 0.65,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.42 + Math.random() * 0.48,
  };
}

function depositSnow(pile, col, amount) {
  const weights = [0.18, 0.52, 0.9, 0.52, 0.18];
  const len = pile.length;

  for (let offset = -2; offset <= 2; offset += 1) {
    const idx = col + offset;
    if (idx >= 0 && idx < len) {
      pile[idx] = Math.min(MAX_PILE_HEIGHT, pile[idx] + amount * weights[offset + 2]);
    }
  }

  // Gentle angle-of-repose smoothing around impact so mounds stay organic
  const start = Math.max(1, col - 5);
  const end = Math.min(len - 2, col + 5);
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = start; i <= end; i += 1) {
      const avg = (pile[i - 1] + pile[i] * 2 + pile[i + 1]) * 0.25;
      pile[i] = Math.min(MAX_PILE_HEIGHT, avg);
    }
  }
}

function getIsDarkTheme() {
  if (typeof document === "undefined") {
    return true;
  }
  return document.documentElement.getAttribute("data-theme") !== "light";
}

/**
 * Realistic seasonal snowfall layer where flakes physically collect along the bottom edge.
 */
const SnowfallBackdrop = ({ variant = "adaptive" }) => {
  const canvasRef = useRef(null);
  const [canvasActive, setCanvasActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (
      !canvas ||
      typeof window === "undefined" ||
      /jsdom/i.test(window.navigator?.userAgent || "")
    ) {
      return undefined;
    }

    const prefersReducedMotion = Boolean(
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    );
    if (prefersReducedMotion) {
      return undefined;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return undefined;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let pile = seedSnowPile(width);
    let flakes = Array.from(
      { length: Math.min(68, Math.max(26, Math.round(width / 24))) },
      () => createFlake(width, height, false)
    );
    let isDark = getIsDarkTheme();
    let rafId = null;
    let lastTime = performance.now();

    const syncCanvasSize = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

      if (nextWidth !== width && pile.length > 0) {
        const nextPile = new Float32Array(Math.max(2, Math.ceil(nextWidth)));
        for (let x = 0; x < nextPile.length; x += 1) {
          const mapped = Math.min(pile.length - 1, Math.floor((x / nextPile.length) * pile.length));
          nextPile[x] = pile[mapped];
        }
        pile = nextPile;
      }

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
      const seconds = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      const useLightSurfaceStyle = !isDark;

      // Update and render falling snowflakes
      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        flake.y += flake.vy * dt;
        const drawX =
          flake.x + Math.sin(seconds * flake.swayFreq + flake.phase) * flake.swayAmp * dt * 10;
        flake.x = ((drawX % width) + width) % width;

        const col = Math.min(pile.length - 1, Math.max(0, Math.round(flake.x)));
        const surfaceY = height - pile[col];

        if (flake.y + flake.r >= surfaceY) {
          depositSnow(pile, col, flake.r * 0.36);
          flakes[i] = createFlake(width, height, true);
          continue;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        if (useLightSurfaceStyle) {
          // Clearly visible light sky-blue snow on white/light backgrounds in both views
          ctx.fillStyle = `rgba(56, 189, 248, ${Math.min(0.95, flake.alpha + 0.18)})`;
          ctx.shadowColor = "rgba(14, 165, 233, 0.32)";
          ctx.shadowBlur = 3;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.lineWidth = 0.55;
          ctx.strokeStyle = "rgba(2, 132, 199, 0.35)";
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
          ctx.fill();
        }
      }

      // Draw accumulated granular snow bank along the bottom viewport edge
      ctx.beginPath();
      ctx.moveTo(0, height);
      const step = 2;
      for (let x = 0; x < width; x += step) {
        const idx = Math.min(pile.length - 1, x);
        ctx.lineTo(x, height - pile[idx]);
      }
      ctx.lineTo(width, height - pile[pile.length - 1]);
      ctx.lineTo(width, height);
      ctx.closePath();

      const bankGradient = ctx.createLinearGradient(0, height - MAX_PILE_HEIGHT, 0, height);
      if (useLightSurfaceStyle) {
        bankGradient.addColorStop(0, "rgba(186, 230, 253, 0.96)");
        bankGradient.addColorStop(1, "rgba(125, 211, 252, 0.96)");
      } else {
        bankGradient.addColorStop(0, "rgba(232, 238, 246, 0.92)");
        bankGradient.addColorStop(1, "rgba(208, 218, 232, 0.95)");
      }
      ctx.fillStyle = bankGradient;
      ctx.fill();

      // Subtle snow crust highlight matching the reference edge
      ctx.beginPath();
      for (let x = 0; x < width; x += step) {
        const idx = Math.min(pile.length - 1, x);
        const y = height - pile[idx];
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.lineTo(width, height - pile[pile.length - 1]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = useLightSurfaceStyle
        ? "rgba(56, 189, 248, 0.85)"
        : "rgba(255, 255, 255, 0.65)";
      ctx.stroke();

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
  }, [variant]);

  return (
    <div
      className={`sm-snowfall sm-snowfall--${variant} no-print`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="sm-snowfall__canvas" />

      {!canvasActive && (
        <>
          {FALLBACK_FLAKES.map((flake) => (
            <span key={flake.id} className="sm-snowfall__flake" style={flake.style} />
          ))}

          <div className="sm-snowfall__bank">
            <svg
              className="sm-snowfall__bank-svg"
              viewBox="0 0 1200 12"
              preserveAspectRatio="none"
            >
              <path
                className="sm-snowfall__mound"
                d="M0 10 L18 8 L32 9 L48 7 L64 8 L82 6 L104 9 L122 7 L142 8 L164 6 L186 9 L208 7 L228 8 L252 6 L276 9 L298 7 L320 8 L344 5 L368 9 L392 7 L414 8 L438 6 L462 8 L484 7 L510 9 L536 6 L558 8 L582 7 L606 9 L630 6 L654 8 L678 7 L702 9 L726 6 L750 8 L774 7 L798 9 L822 6 L848 8 L872 7 L896 9 L920 6 L944 8 L968 7 L992 9 L1018 6 L1042 8 L1066 7 L1090 9 L1116 6 L1140 8 L1164 7 L1184 9 L1200 8 L1200 12 L0 12 Z"
              />
            </svg>
          </div>
        </>
      )}
    </div>
  );
};

export default SnowfallBackdrop;

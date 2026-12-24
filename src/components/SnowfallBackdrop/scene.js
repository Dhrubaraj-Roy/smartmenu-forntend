import { advanceSwayX, rebalanceParticles } from "@/components/SeasonalBackdrop/canvasUtils";

const MAX_PILE_HEIGHT = 12;
const INITIAL_MIN_PILE = 1.5;

function getTargetFlakeCount(width) {
  return Math.min(68, Math.max(26, Math.round(Math.max(1, width) / 24)));
}

function seedSnowPile(width) {
  const cols = Math.max(2, Math.ceil(width));
  const pile = new Float32Array(cols);
  for (let x = 0; x < cols; x += 1) {
    const wave =
      Math.sin(x * 0.045) * 0.8 + Math.sin(x * 0.13 + 1.4) * 0.55 + Math.sin(x * 0.31 + 0.7) * 0.35;
    pile[x] = Math.max(INITIAL_MIN_PILE, 2.6 + wave);
  }
  return pile;
}

function createFlake(width, height, startAtTop = false) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const radius = 0.95 + Math.random() * 1.45;
  return {
    x: Math.random() * safeWidth,
    y: startAtTop ? -4 - Math.random() * 24 : Math.random() * Math.max(1, safeHeight - 10),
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

  const start = Math.max(1, col - 5);
  const end = Math.min(len - 2, col + 5);
  for (let pass = 0; pass < 2; pass += 1) {
    for (let i = start; i <= end; i += 1) {
      const avg = (pile[i - 1] + pile[i] * 2 + pile[i + 1]) * 0.25;
      pile[i] = Math.min(MAX_PILE_HEIGHT, avg);
    }
  }
}

export function createSnowfallScene({ width: initialWidth, height: initialHeight }) {
  let pile = seedSnowPile(initialWidth);
  const flakes = Array.from({ length: getTargetFlakeCount(initialWidth) }, () =>
    createFlake(initialWidth, initialHeight, false)
  );
  let cachedGradientHeight = -1;
  let cachedLightMode = null;
  let cachedBankGradient = null;

  return {
    onResize({ prevWidth, width, height }) {
      if (width > 0 && width !== prevWidth && pile.length > 0) {
        const nextPile = new Float32Array(Math.max(2, Math.ceil(width)));
        for (let x = 0; x < nextPile.length; x += 1) {
          const mapped = Math.min(pile.length - 1, Math.floor((x / nextPile.length) * pile.length));
          nextPile[x] = pile[mapped];
        }
        pile = nextPile;
      }
      if (width > 0 && height > 0) {
        rebalanceParticles(flakes, getTargetFlakeCount(width), () =>
          createFlake(width, height, false)
        );
      }
      cachedGradientHeight = -1;
    },

    renderFrame({ ctx, width, height, dt, seconds, isDark }) {
      const useLightSurfaceStyle = !isDark;

      for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i];
        flake.y += flake.vy * dt;
        advanceSwayX(flake, width, dt, seconds);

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
          ctx.fillStyle = `rgba(56, 189, 248, ${Math.min(0.95, flake.alpha + 0.18)})`;
          ctx.fill();
          ctx.lineWidth = 0.55;
          ctx.strokeStyle = "rgba(2, 132, 199, 0.35)";
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
          ctx.fill();
        }
      }

      if (
        cachedBankGradient === null ||
        cachedGradientHeight !== height ||
        cachedLightMode !== useLightSurfaceStyle
      ) {
        const gradient = ctx.createLinearGradient(0, height - MAX_PILE_HEIGHT, 0, height);
        if (useLightSurfaceStyle) {
          gradient.addColorStop(0, "rgba(186, 230, 253, 0.96)");
          gradient.addColorStop(1, "rgba(125, 211, 252, 0.96)");
        } else {
          gradient.addColorStop(0, "rgba(232, 238, 246, 0.92)");
          gradient.addColorStop(1, "rgba(208, 218, 232, 0.95)");
        }
        cachedBankGradient = gradient;
        cachedGradientHeight = height;
        cachedLightMode = useLightSurfaceStyle;
      }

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
      ctx.fillStyle = cachedBankGradient;
      ctx.fill();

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
    },
  };
}

import { advanceSwayX, rebalanceParticles } from "@/components/SeasonalBackdrop/canvasUtils";

const EMBER_COLORS_DARK = ["#fef3c7", "#fbbf24", "#f59e0b", "#fb923c", "#fb7185"];
const EMBER_COLORS_LIGHT = ["#d97706", "#ea580c", "#b45309", "#f59e0b", "#e11d48"];

function getTargetEmberCount(width) {
  return Math.min(54, Math.max(22, Math.round(Math.max(1, width) / 28)));
}

function createEmber(width, height, startAtBottom = false) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const radius = 1.1 + Math.random() * 1.7;
  return {
    x: Math.random() * safeWidth,
    y: startAtBottom
      ? safeHeight + 4 + Math.random() * 24
      : Math.random() * Math.max(1, safeHeight - 16),
    r: radius,
    vy: 14 + radius * 10 + Math.random() * 10,
    swayAmp: 5 + Math.random() * 9,
    swayFreq: 0.45 + Math.random() * 0.7,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.42 + Math.random() * 0.46,
    colorIndex: Math.floor(Math.random() * EMBER_COLORS_DARK.length),
    isSpark: Math.random() < 0.28,
  };
}

function parseColorRgb(color) {
  const hexMatch = /^#([0-9a-f]{6})$/i.exec(color.trim());
  if (hexMatch) {
    const num = parseInt(hexMatch[1], 16);
    return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
  }
  const rgbaMatch = /^rgba?\(\s*([\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+)/i.exec(color.trim());
  return rgbaMatch ? rgbaMatch[1] : "245, 158, 11";
}

/**
 * Pre-render a soft radial glow stamp onto a tiny offscreen canvas fading to transparent
 * same-hue RGB (`rgba(r, g, b, 0)`) so light-mode backgrounds never get a dark fringe.
 */
function buildGlowSprite(color, size, maxAlpha = 1) {
  if (typeof document === "undefined") {
    return null;
  }
  const sprite = document.createElement("canvas");
  sprite.width = size;
  sprite.height = size;
  const spriteCtx = sprite.getContext?.("2d");
  if (!spriteCtx) {
    return null;
  }

  const rgb = parseColorRgb(color);
  const center = size / 2;
  const gradient = spriteCtx.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0, `rgba(${rgb}, ${maxAlpha})`);
  gradient.addColorStop(0.35, `rgba(${rgb}, ${(maxAlpha * 0.65).toFixed(2)})`);
  gradient.addColorStop(1, `rgba(${rgb}, 0)`);

  spriteCtx.fillStyle = gradient;
  spriteCtx.fillRect(0, 0, size, size);
  return sprite;
}

function buildSpritePack(useLightSurfaceStyle) {
  const palette = useLightSurfaceStyle ? EMBER_COLORS_LIGHT : EMBER_COLORS_DARK;
  const emberSpriteSize = useLightSurfaceStyle ? 14 : 20;
  const diyaRgb = useLightSurfaceStyle ? "#f59e0b" : "#fde047";
  const diyaMaxAlpha = useLightSurfaceStyle ? 0.34 : 0.42;

  return {
    palette,
    emberSpriteSize,
    emberSprites: palette.map((color) => buildGlowSprite(color, emberSpriteSize)),
    diyaHaloSprite: buildGlowSprite(diyaRgb, 36, diyaMaxAlpha),
  };
}

export function createDiwaliScene({ width: initialWidth, height: initialHeight }) {
  const embers = Array.from({ length: getTargetEmberCount(initialWidth) }, () =>
    createEmber(initialWidth, initialHeight, false)
  );
  let cachedMode = null;
  let cachedSprites = null;
  let cachedStripHeight = -1;
  let cachedStripMode = null;
  let cachedStripGradient = null;

  return {
    onResize({ width, height }) {
      cachedStripHeight = -1;
      if (width > 0 && height > 0) {
        rebalanceParticles(embers, getTargetEmberCount(width), () =>
          createEmber(width, height, false)
        );
      }
    },

    renderFrame({ ctx, width, height, dt, seconds, isDark }) {
      const useLightSurfaceStyle = !isDark;

      if (cachedSprites === null || cachedMode !== useLightSurfaceStyle) {
        cachedSprites = buildSpritePack(useLightSurfaceStyle);
        cachedMode = useLightSurfaceStyle;
      }

      if (
        cachedStripGradient === null ||
        cachedStripHeight !== height ||
        cachedStripMode !== useLightSurfaceStyle
      ) {
        const stripGradient = ctx.createLinearGradient(0, height - 18, 0, height);
        if (useLightSurfaceStyle) {
          stripGradient.addColorStop(0, "rgba(217, 119, 6, 0)");
          stripGradient.addColorStop(1, "rgba(217, 119, 6, 0.22)");
        } else {
          stripGradient.addColorStop(0, "rgba(245, 158, 11, 0)");
          stripGradient.addColorStop(1, "rgba(245, 158, 11, 0.18)");
        }
        cachedStripGradient = stripGradient;
        cachedStripHeight = height;
        cachedStripMode = useLightSurfaceStyle;
      }

      const { palette, emberSprites, emberSpriteSize, diyaHaloSprite } = cachedSprites;
      const halfSprite = emberSpriteSize / 2;

      for (let i = 0; i < embers.length; i += 1) {
        const ember = embers[i];
        ember.y -= ember.vy * dt;
        advanceSwayX(ember, width, dt, seconds);

        if (ember.y + ember.r < -12) {
          embers[i] = createEmber(width, height, true);
          continue;
        }

        const twinkle = 0.72 + Math.sin(seconds * 2.6 + ember.phase) * 0.28;
        const alpha = Math.min(0.95, ember.alpha * twinkle);
        const color = palette[ember.colorIndex];
        const glowSprite = emberSprites[ember.colorIndex];

        if (glowSprite) {
          ctx.globalAlpha = alpha * 0.55;
          ctx.drawImage(
            glowSprite,
            ember.x - halfSprite,
            ember.y - halfSprite,
            emberSpriteSize,
            emberSpriteSize
          );
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(ember.x, ember.y, ember.r, 0, Math.PI * 2);
        ctx.fill();

        if (ember.isSpark) {
          const arm = ember.r * 2.6;
          ctx.lineWidth = 0.7;
          ctx.strokeStyle = color;
          ctx.beginPath();
          ctx.moveTo(ember.x - arm, ember.y);
          ctx.lineTo(ember.x + arm, ember.y);
          ctx.moveTo(ember.x, ember.y - arm);
          ctx.lineTo(ember.x, ember.y + arm);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;

      ctx.fillStyle = cachedStripGradient;
      ctx.fillRect(0, height - 18, width, 18);

      const spacing = Math.max(88, Math.round(width / 12));
      const diyaY = height - 4;
      const diyaBaseColor = useLightSurfaceStyle
        ? "rgba(180, 83, 9, 0.72)"
        : "rgba(217, 119, 6, 0.78)";
      const flameColor = useLightSurfaceStyle ? "#f59e0b" : "#fde047";

      for (let x = spacing * 0.5, idx = 0; x < width; x += spacing, idx += 1) {
        const flicker = 0.85 + Math.sin(seconds * 3.1 + idx * 1.7) * 0.15;
        const haloSize = 36 * flicker;

        if (diyaHaloSprite) {
          ctx.drawImage(
            diyaHaloSprite,
            x - haloSize * 0.5,
            diyaY - 6 - haloSize * 0.5,
            haloSize,
            haloSize
          );
        }

        ctx.beginPath();
        ctx.ellipse(x, diyaY, 7, 2.5, 0, 0, Math.PI);
        ctx.fillStyle = diyaBaseColor;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(x, diyaY - 10 * flicker);
        ctx.quadraticCurveTo(x + 3.2, diyaY - 4.5, x, diyaY - 1.5);
        ctx.quadraticCurveTo(x - 3.2, diyaY - 4.5, x, diyaY - 10 * flicker);
        ctx.fillStyle = flameColor;
        ctx.fill();
      }
    },
  };
}

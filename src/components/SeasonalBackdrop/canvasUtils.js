export function wrapHorizontal(x, width) {
  if (!Number.isFinite(width) || width <= 0) {
    return 0;
  }
  return ((x % width) + width) % width;
}

/**
 * Advance horizontal sinusoidal particle sway and wrap cleanly inside positive viewport bounds.
 */
export function advanceSwayX(particle, width, dt, seconds) {
  const nextX =
    particle.x +
    Math.sin(seconds * particle.swayFreq + particle.phase) * particle.swayAmp * dt * 10;
  particle.x = wrapHorizontal(nextX, width);
}

/**
 * Adjust particle arrays dynamically when viewport resizes (e.g. mobile portrait to desktop).
 */
export function rebalanceParticles(particles, targetCount, createParticle) {
  if (particles.length > targetCount) {
    particles.length = targetCount;
    return;
  }
  while (particles.length < targetCount) {
    particles.push(createParticle());
  }
}

/**
 * Generate static positioned fallback particle descriptors shared across seasonal backdrops.
 */
export function createScatterSpecks(count, getStyle) {
  return Array.from({ length: count }, (_, id) => ({
    id,
    style: getStyle(id),
  }));
}

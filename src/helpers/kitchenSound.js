const SOUND_PREF_KEY = "sm_kitchen_sound_enabled";

const customSoundModules = import.meta.glob("/src/assets/sounds/*.{mp3,wav,ogg,m4a}", {
  eager: true,
  import: "default",
});
const customSoundUrl = Object.values(customSoundModules)[0] || null;

let sharedAudioContext = null;
let sharedAudioElement = null;
let audioPlaybackUnlocked = false;

function dispatchAudioStatusChange(eventName) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(eventName));
  }
}

export function _resetKitchenAudioForTests() {
  sharedAudioContext = null;
  sharedAudioElement = null;
  audioPlaybackUnlocked = false;
}

function getAudioContextClass() {
  if (typeof window === "undefined") {
    return null;
  }
  return window.AudioContext || window.webkitAudioContext || null;
}

function getOrCreateAudioContext() {
  if (sharedAudioContext && sharedAudioContext.state !== "closed") {
    return sharedAudioContext;
  }
  const AudioCtx = getAudioContextClass();
  if (!AudioCtx) {
    return null;
  }
  try {
    sharedAudioContext = new AudioCtx();
    return sharedAudioContext;
  } catch {
    return null;
  }
}

function getOrCreateAudioElement() {
  if (!customSoundUrl || typeof window === "undefined" || typeof window.Audio !== "function") {
    return null;
  }
  if (!sharedAudioElement) {
    sharedAudioElement = new window.Audio(customSoundUrl);
    sharedAudioElement.preload = "auto";
  }
  return sharedAudioElement;
}

export function hasCustomKitchenSoundFile() {
  return Boolean(customSoundUrl);
}

export function isKitchenSoundEnabled() {
  try {
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    return raw === null ? true : raw === "true";
  } catch {
    return true;
  }
}

export function setKitchenSoundEnabled(enabled) {
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, String(Boolean(enabled)));
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("sm:kitchen-sound-change", { detail: Boolean(enabled) }));
  }
}

export function getKitchenAudioStatus() {
  if (!getAudioContextClass() && !customSoundUrl) {
    return "unsupported";
  }
  if (audioPlaybackUnlocked || sharedAudioContext?.state === "running") {
    return "unlocked";
  }
  return "locked";
}

export async function unlockKitchenAudio() {
  let unlocked = false;

  const audioEl = getOrCreateAudioElement();
  if (audioEl) {
    try {
      audioEl.muted = true;
      await audioEl.play();
      audioEl.pause();
      audioEl.currentTime = 0;
      audioEl.muted = false;
      unlocked = true;
    } catch {
      audioEl.muted = false;
    }
  }

  const ctx = getOrCreateAudioContext();
  if (ctx) {
    try {
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      // Silent 1-sample buffer ensures iOS/Safari WebKit marks the context unlocked
      if (typeof ctx.createBuffer === "function" && typeof ctx.createBufferSource === "function") {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start(0);
      }
      if (ctx.state === "running") {
        unlocked = true;
      }
    } catch {
      // Keep fallback status
    }
  }

  if (unlocked) {
    audioPlaybackUnlocked = true;
    dispatchAudioStatusChange("sm:kitchen-audio-unlocked");
  }
  return unlocked;
}

function getWarmDestination(ctx, cutoffHz = 2600) {
  if (typeof ctx.createBiquadFilter === "function") {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoffHz, ctx.currentTime);
    filter.connect(ctx.destination);
    return filter;
  }
  return ctx.destination;
}

function scheduleToneNote(
  ctx,
  destination,
  { freq, startAt, duration, peakGain, type = "sine", harmonicRatio = 0, harmonicGainRatio = 0.2 }
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);

  gain.gain.setValueAtTime(0.001, startAt);
  gain.gain.linearRampToValueAtTime(peakGain, startAt + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.03);

  if (harmonicRatio > 0) {
    const overtone = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * harmonicRatio, startAt);
    overtoneGain.gain.setValueAtTime(0.001, startAt);
    overtoneGain.gain.linearRampToValueAtTime(peakGain * harmonicGainRatio, startAt + 0.005);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, startAt + duration * 0.45);
    overtone.connect(overtoneGain);
    overtoneGain.connect(destination);
    overtone.start(startAt);
    overtone.stop(startAt + duration + 0.03);
  }
}

function playIphoneWhatsappFallback(ctx) {
  const now = ctx.currentTime;
  const output = getWarmDestination(ctx, 2500);
  scheduleToneNote(ctx, output, {
    freq: 466.16,
    startAt: now,
    duration: 0.42,
    peakGain: 0.12,
    type: "sine",
    harmonicRatio: 0,
  });
  scheduleToneNote(ctx, output, {
    freq: 932.33,
    startAt: now,
    duration: 0.62,
    peakGain: 0.3,
    type: "sine",
    harmonicRatio: 2,
    harmonicGainRatio: 0.16,
  });
}

export async function playKitchenBell({ force = false } = {}) {
  if (!force && !isKitchenSoundEnabled()) {
    return false;
  }

  const audioEl = getOrCreateAudioElement();
  if (audioEl) {
    try {
      audioEl.muted = false;
      audioEl.currentTime = 0;
      await audioEl.play();
      if (!audioPlaybackUnlocked) {
        audioPlaybackUnlocked = true;
        dispatchAudioStatusChange("sm:kitchen-audio-unlocked");
      }
      return true;
    } catch {
      // Fall back to synthesized chime if audio element playback fails
    }
  }

  const ctx = getOrCreateAudioContext();
  if (!ctx) {
    return false;
  }
  try {
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    if (ctx.state !== "running") {
      return false;
    }
    playIphoneWhatsappFallback(ctx);
    if (!audioPlaybackUnlocked) {
      audioPlaybackUnlocked = true;
      dispatchAudioStatusChange("sm:kitchen-audio-unlocked");
    }
    return true;
  } catch {
    return false;
  }
}

// Lightweight Web Audio API sound effects (works 100% offline, no external MP3s needed)
const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', gainVal = 0.08, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    isEnabled() {
      return enabled;
    },
    click() {
      playTone(520, 0.07, 'triangle', 0.05);
    },
    choice() {
      playTone(587.33, 0.09, 'sine', 0.06, 0);
      playTone(880, 0.14, 'sine', 0.05, 0.06);
    },
    system() {
      playTone(523.25, 0.14, 'sine', 0.07, 0);
      playTone(659.25, 0.14, 'sine', 0.07, 0.09);
      playTone(1046.5, 0.28, 'triangle', 0.06, 0.18);
    },
    tgPing() {
      playTone(740, 0.08, 'sine', 0.06, 0);
      playTone(987.77, 0.14, 'sine', 0.06, 0.07);
    },
    chapter() {
      playTone(392.0, 0.3, 'sine', 0.06, 0);
      playTone(493.88, 0.3, 'sine', 0.06, 0.12);
      playTone(587.33, 0.45, 'triangle', 0.06, 0.24);
    },
    ending() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, 0.35, 'triangle', 0.07, i * 0.11));
    },
    slip() {
      playTone(280, 0.18, 'sawtooth', 0.04, 0);
      playTone(170, 0.24, 'sawtooth', 0.04, 0.12);
    },
    ring() {
      playTone(660, 0.12, 'sine', 0.07, 0);
      playTone(880, 0.12, 'sine', 0.07, 0.14);
      playTone(660, 0.12, 'sine', 0.07, 0.28);
      playTone(880, 0.18, 'sine', 0.07, 0.42);
    }
  };
})();

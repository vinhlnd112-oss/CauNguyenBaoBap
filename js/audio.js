/**
 * Web Audio API synthesizer for realistic bronze temple bell & gentle wind chimes.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Audio = (function () {
  let soundEnabled = true;
  let audioCtx = null;

  function ensureContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  /**
   * Plays a soft wind chime note (used when opening/sending wishes).
   */
  function playChime(baseFreq = 523.25) {
    if (!soundEnabled) return;
    try {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const partials = [
        { ratio: 1, amp: 0.10, decay: 2.2 },
        { ratio: 2.0, amp: 0.04, decay: 1.4 },
        { ratio: 3.01, amp: 0.015, decay: 0.9 }
      ];

      partials.forEach(({ ratio, amp, decay }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * ratio, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(amp, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + decay + 0.05);
      });
    } catch {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  }

  /**
   * Plays a resonant bronze temple bell with realistic inharmonic partials.
   */
  function playBronzeBell(fundamental = 392) {
    if (!soundEnabled) return;
    try {
      const ctx = ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Characteristic bronze bell partial ratios
      const partials = [
        { ratio: 1.0, amp: 0.15, decay: 4.2 },
        { ratio: 1.5, amp: 0.08, decay: 3.4 },
        { ratio: 2.0, amp: 0.06, decay: 2.8 },
        { ratio: 2.756, amp: 0.035, decay: 1.8 },
        { ratio: 4.07, amp: 0.018, decay: 1.1 }
      ];

      partials.forEach(({ ratio, amp, decay }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(fundamental * ratio, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(amp, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + decay + 0.08);
      });
    } catch {
      // Ignore audio errors
    }
  }

  function toggle() {
    soundEnabled = !soundEnabled;
    const iconEl = document.getElementById('sound-icon');
    const labelEl = document.getElementById('sound-label');
    if (iconEl) {
      iconEl.className = soundEnabled ? 'ph ph-bell-ringing text-sm' : 'ph ph-bell-slash text-sm';
    }
    if (labelEl) labelEl.textContent = soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt';
    if (soundEnabled) playChime(587.33);
    return soundEnabled;
  }

  function isEnabled() {
    return soundEnabled;
  }

  return { playChime, playBronzeBell, toggle, isEnabled };
})();

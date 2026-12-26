/**
 * Web Audio API Superhero / Anime Boss Synth Engine & Background Music Loop.
 * Zero external audio files — instant heroic fanfares, lightning thunder, power-ups & BGM.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Audio = (function () {
  let soundEnabled = true;
  let bgmEnabled = false;
  let audioCtx = null;
  let bgmTimer = null;
  let bgmStep = 0;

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

  function playNote(freq, startOffset, duration, type = 'sawtooth', vol = 0.09) {
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  function playThunderNoise(startOffset = 0, duration = 0.45, vol = 0.14) {
    const ctx = ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, ctx.currentTime + startOffset);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, ctx.currentTime + startOffset);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(ctx.currentTime + startOffset);
  }

  /**
   * Energetic anime/superhero power-up beep (replaces plain chime).
   */
  function playChime(baseFreq = 523.25) {
    if (!soundEnabled) return;
    try {
      playNote(baseFreq, 0, 0.14, 'square', 0.06);
      playNote(baseFreq * 1.25, 0.07, 0.22, 'triangle', 0.08);
    } catch {}
  }

  /**
   * Tokusatsu / Superhero transformation fanfare (for subject blessings & exam pass).
   */
  function playHeroFanfare() {
    if (!soundEnabled) return;
    try {
      // Heroic brassy melody: C5 -> G4 -> C5 -> E5 -> G5!
      playNote(261.63, 0.0, 0.45, 'sawtooth', 0.08);
      playNote(523.25, 0.0, 0.16, 'sawtooth', 0.09);
      playNote(392.0, 0.14, 0.14, 'sawtooth', 0.08);
      playNote(523.25, 0.26, 0.16, 'sawtooth', 0.09);
      playNote(659.25, 0.40, 0.18, 'sawtooth', 0.10);
      playNote(783.99, 0.56, 0.55, 'sawtooth', 0.12);
      playNote(392.0, 0.56, 0.55, 'triangle', 0.09);
    } catch {}
  }

  /**
   * Full dramatic anime-boss / movie grand ritual soundtrack (4.2s).
   */
  function playRitualEpicTheme() {
    if (!soundEnabled) return;
    try {
      // Scene 1: Lightning crack + ominous boss bass
      playThunderNoise(0, 0.5, 0.18);
      playNote(110.0, 0.0, 1.2, 'sawtooth', 0.12);
      playNote(164.81, 0.2, 1.0, 'sawtooth', 0.07);

      // Scene 2: Rising heroic tension arpeggio
      const arp = [261.63, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
      arp.forEach((f, idx) => {
        playNote(f, 0.9 + idx * 0.18, 0.24, 'square', 0.065);
      });

      // Scene 3: Lightning slam + Superhero Victory Finale Chord (2.65s)
      playThunderNoise(2.6, 0.45, 0.2);
      playNote(261.63, 2.65, 1.3, 'sawtooth', 0.11);
      playNote(523.25, 2.65, 1.3, 'sawtooth', 0.10);
      playNote(659.25, 2.65, 1.3, 'sawtooth', 0.09);
      playNote(783.99, 2.65, 1.3, 'sawtooth', 0.10);
      playNote(1046.5, 2.8, 1.1, 'triangle', 0.11);
    } catch {}
  }

  /**
   * Resonant bronze bell + hero shimmer (for Gõ chuông).
   */
  function playBronzeBell(fundamental = 392) {
    if (!soundEnabled) return;
    try {
      playNote(fundamental, 0, 1.6, 'triangle', 0.13);
      playNote(fundamental * 1.5, 0.02, 1.2, 'sine', 0.08);
      playNote(fundamental * 2.0, 0.04, 0.9, 'sine', 0.05);
    } catch {}
  }

  // Upbeat heroic 8-bit chiptune BGM loop (Power Rangers / Anime exam hype!)
  const BGM_MELODY = [
    523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 659.25,
    523.25, 0, 392.0, 440.0, 523.25, 587.33, 659.25, 0
  ];
  const BGM_BASS = [
    130.81, 130.81, 196.0, 196.0, 174.61, 174.61, 196.0, 196.0,
    130.81, 130.81, 164.81, 164.81, 174.61, 196.0, 261.63, 196.0
  ];

  function startBgmLoop() {
    stopBgmLoop();
    bgmTimer = setInterval(() => {
      if (!bgmEnabled || !soundEnabled) return;
      const idx = bgmStep % BGM_MELODY.length;
      const lead = BGM_MELODY[idx];
      const bass = BGM_BASS[idx];
      if (lead > 0) playNote(lead, 0, 0.17, 'square', 0.032);
      if (bass > 0) playNote(bass, 0, 0.18, 'triangle', 0.045);
      bgmStep += 1;
    }, 190);
  }

  function stopBgmLoop() {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }

  function toggleBgm() {
    bgmEnabled = !bgmEnabled;
    const label = document.getElementById('bgm-label');
    if (label) label.textContent = bgmEnabled ? 'Nhạc Siêu Nhân: BẬT' : 'Nhạc Siêu Nhân: Tắt';
    if (bgmEnabled) {
      soundEnabled = true;
      startBgmLoop();
    } else {
      stopBgmLoop();
    }
    return bgmEnabled;
  }

  function toggle() {
    soundEnabled = !soundEnabled;
    const iconEl = document.getElementById('sound-icon');
    const labelEl = document.getElementById('sound-label');
    if (iconEl) {
      iconEl.className = soundEnabled ? 'ph ph-bell-ringing text-sm' : 'ph ph-bell-slash text-sm';
    }
    if (labelEl) labelEl.textContent = soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt';
    if (!soundEnabled) {
      bgmEnabled = false;
      stopBgmLoop();
      const bgmLabel = document.getElementById('bgm-label');
      if (bgmLabel) bgmLabel.textContent = 'Nhạc Siêu Nhân: Tắt';
    } else {
      playChime(587.33);
    }
    return soundEnabled;
  }

  function isEnabled() {
    return soundEnabled;
  }

  return {
    playChime,
    playBronzeBell,
    playHeroFanfare,
    playRitualEpicTheme,
    toggle,
    toggleBgm,
    isEnabled
  };
})();

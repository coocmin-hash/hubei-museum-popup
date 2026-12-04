// Procedural paper foley + ancient bronze chime synthesizer (Web Audio API)

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.chimeIndex = 0;
    // Traditional Chinese pentatonic scale (Gong, Shang, Jue, Zhi, Yu) in Hz
    this.pentatonic = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.ctx) {
      (this.enabled ? this.ctx.resume() : this.ctx.suspend()).catch(() => {});
    }
    return this.enabled;
  }

  // Soft fibrous cardstock page-turn whoosh
  playPageFlip(duration = 0.55) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28;
      data[i] = last;
    }

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + duration * 0.42);
    filter.frequency.exponentialRampToValueAtTime(480, now + duration);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + duration * 0.22);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration);
  }

  // Soft cardstock pop/settle tap
  playCardTap() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.08);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  // Authentic bronze bell chime with inharmonic partials
  playBronzeChime(noteIndex = null) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const idx = noteIndex !== null ? noteIndex % this.pentatonic.length : this.chimeIndex++ % this.pentatonic.length;
    const baseFreq = this.pentatonic[idx];
    const now = ctx.currentTime;

    const partials = [
      { ratio: 1.0, amp: 0.22, decay: 2.6 },
      { ratio: 2.02, amp: 0.10, decay: 1.8 },
      { ratio: 2.76, amp: 0.06, decay: 1.2 },
      { ratio: 4.18, amp: 0.035, decay: 0.7 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq * p.ratio, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.amp, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  }

  // Play a 4-note ancient Chu pentatonic phrase
  playChimePhrase() {
    const notes = [0, 2, 3, 5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playBronzeChime(n), i * 240);
    });
  }
}

export const sound = new SoundEngine();

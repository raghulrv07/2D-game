/**
 * Phase 14: Sound and Music — Procedural Web Audio Engine
 * Background sci-fi music, player movement, collection, UI button,
 * collision, and completion sounds with mute & volume controls.
 */

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.volume = 0.7;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return true;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
    }
    return this.muted;
  }

  _tone(freq, endFreq, duration, type = "sine", gainVal = 0.14) {
    if (!this._ensureCtx()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  playClick() {
    this._tone(680, 420, 0.06, "sine", 0.1);
  }

  playJump() {
    this._tone(220, 520, 0.14, "triangle", 0.12);
  }

  playPickup() {
    this._tone(520, 880, 0.11, "sine", 0.13);
  }

  playSeparate() {
    this._tone(320, 660, 0.16, "triangle", 0.14);
  }

  playHit() {
    this._tone(160, 55, 0.22, "sawtooth", 0.16);
  }

  playComplete() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => {
      setTimeout(() => this._tone(n, n * 1.02, 0.22, "triangle", 0.15), i * 95);
    });
  }

  startMusic() {
    if (this.musicTimer) return;
    const scale = [110, 130.81, 146.83, 164.81, 196, 220];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const note = scale[this.musicStep % scale.length];
      this._tone(note, note * 0.99, 0.45, "sine", 0.045);
      this.musicStep += 1;
    }, 520);
  }
}

export const audio = new AudioEngine();

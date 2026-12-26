/**
 * Phase 7: Ore Collection System
 * Different collectible ore types, mixed cargo collection, centrifugal
 * separation into outer collector rings, particle animations, and Web Audio SFX.
 */

export const ORE_TYPES = {
  cryo: { name: "CRYO", color: "#38bdf8", glow: "rgba(56, 189, 248, 0.45)" },
  solar: { name: "SOLAR", color: "#f59e0b", glow: "rgba(245, 158, 11, 0.45)" },
  void: { name: "VOID", color: "#a855f7", glow: "rgba(168, 85, 247, 0.45)" },
};

const TYPE_KEYS = Object.keys(ORE_TYPES);

class SoundFX {
  constructor() {
    this.ctx = null;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playPickup() {
    this._ensureCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  playSeparate() {
    this._ensureCtx();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(320, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(640, this.ctx.currentTime + 0.16);
    gain.gain.setValueAtTime(0.14, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.18);
  }
}

export class OreManager {
  constructor() {
    this.sfx = new SoundFX();
    this.ores = [];
    this.particles = [];
    this.cargo = { cryo: 0, solar: 0, void: 0 };
    this.collected = { cryo: 0, solar: 0, void: 0 };
    this.spawnTimer = 0;
    this.reset();
  }

  reset() {
    this.ores = [];
    this.particles = [];
    this.cargo = { cryo: 0, solar: 0, void: 0 };
    this.collected = { cryo: 0, solar: 0, void: 0 };
    this.spawnTimer = 0;
    for (let i = 0; i < 6; i++) {
      this.spawnOre();
    }
  }

  spawnOre() {
    const type = TYPE_KEYS[Math.floor(Math.random() * TYPE_KEYS.length)];
    this.ores.push({
      x: 150 + Math.random() * 980,
      y: 160 + Math.random() * 440,
      r: 10,
      type,
      phase: Math.random() * Math.PI * 2,
    });
  }

  _burst(x, y, color) {
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * 2 * i) / 10 + Math.random() * 0.3;
      const spd = 60 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45,
        maxLife: 0.45,
        color,
      });
    }
  }

  update(dt, player, rings) {
    this.spawnTimer += dt;
    if (this.spawnTimer >= 2.2 && this.ores.length < 9) {
      this.spawnTimer = 0;
      this.spawnOre();
    }

    // Collect mixed ores on player contact
    for (let i = this.ores.length - 1; i >= 0; i--) {
      const ore = this.ores[i];
      const dist = Math.hypot(player.x - ore.x, player.y - ore.y);
      if (dist < player.radius + ore.r + 4) {
        this.cargo[ore.type] += 1;
        this._burst(ore.x, ore.y, ORE_TYPES[ore.type].color);
        this.sfx.playPickup();
        this.ores.splice(i, 1);
      }
    }

    // Separate mixed cargo into outer collector rings when spinning nearby
    if (player.spinCharge > 0.2) {
      for (let idx = 0; idx < rings.length; idx++) {
        const ring = rings[idx];
        const targetType = TYPE_KEYS[idx % TYPE_KEYS.length];
        const dist = Math.hypot(player.x - ring.x, player.y - ring.y);
        if (dist < 115 && this.cargo[targetType] > 0) {
          this.cargo[targetType] -= 1;
          this.collected[targetType] += 1;
          this._burst(ring.x, ring.y, ORE_TYPES[targetType].color);
          this.sfx.playSeparate();
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  render(ctx, elapsed) {
    for (const ore of this.ores) {
      const meta = ORE_TYPES[ore.type];
      const bobY = ore.y + Math.sin(elapsed * 3 + ore.phase) * 5;

      ctx.save();
      ctx.translate(ore.x, bobY);
      ctx.rotate(elapsed * 1.6 + ore.phase);

      ctx.fillStyle = meta.glow;
      ctx.beginPath();
      ctx.arc(0, 0, ore.r + 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = meta.color;
      ctx.beginPath();
      ctx.moveTo(0, -ore.r);
      ctx.lineTo(ore.r * 0.85, 0);
      ctx.lineTo(0, ore.r);
      ctx.lineTo(-ore.r * 0.85, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

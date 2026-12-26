/**
 * Phase 9: Solar Penumbra System
 * Moving solar shadow effects, creeping penumbra zones,
 * player integrity interaction, and clear visual warnings.
 */

export class SolarPenumbraSystem {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.zones = [];
    this.inPenumbra = false;
    this.nearPenumbra = false;
    this.integrity = 100;
    this.reset();
  }

  reset() {
    this.inPenumbra = false;
    this.nearPenumbra = false;
    this.integrity = 100;
    this.zones = [
      { x: 180, width: 150, speed: 55, dir: 1 },
      { x: 960, width: 140, speed: 42, dir: -1 },
    ];
  }

  update(dt, player) {
    this.inPenumbra = false;
    this.nearPenumbra = false;

    for (const z of this.zones) {
      z.x += z.speed * z.dir * dt;
      if (z.x < 90) {
        z.x = 90;
        z.dir = 1;
      } else if (z.x + z.width > this.width - 90) {
        z.x = this.width - 90 - z.width;
        z.dir = -1;
      }

      if (player.x + player.radius > z.x && player.x - player.radius < z.x + z.width) {
        this.inPenumbra = true;
      } else if (player.x + player.radius + 45 > z.x && player.x - player.radius - 45 < z.x + z.width) {
        this.nearPenumbra = true;
      }
    }

    if (this.inPenumbra) {
      this.integrity = Math.max(0, this.integrity - 28 * dt);
      player.spinCharge = Math.max(0, player.spinCharge - 0.3 * dt);
    } else {
      this.integrity = Math.min(100, this.integrity + 14 * dt);
    }
  }

  render(ctx, elapsed) {
    for (const z of this.zones) {
      const grad = ctx.createLinearGradient(z.x, 0, z.x + z.width, 0);
      grad.addColorStop(0, "rgba(15, 23, 42, 0)");
      grad.addColorStop(0.18, "rgba(88, 28, 135, 0.32)");
      grad.addColorStop(0.5, "rgba(4, 6, 13, 0.62)");
      grad.addColorStop(0.82, "rgba(88, 28, 135, 0.32)");
      grad.addColorStop(1, "rgba(15, 23, 42, 0)");

      ctx.fillStyle = grad;
      ctx.fillRect(z.x, 0, z.width, this.height);

      // Glowing penumbra edge lines
      const pulse = 0.35 + 0.25 * Math.sin(elapsed * 4);
      ctx.strokeStyle = `rgba(245, 158, 11, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(z.x + 12, 0);
      ctx.lineTo(z.x + 12, this.height);
      ctx.moveTo(z.x + z.width - 12, 0);
      ctx.lineTo(z.x + z.width - 12, this.height);
      ctx.stroke();
    }

    // Clear warning overlay when inside or near penumbra
    if (this.inPenumbra || this.nearPenumbra) {
      const alpha = this.inPenumbra
        ? 0.22 + 0.14 * Math.sin(elapsed * 10)
        : 0.1 + 0.06 * Math.sin(elapsed * 6);
      ctx.save();
      ctx.strokeStyle = this.inPenumbra
        ? `rgba(239, 68, 68, ${alpha.toFixed(2)})`
        : `rgba(245, 158, 11, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(7, 7, this.width - 14, this.height - 14);

      if (this.inPenumbra) {
        ctx.fillStyle = "rgba(239, 68, 68, 0.92)";
        ctx.font = "700 15px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("! SOLAR PENUMBRA — EXIT SHADOW ZONE !", this.width / 2, 58);
      }
      ctx.restore();
    }
  }
}

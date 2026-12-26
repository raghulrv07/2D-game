/**
 * Phase 4: Player Creation — Orbital Hover-Pod
 * Controllable 2D sci-fi vehicle with custom canvas graphics, smooth movement,
 * left/right/jump/rotation controls, platform landing, and playable-area bounds.
 */

import { PALETTE } from "./environment.js";

export class PlayerVehicle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 22;

    this.angle = 0;
    this.angularVel = 0;
    this.spinCharge = 0;
    this.onGround = false;

    this.moveSpeed = 420;
    this.accel = 2400;
    this.airAccel = 1800;
    this.friction = 0.86;
    this.airFriction = 0.94;
    this.gravity = 1350;
    this.maxFallSpeed = 900;
    this.jumpForce = -620;
    this.rotSpeed = 3.6;

    this.thrustPower = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.angularVel = 0;
    this.spinCharge = 0;
    this.onGround = false;
    this.thrustPower = 0;
  }

  update(dt, keys, platforms, bounds) {
    // Horizontal movement with ground/air acceleration & friction
    let moveDir = 0;
    if (keys["ArrowLeft"] || keys["KeyA"]) moveDir -= 1;
    if (keys["ArrowRight"] || keys["KeyD"]) moveDir += 1;

    const currentAccel = this.onGround ? this.accel : this.airAccel;
    const currentFriction = this.onGround ? this.friction : this.airFriction;

    if (moveDir !== 0) {
      this.vx += moveDir * currentAccel * dt;
      this.vx = Math.max(-this.moveSpeed, Math.min(this.moveSpeed, this.vx));
    } else {
      this.vx *= Math.pow(currentFriction, dt * 60);
      if (Math.abs(this.vx) < 2) this.vx = 0;
    }

    // Jump
    if ((keys["ArrowUp"] || keys["KeyW"] || keys["Space"]) && this.onGround) {
      this.vy = this.jumpForce;
      this.onGround = false;
      this.thrustPower = 1;
    }

    // Centrifuge spin & rotation (Q / E) + subtle banking
    let rotDir = 0;
    if (keys["KeyQ"]) rotDir -= 1;
    if (keys["KeyE"]) rotDir += 1;

    if (rotDir !== 0) {
      this.angularVel += rotDir * 14 * dt;
      this.angularVel = Math.max(-10, Math.min(10, this.angularVel));
      this.angle += this.angularVel * dt;
      this.spinCharge = Math.min(1, this.spinCharge + dt * 0.9);
    } else {
      this.angularVel *= Math.pow(0.88, dt * 60);
      this.angle += this.angularVel * dt;
      this.spinCharge = Math.max(0, this.spinCharge - dt * 0.45);
      if (Math.abs(this.angularVel) < 0.2) {
        const targetBank = (this.vx / this.moveSpeed) * 0.22;
        this.angle += (targetBank - this.angle) * Math.min(1, dt * 10);
      }
    }

    // Gravity with terminal velocity clamp
    this.vy = Math.min(this.maxFallSpeed, this.vy + this.gravity * dt);

    // Integrate position
    const prevY = this.y;
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Platform collision (landing from above)
    this.onGround = false;
    if (this.vy >= 0) {
      for (const p of platforms) {
        if (p.broken) continue;
        const withinX = this.x + this.radius * 0.6 > p.x && this.x - this.radius * 0.6 < p.x + p.w;
        const crossedTop = prevY + this.radius <= p.y + 6 && this.y + this.radius >= p.y;
        if (withinX && crossedTop) {
          this.y = p.y - this.radius;
          this.vy = 0;
          this.onGround = true;
          if (p.unstable && !p.triggered) {
            p.triggered = true;
          }
          break;
        }
      }
    }

    // Playable area bounds
    if (this.x - this.radius < bounds.left) {
      this.x = bounds.left + this.radius;
      this.vx = 0;
    } else if (this.x + this.radius > bounds.right) {
      this.x = bounds.right - this.radius;
      this.vx = 0;
    }

    if (this.y - this.radius < bounds.top) {
      this.y = bounds.top + this.radius;
      this.vy = 0;
    } else if (this.y + this.radius >= bounds.bottom) {
      this.y = bounds.bottom - this.radius;
      this.vy = 0;
      this.onGround = true;
    }

    // Thruster glow decay
    const isThrusting = moveDir !== 0 || !this.onGround;
    const targetThrust = isThrusting ? 1 : 0.2;
    this.thrustPower += (targetThrust - this.thrustPower) * Math.min(1, dt * 12);
  }

  render(ctx, elapsed) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Centrifuge spin charge ring
    if (this.spinCharge > 0.05) {
      ctx.save();
      ctx.strokeStyle = this.spinCharge > 0.7 ? PALETTE.amber : PALETTE.cyan;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, this.radius + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * this.spinCharge);
      ctx.stroke();
      ctx.restore();
    }

    // Thruster exhaust flame
    const flicker = 0.8 + 0.4 * Math.sin(elapsed * 40);
    const flameLen = (10 + 14 * this.thrustPower) * flicker;
    const flameGrad = ctx.createLinearGradient(0, 14, 0, 14 + flameLen);
    flameGrad.addColorStop(0, PALETTE.cyan);
    flameGrad.addColorStop(0.6, "rgba(56, 189, 248, 0.45)");
    flameGrad.addColorStop(1, "transparent");

    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.moveTo(-9, 14);
    ctx.lineTo(0, 14 + flameLen);
    ctx.lineTo(9, 14);
    ctx.closePath();
    ctx.fill();

    // Side stabilizer wings
    ctx.fillStyle = PALETTE.metalLight;
    ctx.beginPath();
    ctx.moveTo(-24, 6);
    ctx.lineTo(-12, -6);
    ctx.lineTo(-12, 12);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(24, 6);
    ctx.lineTo(12, -6);
    ctx.lineTo(12, 12);
    ctx.closePath();
    ctx.fill();

    // Main chassis
    ctx.fillStyle = PALETTE.metalMid;
    ctx.strokeStyle = PALETTE.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(15, 0);
    ctx.lineTo(11, 15);
    ctx.lineTo(-11, 15);
    ctx.lineTo(-15, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing cockpit canopy
    const canopyGrad = ctx.createRadialGradient(0, -6, 2, 0, -4, 10);
    canopyGrad.addColorStop(0, "#e0f2fe");
    canopyGrad.addColorStop(0.5, PALETTE.cyan);
    canopyGrad.addColorStop(1, "#0284c7");
    ctx.fillStyle = canopyGrad;
    ctx.beginPath();
    ctx.ellipse(0, -4, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

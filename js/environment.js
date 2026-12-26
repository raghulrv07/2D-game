/**
 * Phase 3: Game Environment — Futuristic Observatory
 * Renders space background, twinkling stars, planets, glowing observatory
 * structures, floating platforms, and collector rings.
 */

export const PALETTE = {
  spaceDeep: "#04060d",
  spaceMid: "#0b1326",
  nebulaCyan: "rgba(56, 189, 248, 0.10)",
  nebulaViolet: "rgba(99, 102, 241, 0.10)",
  cyan: "#38bdf8",
  cyanGlow: "rgba(56, 189, 248, 0.45)",
  amber: "#f59e0b",
  amberGlow: "rgba(245, 158, 11, 0.45)",
  metalDark: "#0f172a",
  metalMid: "#1e293b",
  metalLight: "#334155",
  textLight: "#f1f5f9",
};

export class ObservatoryEnvironment {
  constructor(width, height) {
    this.width = width;
    this.height = height;

    this.stars = Array.from({ length: 120 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.6 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      speed: 0.8 + Math.random() * 1.8,
    }));

    this.platforms = [
      { x: 140, y: 520, baseX: 140, w: 230, h: 18, accent: PALETTE.cyan, unstable: false, triggered: false, timer: 2.0, broken: false, respawnTimer: 0, moveAmp: 0, moveSpeed: 0 },
      { x: 515, y: 590, baseX: 515, w: 250, h: 20, accent: PALETTE.amber, unstable: false, triggered: false, timer: 2.0, broken: false, respawnTimer: 0, moveAmp: 0, moveSpeed: 0 },
      { x: 910, y: 520, baseX: 910, w: 230, h: 18, accent: PALETTE.cyan, unstable: false, triggered: false, timer: 2.0, broken: false, respawnTimer: 0, moveAmp: 0, moveSpeed: 0 },
      { x: 290, y: 365, baseX: 290, w: 170, h: 14, accent: "#f97316", unstable: true, triggered: false, timer: 2.0, broken: false, respawnTimer: 0, moveAmp: 55, moveSpeed: 1.2 },
      { x: 820, y: 365, baseX: 820, w: 170, h: 14, accent: "#f97316", unstable: true, triggered: false, timer: 2.0, broken: false, respawnTimer: 0, moveAmp: 55, moveSpeed: -1.2 },
      { x: 555, y: 270, baseX: 555, w: 170, h: 14, accent: "#f97316", unstable: true, triggered: false, timer: 2.0, broken: false, respawnTimer: 0, moveAmp: 75, moveSpeed: 1.5 },
    ];

    this.collectorRings = [
      { x: 255, y: 455, r: 26, speed: 1.1, color: PALETTE.cyan, charge: 0, activated: false },
      { x: 640, y: 520, r: 30, speed: -0.9, color: PALETTE.amber, charge: 0, activated: false },
      { x: 1025, y: 455, r: 26, speed: 1.1, color: PALETTE.cyan, charge: 0, activated: false },
      { x: 375, y: 305, r: 22, speed: -1.3, color: PALETTE.cyan, charge: 0, activated: false },
      { x: 905, y: 305, r: 22, speed: 1.3, color: PALETTE.cyan, charge: 0, activated: false },
    ];
  }

  resetStations() {
    for (const ring of this.collectorRings) {
      ring.charge = 0;
      ring.activated = false;
    }
    for (const p of this.platforms) {
      p.triggered = false;
      p.timer = 2.0;
      p.broken = false;
      p.respawnTimer = 0;
    }
  }

  updatePlatforms(dt, elapsed = 0, enableMoving = false) {
    for (const p of this.platforms) {
      if (enableMoving && p.moveAmp > 0) {
        p.x = p.baseX + Math.sin(elapsed * p.moveSpeed) * p.moveAmp;
      } else {
        p.x = p.baseX;
      }
      if (!p.unstable) continue;
      if (p.broken) {
        p.respawnTimer -= dt;
        if (p.respawnTimer <= 0) {
          p.broken = false;
          p.triggered = false;
          p.timer = 2.0;
        }
      } else if (p.triggered) {
        p.timer -= dt;
        if (p.timer <= 0) {
          p.broken = true;
          p.respawnTimer = 3.5;
        }
      }
    }
  }

  drawBackdrop(ctx, elapsed) {
    const cx = this.width / 2;
    const cy = this.height / 2;

    const grad = ctx.createRadialGradient(cx, cy * 0.85, 60, cx, cy, 820);
    grad.addColorStop(0, "#111d3a");
    grad.addColorStop(0.55, PALETTE.spaceMid);
    grad.addColorStop(1, PALETTE.spaceDeep);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle nebula clouds
    const neb1 = ctx.createRadialGradient(260, 180, 20, 260, 180, 300);
    neb1.addColorStop(0, PALETTE.nebulaViolet);
    neb1.addColorStop(1, "transparent");
    ctx.fillStyle = neb1;
    ctx.fillRect(0, 0, this.width, this.height);

    const neb2 = ctx.createRadialGradient(1020, 220, 20, 1020, 220, 320);
    neb2.addColorStop(0, PALETTE.nebulaCyan);
    neb2.addColorStop(1, "transparent");
    ctx.fillStyle = neb2;
    ctx.fillRect(0, 0, this.width, this.height);

    // Twinkling stars
    for (const s of this.stars) {
      const alpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
      ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawPlanets(ctx) {
    // Ringed gas giant (top-left)
    const px = 210;
    const py = 155;
    const pGrad = ctx.createRadialGradient(px - 18, py - 18, 10, px, py, 64);
    pGrad.addColorStop(0, "#38bdf8");
    pGrad.addColorStop(0.55, "#1e3a8a");
    pGrad.addColorStop(1, "#090d1e");
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(px, py, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.28);
    ctx.strokeStyle = "rgba(56, 189, 248, 0.38)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 98, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Distant amber moon (top-right)
    const mx = 1070;
    const my = 140;
    const mGrad = ctx.createRadialGradient(mx - 10, my - 10, 6, mx, my, 36);
    mGrad.addColorStop(0, "#fcd34d");
    mGrad.addColorStop(0.6, "#b45309");
    mGrad.addColorStop(1, "#090d1e");
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.arc(mx, my, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  drawObservatoryStructures(ctx, elapsed) {
    const cx = this.width / 2;
    const cy = this.height / 2 - 30;

    // Central eclipse centrifuge aperture
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 1.8);
    const corona = ctx.createRadialGradient(cx, cy, 38, cx, cy, 115 + pulse * 12);
    corona.addColorStop(0, PALETTE.amberGlow);
    corona.addColorStop(0.55, "rgba(56, 189, 248, 0.16)");
    corona.addColorStop(1, "transparent");
    ctx.fillStyle = corona;
    ctx.beginPath();
    ctx.arc(cx, cy, 130, 0, Math.PI * 2);
    ctx.fill();

    // Rotating observatory rings
    const rings = [
      { r: 145, speed: 0.22, dash: [34, 18], color: "rgba(56, 189, 248, 0.28)" },
      { r: 215, speed: -0.15, dash: [52, 26], color: "rgba(245, 158, 11, 0.22)" },
    ];
    for (const ring of rings) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(elapsed * ring.speed);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 2;
      ctx.setLineDash(ring.dash);
      ctx.beginPath();
      ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Eclipse core
    ctx.fillStyle = PALETTE.spaceDeep;
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Flanking observatory pylons
    const pylons = [70, this.width - 70];
    for (const x of pylons) {
      ctx.fillStyle = PALETTE.metalDark;
      ctx.fillRect(x - 16, 260, 32, 460);
      ctx.strokeStyle = PALETTE.metalLight;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 16, 260, 32, 460);

      // Glowing vertical conduit
      ctx.fillStyle = `rgba(56, 189, 248, ${(0.35 + 0.35 * pulse).toFixed(2)})`;
      ctx.fillRect(x - 2, 280, 4, 420);
    }
  }

  drawPlatforms(ctx, elapsed) {
    for (const p of this.platforms) {
      if (p.broken) {
        // Faint respawn outline
        ctx.save();
        ctx.strokeStyle = "rgba(249, 115, 22, 0.22)";
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        ctx.restore();
        continue;
      }

      let shakeX = 0;
      let shakeY = 0;
      let topColor = p.accent;

      if (p.unstable && p.triggered) {
        const urgency = 1 - Math.max(0, p.timer) / 2.0;
        const mag = 1.5 + urgency * 3.5;
        shakeX = (Math.random() - 0.5) * mag * 2;
        shakeY = (Math.random() - 0.5) * mag;
        const flash = Math.sin(elapsed * (12 + urgency * 24)) > 0;
        topColor = flash ? "#ef4444" : "#f97316";
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);
      ctx.fillStyle = p.unstable ? "#291d18" : PALETTE.metalMid;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Top energy trim
      ctx.fillStyle = topColor;
      ctx.fillRect(p.x, p.y, p.w, 3);

      // Warning countdown bar on unstable triggered tiles
      if (p.unstable && p.triggered) {
        const ratio = Math.max(0, p.timer / 2.0);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(p.x, p.y + p.h - 3, p.w * ratio, 3);
      }

      ctx.strokeStyle = p.unstable ? "rgba(249, 115, 22, 0.5)" : PALETTE.metalLight;
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.restore();
    }
  }

  drawCollectorRings(ctx, elapsed) {
    for (const ring of this.collectorRings) {
      const yOffset = Math.sin(elapsed * 2 + ring.x) * 4;
      const rx = ring.x;
      const ry = ring.y + yOffset;
      const activeColor = ring.activated ? PALETTE.amber : ring.color;
      const spinMult = ring.activated ? 2.6 : 1 + ring.charge * 1.5;

      ctx.save();
      ctx.translate(rx, ry);
      ctx.rotate(elapsed * ring.speed * spinMult);

      ctx.strokeStyle = activeColor;
      ctx.lineWidth = ring.activated ? 4 : 3;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.strokeStyle = ring.activated ? "rgba(245, 158, 11, 0.55)" : "rgba(241, 245, 249, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, ring.r - 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Charge progress arc (non-rotating)
      if (ring.charge > 0 && !ring.activated) {
        ctx.save();
        ctx.strokeStyle = PALETTE.amber;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rx, ry, ring.r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring.charge);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  render(ctx, elapsed, showArenaDetails = true) {
    this.drawBackdrop(ctx, elapsed);
    this.drawPlanets(ctx);
    this.drawObservatoryStructures(ctx, elapsed);
    if (showArenaDetails) {
      this.drawPlatforms(ctx, elapsed);
      this.drawCollectorRings(ctx, elapsed);
    }
  }
}

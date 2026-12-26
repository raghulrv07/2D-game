/**
 * Phase 3: Game Environment — ECLIPSE CENTRIFUGE
 * Integrates the futuristic observatory environment with the Main Menu and game loop.
 */

import { ObservatoryEnvironment } from "./environment.js";
import { PlayerVehicle } from "./player.js";
import { OreManager } from "./ores.js";
import { SolarPenumbraSystem } from "./penumbra.js";
import { audio } from "./audio.js";

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;
const PLAY_BOUNDS = { left: 90, right: LOGICAL_WIDTH - 90, top: 24, bottom: LOGICAL_HEIGHT - 16 };

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const environment = new ObservatoryEnvironment(LOGICAL_WIDTH, LOGICAL_HEIGHT);
const player = new PlayerVehicle(LOGICAL_WIDTH / 2, 540);
const oreManager = new OreManager();
const penumbra = new SolarPenumbraSystem(LOGICAL_WIDTH, LOGICAL_HEIGHT);
const keys = {};

const mainMenu = document.getElementById("mainMenu");
const modalOverlay = document.getElementById("modalOverlay");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");

const btnPlay = document.getElementById("btnPlay");
const btnSettings = document.getElementById("btnSettings");
const btnInstructions = document.getElementById("btnInstructions");
const btnCredits = document.getElementById("btnCredits");
const btnCloseModal = document.getElementById("btnCloseModal");

const gameHud = document.getElementById("gameHud");
const hudLevel = document.getElementById("hudLevel");
const hudScore = document.getElementById("hudScore");
const hudTimer = document.getElementById("hudTimer");
const hudProgressText = document.getElementById("hudProgressText");
const hudProgressBar = document.getElementById("hudProgressBar");
const hudCryo = document.getElementById("hudCryo");
const hudSolar = document.getElementById("hudSolar");
const hudVoid = document.getElementById("hudVoid");
const hudCargo = document.getElementById("hudCargo");
const hudShield = document.getElementById("hudShield");
const hudSpin = document.getElementById("hudSpin");
const btnSoundToggle = document.getElementById("btnSoundToggle");
const btnPause = document.getElementById("btnPause");

const LEVEL_DURATION = 180; // 3 minutes per level
let gameState = "MENU"; // "MENU" | "PLAYING" | "PAUSED" | "LEVEL_COMPLETE" | "GAME_OVER" | "TIME_UP" | "RESTARTING"
let currentLevel = 1;
let levelTimeRemaining = LEVEL_DURATION;
let currentSection = 1;
let exitUnlocked = false;
let lastTime = 0;
let elapsed = 0;
const camera = { x: 0, y: 0, shake: 0 };
let screenFlash = { alpha: 0, color: "#38bdf8" };

// Level obstacles (Level 1 uses first 2; Level 2 uses all 3 at higher speed)
const obstacles = [
  { x: 430, y: 450, r: 16, baseX: 430, range: 90, speed: 1.4 },
  { x: 850, y: 450, r: 16, baseX: 850, range: 90, speed: -1.4 },
  { x: 640, y: 215, r: 16, baseX: 640, range: 160, speed: 2.0 },
];

// Background starfield / orbital particles
const particles = Array.from({ length: 70 }, () => ({
  angle: Math.random() * Math.PI * 2,
  radius: 120 + Math.random() * 520,
  speed: (0.04 + Math.random() * 0.12) * (Math.random() < 0.5 ? 1 : -1),
  size: 1 + Math.random() * 2,
  alpha: 0.25 + Math.random() * 0.65,
}));

const MODAL_CONTENT = {
  SETTINGS: {
    title: "SETTINGS",
    html: `
      <p><strong>Audio:</strong> Master Volume 100% (Active)</p>
      <p><strong>Graphics:</strong> High-DPI Canvas Scaling Enabled</p>
      <p><strong>Controls:</strong> Keyboard &amp; Mouse Ready</p>
    `,
  },
  INSTRUCTIONS: {
    title: "INSTRUCTIONS",
    html: `
      <p><strong>Objective:</strong> Stabilize the orbital centrifuge core and avoid incoming solar debris.</p>
      <p><strong>Controls:</strong> Use <strong>A / D</strong> or <strong>Arrow Keys</strong> to rotate, and <strong>Space</strong> to pulse thrusters.</p>
      <p><strong>Pause:</strong> Press <strong>ESC</strong> at any time to return to the Main Menu.</p>
    `,
  },
  CREDITS: {
    title: "CREDITS",
    html: `
      <p><strong>ECLIPSE CENTRIFUGE</strong></p>
      <p>Design &amp; Engineering: Antigravity Studio</p>
      <p>Built with HTML5 Canvas, CSS3 &amp; Vanilla JavaScript.</p>
    `,
  },
};

function resizeCanvas() {
  const frame = canvas.parentElement;
  const container = frame.parentElement;
  const maxWidth = container.clientWidth - 32;
  const maxHeight = container.clientHeight - 32;
  const targetRatio = LOGICAL_WIDTH / LOGICAL_HEIGHT;

  let displayWidth = maxWidth;
  let displayHeight = displayWidth / targetRatio;

  if (displayHeight > maxHeight) {
    displayHeight = maxHeight;
    displayWidth = displayHeight * targetRatio;
  }

  frame.style.width = `${Math.floor(displayWidth)}px`;
  frame.style.height = `${Math.floor(displayHeight)}px`;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(LOGICAL_WIDTH * dpr);
  canvas.height = Math.floor(LOGICAL_HEIGHT * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function openModal(key) {
  audio.playClick();
  if (key === "SETTINGS") {
    modalTitle.textContent = "SETTINGS";
    modalBody.innerHTML = `
      <p><strong>Master Volume:</strong> <input id="volSlider" type="range" min="0" max="100" value="${Math.round(audio.volume * 100)}" /></p>
      <p><button id="btnMuteToggle" class="sci-btn sci-btn--compact" type="button"><span class="btn-label">${audio.muted ? "UNMUTE AUDIO" : "MUTE AUDIO"}</span></button></p>
      <p><strong>Graphics:</strong> High-DPI Canvas Scaling Enabled</p>
    `;
    document.getElementById("volSlider").addEventListener("input", (e) => {
      audio.setVolume(Number(e.target.value) / 100);
    });
    document.getElementById("btnMuteToggle").addEventListener("click", (e) => {
      const muted = audio.toggleMute();
      e.currentTarget.querySelector(".btn-label").textContent = muted ? "UNMUTE AUDIO" : "MUTE AUDIO";
    });
  } else {
    const content = MODAL_CONTENT[key];
    if (!content) return;
    modalTitle.textContent = content.title;
    modalBody.innerHTML = content.html;
  }
  modalOverlay.classList.remove("hidden");
  modalOverlay.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modalOverlay.classList.add("hidden");
  modalOverlay.setAttribute("aria-hidden", "true");
}

function startLevel(level = 1) {
  audio.playClick();
  audio.startMusic();
  currentLevel = level;
  levelTimeRemaining = LEVEL_DURATION;
  currentSection = 1;
  exitUnlocked = false;
  closeModal();
  player.reset(LOGICAL_WIDTH / 2, 540);
  environment.resetStations();
  oreManager.reset();
  penumbra.reset();
  const penumbraScale = currentLevel === 1 ? 0.65 : 1.15;
  for (const z of penumbra.zones) z.speed *= penumbraScale;
  gameState = "PLAYING";
  mainMenu.classList.add("hidden");
  gameHud.classList.remove("hidden");
}

function restartLevel() {
  gameState = "RESTARTING";
  startLevel(currentLevel);
}

function triggerGameOver() {
  gameState = "GAME_OVER";
  audio.playHit();
  modalTitle.textContent = "GAME OVER";
  modalBody.innerHTML = `
    <p><strong>Shield Integrity Depleted!</strong></p>
    <p>Level: <strong>${currentLevel}</strong></p>
    <button id="btnRestartLevel" class="sci-btn sci-btn--primary" type="button">
      <span class="btn-label">RESTART LEVEL</span>
    </button>
  `;
  document.getElementById("btnRestartLevel").addEventListener("click", restartLevel);
  modalOverlay.classList.remove("hidden");
  modalOverlay.setAttribute("aria-hidden", "false");
}

function triggerTimeUp() {
  gameState = "TIME_UP";
  audio.playHit();
  modalTitle.textContent = "TIME UP";
  modalBody.innerHTML = `
    <p><strong>03:00 Timer Expired!</strong></p>
    <p>Level: <strong>${currentLevel}</strong> — Section <strong>${currentSection} / 5</strong></p>
    <button id="btnRetryTimeUp" class="sci-btn sci-btn--primary" type="button">
      <span class="btn-label">RETRY</span>
    </button>
    <button id="btnMenuTimeUp" class="sci-btn" type="button">
      <span class="btn-label">MAIN MENU</span>
    </button>
  `;
  document.getElementById("btnRetryTimeUp").addEventListener("click", restartLevel);
  document.getElementById("btnMenuTimeUp").addEventListener("click", () => {
    audio.playClick();
    closeModal();
    returnToMenu();
  });
  modalOverlay.classList.remove("hidden");
  modalOverlay.setAttribute("aria-hidden", "false");
}

function startGame() {
  startLevel(1);
}

function returnToMenu() {
  gameState = "MENU";
  gameHud.classList.add("hidden");
  mainMenu.classList.remove("hidden");
}

function togglePause() {
  if (gameState === "PLAYING") {
    audio.playClick();
    gameState = "PAUSED";
    modalTitle.textContent = "PAUSED";
    modalBody.innerHTML = `
      <p>Simulation paused. Choose an action below:</p>
      <button id="btnResume" class="sci-btn sci-btn--primary" type="button"><span class="btn-label">RESUME</span></button>
      <button id="btnPauseRestart" class="sci-btn" type="button"><span class="btn-label">RESTART</span></button>
      ${currentLevel > 1 ? '<button id="btnPrevLevel" class="sci-btn" type="button"><span class="btn-label">PREVIOUS LEVEL</span></button>' : ""}
      ${currentLevel < 2 ? '<button id="btnSkipNext" class="sci-btn" type="button"><span class="btn-label">NEXT LEVEL</span></button>' : ""}
      <button id="btnPauseMenu" class="sci-btn" type="button"><span class="btn-label">MAIN MENU</span></button>
    `;
    document.getElementById("btnResume").addEventListener("click", () => {
      audio.playClick();
      closeModal();
      gameState = "PLAYING";
    });
    document.getElementById("btnPauseRestart").addEventListener("click", restartLevel);
    document.getElementById("btnPauseMenu").addEventListener("click", () => {
      audio.playClick();
      closeModal();
      returnToMenu();
    });
    const prevBtn = document.getElementById("btnPrevLevel");
    if (prevBtn) prevBtn.addEventListener("click", () => startLevel(currentLevel - 1));
    const nextBtn = document.getElementById("btnSkipNext");
    if (nextBtn) nextBtn.addEventListener("click", () => startLevel(currentLevel + 1));

    modalOverlay.classList.remove("hidden");
    modalOverlay.setAttribute("aria-hidden", "false");
  } else if (gameState === "PAUSED") {
    audio.playClick();
    closeModal();
    gameState = "PLAYING";
  }
}

function updateStations(dt) {
  for (const ring of environment.collectorRings) {
    if (ring.activated) continue;
    const dx = player.x - ring.x;
    const dy = player.y - ring.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 110 && player.spinCharge > 0.2) {
      ring.charge = Math.min(1, ring.charge + dt * 0.65 * player.spinCharge);
      if (ring.charge >= 1) {
        ring.activated = true;
        screenFlash = { alpha: 0.22, color: "#f59e0b" };
      }
    }
  }
}

function updateObstacles(dt) {
  const activeCount = currentLevel === 1 ? 2 : obstacles.length;
  const speedMult = currentLevel === 1 ? 1 : 1.35;
  for (let i = 0; i < activeCount; i++) {
    const obs = obstacles[i];
    obs.x = obs.baseX + Math.sin(elapsed * obs.speed * speedMult) * obs.range;
    const dx = player.x - obs.x;
    const dy = player.y - obs.y;
    const dist = Math.hypot(dx, dy);
    if (dist < player.radius + obs.r) {
      const nx = dx / (dist || 1);
      const ny = dy / (dist || 1);
      player.vx = nx * 260;
      player.vy = ny * 260 - 120;
      penumbra.integrity = Math.max(0, penumbra.integrity - 18 * dt * 10);
      camera.shake = 8;
      screenFlash = { alpha: 0.25, color: "#ef4444" };
      audio.playHit();
    }
  }
}

function checkLevelComplete() {
  const activatedCount = environment.collectorRings.filter((r) => r.activated).length;
  const totalOres = oreManager.collected.cryo + oreManager.collected.solar + oreManager.collected.void;
  const cargoTotal = oreManager.cargo.cryo + oreManager.cargo.solar + oreManager.cargo.void;

  // 5-Section progression per level
  if (currentLevel === 1) {
    if (totalOres + cargoTotal < 3) currentSection = 1;
    else if (totalOres < 3) currentSection = 2;
    else if (activatedCount < 2) currentSection = 3;
    else if (activatedCount < 5 || totalOres < 6) currentSection = 4;
    else {
      currentSection = 5;
      exitUnlocked = true;
    }
  } else {
    if (totalOres + cargoTotal < 4) currentSection = 1;
    else if (totalOres < 6) currentSection = 2;
    else if (activatedCount < 3) currentSection = 3;
    else if (activatedCount < 5 || totalOres < 9) currentSection = 4;
    else {
      currentSection = 5;
      exitUnlocked = true;
    }
  }

  // Final Exit Portal check (640, 520)
  if (exitUnlocked && Math.hypot(player.x - 640, player.y - 520) < 42) {
    gameState = "LEVEL_COMPLETE";
    audio.playComplete();
    const timeUsed = Math.round(LEVEL_DURATION - levelTimeRemaining);
    const mins = String(Math.floor(timeUsed / 60)).padStart(2, "0");
    const secs = String(timeUsed % 60).padStart(2, "0");
    if (currentLevel === 1) {
      modalTitle.textContent = "LEVEL 1 COMPLETE";
      modalBody.innerHTML = `
        <p><strong>Tutorial Sector Stabilized in ${mins}:${secs}!</strong></p>
        <p>Stations Activated: <strong>${activatedCount} / ${environment.collectorRings.length}</strong></p>
        <p>Ores Separated: <strong>${totalOres}</strong></p>
        <button id="btnNextLevel" class="sci-btn sci-btn--primary" type="button">
          <span class="btn-label">START LEVEL 2</span>
        </button>
      `;
      document.getElementById("btnNextLevel").addEventListener("click", () => startLevel(2));
    } else {
      modalTitle.textContent = "OBSERVATORY STABILIZED";
      modalBody.innerHTML = `
        <p><strong>ALL SECTORS SECURED IN ${mins}:${secs} — VICTORY!</strong></p>
        <p>Final Stations Activated: <strong>${activatedCount} / ${environment.collectorRings.length}</strong></p>
        <p>Total Ores Separated: <strong>${totalOres}</strong></p>
        <p>Press <strong>BACK</strong> or <strong>ESC</strong> to return to the Main Menu.</p>
      `;
    }
    modalOverlay.classList.remove("hidden");
    modalOverlay.setAttribute("aria-hidden", "false");
  }
}

function updateCamera(dt) {
  const targetX = Math.max(-24, Math.min(24, (player.x - LOGICAL_WIDTH / 2) * 0.06));
  const targetY = Math.max(-16, Math.min(16, (player.y - LOGICAL_HEIGHT / 2) * 0.05));
  const smooth = Math.min(1, dt * 6);
  camera.x += (targetX - camera.x) * smooth;
  camera.y += (targetY - camera.y) * smooth;
  camera.shake = Math.max(0, camera.shake - 28 * dt);
  screenFlash.alpha = Math.max(0, screenFlash.alpha - 0.9 * dt);
}

function updateHud() {
  const activatedCount = environment.collectorRings.filter((r) => r.activated).length;
  const totalOres = oreManager.collected.cryo + oreManager.collected.solar + oreManager.collected.void;
  const cargoTotal = oreManager.cargo.cryo + oreManager.cargo.solar + oreManager.cargo.void;
  const progress = Math.min(100, Math.round(((currentSection - 1) / 4) * 100 + (exitUnlocked ? 0 : 0)));
  const score = activatedCount * 250 + totalOres * 100;
  const ceilSec = Math.ceil(levelTimeRemaining);
  const mins = String(Math.floor(ceilSec / 60)).padStart(2, "0");
  const secs = String(ceilSec % 60).padStart(2, "0");

  hudLevel.textContent = String(currentLevel).padStart(2, "0");
  hudScore.textContent = String(score);
  hudTimer.textContent = `${mins}:${secs}`;
  hudProgressText.textContent = `${progress}%`;
  hudProgressBar.style.width = `${progress}%`;
  hudCryo.textContent = String(oreManager.collected.cryo);
  hudSolar.textContent = String(oreManager.collected.solar);
  hudVoid.textContent = String(oreManager.collected.void);
  hudCargo.textContent = String(cargoTotal);
  hudShield.textContent = `${Math.round(penumbra.integrity)}%`;
  hudSpin.textContent = `${Math.round(player.spinCharge * 100)}%`;
}

function update(dt) {
  elapsed += dt;
  if (gameState === "PLAYING") {
    levelTimeRemaining = Math.max(0, levelTimeRemaining - dt);
    environment.updatePlatforms(dt, elapsed, currentLevel === 2);
    player.update(dt, keys, environment.platforms, PLAY_BOUNDS);
    updateStations(dt);
    oreManager.update(dt, player, environment.collectorRings);
    penumbra.update(dt, player);
    updateObstacles(dt);
    updateCamera(dt);
    updateHud();
    if (levelTimeRemaining <= 0) {
      triggerTimeUp();
      return;
    }
    if (penumbra.integrity <= 0) {
      triggerGameOver();
      return;
    }
    checkLevelComplete();
  }
}

function render() {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  ctx.save();
  if (gameState === "PLAYING") {
    const sx = camera.shake > 0 ? (Math.random() - 0.5) * camera.shake : 0;
    const sy = camera.shake > 0 ? (Math.random() - 0.5) * camera.shake : 0;
    ctx.translate(-camera.x + sx, -camera.y + sy);
  }
  environment.render(ctx, elapsed, gameState === "PLAYING");

  if (gameState === "PLAYING") {
    // Draw energy tether to nearby charging station
    for (const ring of environment.collectorRings) {
      if (ring.activated) continue;
      const dist = Math.hypot(player.x - ring.x, player.y - ring.y);
      if (dist < 110 && player.spinCharge > 0.2) {
        ctx.save();
        ctx.strokeStyle = "rgba(245, 158, 11, 0.75)";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(player.x, player.y);
        ctx.lineTo(ring.x, ring.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    oreManager.render(ctx, elapsed);
    const activeObs = currentLevel === 1 ? 2 : obstacles.length;
    for (let i = 0; i < activeObs; i++) {
      const obs = obstacles[i];
      ctx.save();
      ctx.fillStyle = "rgba(239, 68, 68, 0.28)";
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.r + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#fca5a5";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    if (exitUnlocked) {
      ctx.save();
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(640, 520, 38 + Math.sin(elapsed * 5) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(34, 197, 94, 0.22)";
      ctx.fill();
      ctx.restore();
    }
    player.render(ctx, elapsed);
    penumbra.render(ctx, elapsed);
    ctx.restore();

    if (screenFlash.alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = screenFlash.alpha;
      ctx.fillStyle = screenFlash.color;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
      ctx.restore();
    }

    const tip = exitUnlocked
      ? `SECTION 5/5: ENTER THE GREEN EXIT PORTAL AT CENTER!`
      : `LVL ${currentLevel} — SECTION ${currentSection}/5: ${currentLevel === 1 ? "COLLECT & SEPARATE ORES, ALIGN 5 STATIONS" : "MASTER MOVING PLATFORMS, PENUMBRA & 5 STATIONS"}`;
    ctx.fillStyle = "rgba(56, 189, 248, 0.92)";
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(tip, LOGICAL_WIDTH / 2, LOGICAL_HEIGHT - 20);
  } else {
    ctx.restore();
  }
}

function gameLoop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

function init() {
  if (!canvas || !ctx) {
    console.error("Failed to initialize HTML5 Canvas.");
    return;
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  btnPlay.addEventListener("click", startGame);
  btnSettings.addEventListener("click", () => openModal("SETTINGS"));
  btnInstructions.addEventListener("click", () => openModal("INSTRUCTIONS"));
  btnCredits.addEventListener("click", () => openModal("CREDITS"));
  btnCloseModal.addEventListener("click", () => {
    closeModal();
    if (gameState === "PAUSED" || gameState === "LEVEL_COMPLETE" || gameState === "GAME_OVER" || gameState === "TIME_UP") {
      returnToMenu();
    }
  });
  btnSoundToggle.addEventListener("click", () => {
    const muted = audio.toggleMute();
    btnSoundToggle.querySelector(".btn-label").textContent = muted ? "SOUND: OFF" : "SOUND: ON";
    if (!muted) audio.playClick();
  });
  btnPause.addEventListener("click", togglePause);

  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  window.addEventListener("keydown", (e) => {
    if (
      gameState === "PLAYING" &&
      (e.code === "Space" || e.code === "ArrowUp" || e.code === "ArrowDown" || e.code === "ArrowLeft" || e.code === "ArrowRight")
    ) {
      e.preventDefault();
    }
    if (!keys[e.code] && (e.code === "Space" || e.code === "KeyW" || e.code === "ArrowUp") && gameState === "PLAYING" && player.onGround) {
      audio.playJump();
    }
    keys[e.code] = true;
    if (e.key === "Escape") {
      if (!modalOverlay.classList.contains("hidden")) {
        closeModal();
      } else if (gameState === "PLAYING") {
        returnToMenu();
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  window.addEventListener("blur", () => {
    for (const k of Object.keys(keys)) keys[k] = false;
  });

  requestAnimationFrame(gameLoop);
}

init();

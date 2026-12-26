/**
 * Phase 3: Game Environment — ECLIPSE CENTRIFUGE
 * Integrates the futuristic observatory environment with the Main Menu and game loop.
 */

import { ObservatoryEnvironment } from "./environment.js";
import { PlayerVehicle } from "./player.js";

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;
const PLAY_BOUNDS = { left: 90, right: LOGICAL_WIDTH - 90, top: 24, bottom: LOGICAL_HEIGHT - 16 };

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const environment = new ObservatoryEnvironment(LOGICAL_WIDTH, LOGICAL_HEIGHT);
const player = new PlayerVehicle(LOGICAL_WIDTH / 2, 540);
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

let gameState = "MENU"; // "MENU" | "PLAYING"
let lastTime = 0;
let elapsed = 0;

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
  const content = MODAL_CONTENT[key];
  if (!content) return;
  modalTitle.textContent = content.title;
  modalBody.innerHTML = content.html;
  modalOverlay.classList.remove("hidden");
  modalOverlay.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modalOverlay.classList.add("hidden");
  modalOverlay.setAttribute("aria-hidden", "true");
}

function startGame() {
  closeModal();
  player.reset(LOGICAL_WIDTH / 2, 540);
  gameState = "PLAYING";
  mainMenu.classList.add("hidden");
}

function returnToMenu() {
  gameState = "MENU";
  mainMenu.classList.remove("hidden");
}

function update(dt) {
  elapsed += dt;
  if (gameState === "PLAYING") {
    player.update(dt, keys, environment.platforms, PLAY_BOUNDS);
  }
}

function render() {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  environment.render(ctx, elapsed, gameState === "PLAYING");

  if (gameState === "PLAYING") {
    player.render(ctx, elapsed);
    ctx.fillStyle = "rgba(241, 245, 249, 0.88)";
    ctx.font = "600 16px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      "MOVE: A/D or ARROWS  |  JUMP: W/UP/SPACE  |  ROTATE: Q/E  |  MENU: ESC",
      LOGICAL_WIDTH / 2,
      28
    );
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
  btnCloseModal.addEventListener("click", closeModal);

  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  window.addEventListener("keydown", (e) => {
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

/**
 * Phase 2: Premium Main Menu — ECLIPSE CENTRIFUGE
 * Animated sci-fi centrifuge/eclipse background + interactive menu navigation.
 */

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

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
  gameState = "PLAYING";
  mainMenu.classList.add("hidden");
}

function returnToMenu() {
  gameState = "MENU";
  mainMenu.classList.remove("hidden");
}

function update(dt) {
  elapsed += dt;
  for (const p of particles) {
    p.angle += p.speed * dt;
  }
}

function drawEclipseBackground() {
  const cx = LOGICAL_WIDTH / 2;
  const cy = LOGICAL_HEIGHT / 2;

  // Deep space backdrop
  const bgGrad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 760);
  bgGrad.addColorStop(0, "#0f1c38");
  bgGrad.addColorStop(0.55, "#080e1e");
  bgGrad.addColorStop(1, "#04060d");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Orbital particles
  for (const p of particles) {
    const x = cx + Math.cos(p.angle) * p.radius;
    const y = cy + Math.sin(p.angle) * p.radius;
    ctx.fillStyle = `rgba(148, 163, 184, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rotating centrifuge rings
  const rings = [
    { r: 170, speed: 0.25, dash: [36, 18], color: "rgba(56, 189, 248, 0.28)", width: 2 },
    { r: 245, speed: -0.18, dash: [60, 28], color: "rgba(245, 158, 11, 0.22)", width: 2 },
    { r: 330, speed: 0.11, dash: [14, 22], color: "rgba(56, 189, 248, 0.16)", width: 1.5 },
  ];

  for (const ring of rings) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(elapsed * ring.speed);
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.width;
    ctx.setLineDash(ring.dash);
    ctx.beginPath();
    ctx.arc(0, 0, ring.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Central eclipse corona
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 1.8);
  const corona = ctx.createRadialGradient(cx, cy, 45, cx, cy, 125 + pulse * 14);
  corona.addColorStop(0, "rgba(245, 158, 11, 0.45)");
  corona.addColorStop(0.5, "rgba(56, 189, 248, 0.18)");
  corona.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(cx, cy, 140, 0, Math.PI * 2);
  ctx.fill();

  // Eclipse core
  ctx.fillStyle = "#04060d";
  ctx.beginPath();
  ctx.arc(cx, cy, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function render() {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
  drawEclipseBackground();

  if (gameState === "PLAYING") {
    ctx.fillStyle = "rgba(241, 245, 249, 0.88)";
    ctx.font = "600 22px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("CENTRIFUGE ACTIVE — PRESS ESC FOR MENU", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT - 48);
  }
}

function gameLoop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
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
    if (e.key === "Escape") {
      if (!modalOverlay.classList.contains("hidden")) {
        closeModal();
      } else if (gameState === "PLAYING") {
        returnToMenu();
      }
    }
  });

  requestAnimationFrame(gameLoop);
}

init();

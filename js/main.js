/**
 * Phase 1: Project Setup
 * Initializes the HTML5 Canvas, handles responsive sizing & DPI scaling,
 * and runs a clean requestAnimationFrame game loop.
 */

const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let lastTime = 0;
let elapsed = 0;

/**
 * Resizes the canvas backing store for sharp rendering on high-DPI displays
 * while keeping logical coordinates fixed at LOGICAL_WIDTH x LOGICAL_HEIGHT.
 */
function resizeCanvas() {
  const container = canvas.parentElement;
  const maxWidth = container.clientWidth - 32;
  const maxHeight = container.clientHeight - 32;
  const targetRatio = LOGICAL_WIDTH / LOGICAL_HEIGHT;

  let displayWidth = maxWidth;
  let displayHeight = displayWidth / targetRatio;

  if (displayHeight > maxHeight) {
    displayHeight = maxHeight;
    displayWidth = displayHeight * targetRatio;
  }

  canvas.style.width = `${Math.floor(displayWidth)}px`;
  canvas.style.height = `${Math.floor(displayHeight)}px`;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(LOGICAL_WIDTH * dpr);
  canvas.height = Math.floor(LOGICAL_HEIGHT * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/**
 * Updates game state.
 * @param {number} dt - Delta time in seconds.
 */
function update(dt) {
  elapsed += dt;
}

/**
 * Renders the current frame to the canvas.
 */
function render() {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Background
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  // Subtle grid
  ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
  ctx.lineWidth = 1;
  const gridSize = 40;
  for (let x = 0; x <= LOGICAL_WIDTH; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, LOGICAL_HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y <= LOGICAL_HEIGHT; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(LOGICAL_WIDTH, y);
    ctx.stroke();
  }

  // Center status indicator
  const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2);
  ctx.fillStyle = `rgba(56, 189, 248, ${0.6 + 0.4 * pulse})`;
  ctx.font = "600 28px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Canvas Ready", LOGICAL_WIDTH / 2, LOGICAL_HEIGHT / 2 - 14);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "400 16px system-ui, -apple-system, sans-serif";
  ctx.fillText(
    `Logical Resolution: ${LOGICAL_WIDTH} × ${LOGICAL_HEIGHT}`,
    LOGICAL_WIDTH / 2,
    LOGICAL_HEIGHT / 2 + 20
  );
}

/**
 * Main game loop.
 * @param {number} timestamp
 */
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
  requestAnimationFrame(gameLoop);
}

init();

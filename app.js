/* ==========================================================================
   FloraGali — Luminous Polar & Orbital Bloom Engine
   ========================================================================== */

const canvas = document.getElementById("bloomCanvas");
const ctx = canvas.getContext("2d");

const refreshBloomBtn = document.getElementById("refreshBloomBtn");
const togglePanelBtn = document.getElementById("togglePanelBtn");
const closeDrawerBtn = document.getElementById("closeDrawerBtn");
const controlsDrawer = document.getElementById("controlsDrawer");
const exportPngBtn = document.getElementById("exportPngBtn");
const saveSnapshotBtn = document.getElementById("saveSnapshotBtn");
const mathFormulaEl = document.getElementById("mathFormula");

const lobesSlider = document.getElementById("lobesSlider");
const radiusSlider = document.getElementById("radiusSlider");
const orbitSlider = document.getElementById("orbitSlider");
const glowSlider = document.getElementById("glowSlider");

const lobesValueEl = document.getElementById("lobesValue");
const radiusValueEl = document.getElementById("radiusValue");
const orbitValueEl = document.getElementById("orbitValue");
const glowValueEl = document.getElementById("glowValue");

const COLOR_SCHEMES = [
  {
    core: "#fff7ed",
    inner: "#f472b6",
    mid: "#a855f7",
    outer: "#38bdf8",
    aura: "rgba(192, 132, 252, 0.16)"
  },
  {
    core: "#fefce8",
    inner: "#fb7185",
    mid: "#c084fc",
    outer: "#818cf8",
    aura: "rgba(244, 114, 182, 0.15)"
  },
  {
    core: "#f0f9ff",
    inner: "#38bdf8",
    mid: "#a855f7",
    outer: "#f472b6",
    aura: "rgba(56, 189, 248, 0.14)"
  }
];

let width = 0;
let height = 0;
let dpr = Math.min(window.devicePixelRatio || 1, 2);
let animTime = 0;
let particles = [];
let floatingPetals = [];
let orbits = [];

let bloomParams = {
  schemeIndex: 0,
  k: 7,
  l: 3,
  a: 165,
  b: 75,
  orbitCount: 4,
  glow: 1.0,
  seed: Math.random() * 100
};

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initAmbientElements() {
  particles = Array.from({ length: 110 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: randRange(0.6, 2.2),
    vx: randRange(-0.18, 0.18),
    vy: randRange(-0.28, -0.05),
    phase: Math.random() * Math.PI * 2,
    warm: Math.random() > 0.45
  }));

  floatingPetals = Array.from({ length: 7 }, () => ({
    x: randRange(width * 0.12, width * 0.88),
    y: randRange(height * 0.15, height * 0.85),
    size: randRange(12, 22),
    rotation: randRange(0, Math.PI * 2),
    vRot: randRange(-0.006, 0.006),
    vx: randRange(-0.22, 0.22),
    vy: randRange(-0.16, 0.16),
    hueShift: Math.random()
  }));

  rebuildOrbits();
}

function rebuildOrbits() {
  const baseScale = Math.min(width, height) * 0.36;
  orbits = Array.from({ length: bloomParams.orbitCount }, (_, idx) => ({
    rx: baseScale * randRange(0.62, 1.25),
    ry: baseScale * randRange(0.18, 0.52),
    tilt: randRange(-0.65, 0.65) + idx * 0.22,
    speed: (idx % 2 === 0 ? 1 : -1) * randRange(0.0025, 0.0055),
    angleOffset: randRange(0, Math.PI * 2),
    nodes: [randRange(0, Math.PI * 2), randRange(0, Math.PI * 2) + Math.PI]
  }));
}

function updateFormulaText() {
  mathFormulaEl.textContent = `r = a cos(${bloomParams.k}θ), z = b sin(${bloomParams.l}θ)`;
}

function syncUI() {
  lobesSlider.value = bloomParams.k;
  radiusSlider.value = bloomParams.a;
  orbitSlider.value = bloomParams.orbitCount;
  glowSlider.value = bloomParams.glow;

  lobesValueEl.textContent = bloomParams.k;
  radiusValueEl.textContent = bloomParams.a;
  orbitValueEl.textContent = bloomParams.orbitCount;
  glowValueEl.textContent = bloomParams.glow.toFixed(1);
  updateFormulaText();
}

function generateNewBloom() {
  bloomParams = {
    schemeIndex: (bloomParams.schemeIndex + 1) % COLOR_SCHEMES.length,
    k: Math.floor(randRange(4, 12)),
    l: Math.floor(randRange(2, 6)),
    a: Math.floor(randRange(125, 205)),
    b: Math.floor(randRange(50, 105)),
    orbitCount: Math.floor(randRange(3, 6)),
    glow: Number(randRange(0.85, 1.3).toFixed(1)),
    seed: Math.random() * 100
  };
  rebuildOrbits();
  syncUI();
}

function drawBackgroundAura(scheme) {
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#030306";
  ctx.fillRect(0, 0, width, height);

  const cx = width * 0.52;
  const cy = height * 0.48;
  const maxR = Math.max(width, height) * 0.55;

  const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxR);
  grad.addColorStop(0, scheme.aura);
  grad.addColorStop(0.5, "rgba(88, 28, 135, 0.06)");
  grad.addColorStop(1, "rgba(3, 3, 6, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
}

function drawOrbitalArcs(cx, cy, scheme) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  orbits.forEach((orb, i) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(orb.tilt + Math.sin(animTime * 0.35 + i) * 0.04);

    // Delicate orbital ring
    ctx.beginPath();
    ctx.ellipse(0, 0, orb.rx, orb.ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 === 0 ? "rgba(244, 114, 182, 0.22)" : "rgba(129, 140, 248, 0.22)";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Glowing nodes traveling along each orbit
    orb.nodes.forEach((baseAngle, nIdx) => {
      const t = baseAngle + animTime * orb.speed * (nIdx === 0 ? 1 : -0.75);
      const px = Math.cos(t) * orb.rx;
      const py = Math.sin(t) * orb.ry;

      const nodeGlow = ctx.createRadialGradient(px, py, 0, px, py, 14);
      nodeGlow.addColorStop(0, scheme.core);
      nodeGlow.addColorStop(0.35, nIdx === 0 ? scheme.inner : scheme.outer);
      nodeGlow.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = nodeGlow;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  });

  ctx.restore();
}

function drawLuminousPetalLayer(cx, cy, scheme, scaleFactor, phaseOffset, alphaBase) {
  const { k, a, b, l, glow } = bloomParams;
  const steps = 360;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = "lighter";

  // Translucent petal ribbon pass
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const harmonic = Math.pow(Math.abs(Math.cos(0.5 * k * (theta + phaseOffset))), 1.35);
    const r = a * scaleFactor * (0.22 + 0.78 * harmonic);
    const waveY = Math.sin(l * theta + animTime * 0.6) * (b * 0.14 * scaleFactor);

    const x = r * Math.cos(theta);
    const y = r * Math.sin(theta) * 0.78 + waveY - 12 * scaleFactor;

    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const fillGrad = ctx.createLinearGradient(-a, -a, a, a);
  fillGrad.addColorStop(0, `rgba(244, 114, 182, ${0.14 * alphaBase * glow})`);
  fillGrad.addColorStop(0.5, `rgba(168, 85, 247, ${0.18 * alphaBase * glow})`);
  fillGrad.addColorStop(1, `rgba(56, 189, 248, ${0.14 * alphaBase * glow})`);

  ctx.fillStyle = fillGrad;
  ctx.fill();

  // Crisp glowing contour edge
  ctx.strokeStyle = `rgba(233, 213, 255, ${0.42 * alphaBase * glow})`;
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Delicate internal filament rays
  const rayCount = k * 4;
  for (let rIdx = 0; rIdx < rayCount; rIdx++) {
    const theta = (rIdx / rayCount) * Math.PI * 2 + phaseOffset;
    const harmonic = Math.pow(Math.abs(Math.cos(0.5 * k * theta)), 1.4);
    const r = a * scaleFactor * (0.18 + 0.76 * harmonic);
    const xEnd = r * Math.cos(theta);
    const yEnd = r * Math.sin(theta) * 0.78 - 12 * scaleFactor;

    ctx.beginPath();
    ctx.moveTo(0, -12 * scaleFactor);
    ctx.quadraticCurveTo(
      xEnd * 0.55,
      yEnd * 0.55 - 14 * Math.sin(theta + animTime * 0.5),
      xEnd,
      yEnd
    );
    ctx.strokeStyle =
      rIdx % 2 === 0
        ? `rgba(244, 114, 182, ${0.16 * alphaBase * glow})`
        : `rgba(129, 140, 248, ${0.15 * alphaBase * glow})`;
    ctx.lineWidth = 0.75;
    ctx.stroke();
  }

  ctx.restore();
}

function drawStemAndFilaments(cx, cy, scheme) {
  const { a, glow } = bloomParams;
  const stemBottomY = Math.min(height * 0.96, cy + a * 1.45);
  const sway = Math.sin(animTime * 0.7) * 14;

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  // Sweeping luminous stem
  ctx.beginPath();
  ctx.moveTo(cx, cy + 10);
  ctx.bezierCurveTo(
    cx + sway * 1.6,
    cy + (stemBottomY - cy) * 0.35,
    cx - sway * 1.2,
    cy + (stemBottomY - cy) * 0.7,
    cx + sway * 0.5,
    stemBottomY
  );

  const stemGrad = ctx.createLinearGradient(cx, cy, cx, stemBottomY);
  stemGrad.addColorStop(0, `rgba(244, 114, 182, ${0.65 * glow})`);
  stemGrad.addColorStop(0.5, `rgba(168, 85, 247, ${0.42 * glow})`);
  stemGrad.addColorStop(1, `rgba(56, 189, 248, ${0.12 * glow})`);

  ctx.strokeStyle = stemGrad;
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Radiant core & delicate stamen tendrils
  const coreY = cy - 12;
  const coreGlow = ctx.createRadialGradient(cx, coreY, 2, cx, coreY, 72 * glow);
  coreGlow.addColorStop(0, "rgba(255, 251, 235, 0.95)");
  coreGlow.addColorStop(0.22, "rgba(251, 207, 232, 0.55)");
  coreGlow.addColorStop(0.55, "rgba(168, 85, 247, 0.2)");
  coreGlow.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(cx, coreY, 72 * glow, 0, Math.PI * 2);
  ctx.fill();

  // Delicate upward stamen threads with glowing tips
  for (let i = -8; i <= 8; i++) {
    const spread = i * 11;
    const tipX = cx + spread + Math.sin(animTime * 1.1 + i) * 6;
    const tipY = coreY - 58 - Math.cos(i * 0.7) * 24;

    ctx.beginPath();
    ctx.moveTo(cx + i * 2, coreY);
    ctx.quadraticCurveTo(cx + spread * 0.65, coreY - 32, tipX, tipY);
    ctx.strokeStyle = `rgba(253, 230, 138, ${0.38 * glow})`;
    ctx.lineWidth = 0.85;
    ctx.stroke();

    ctx.fillStyle = scheme.core;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawDriftingPetalsAndDust(scheme) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  // Floating petal wisps
  floatingPetals.forEach((p) => {
    p.x += p.vx + Math.sin(animTime * 0.5 + p.rotation) * 0.35;
    p.y += p.vy + Math.cos(animTime * 0.4 + p.rotation) * 0.42;
    p.rotation += p.vRot;

    if (p.x < -40) p.x = width + 40;
    if (p.x > width + 40) p.x = -40;
    if (p.y < -40) p.y = height + 40;
    if (p.y > height + 40) p.y = -40;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.75, -p.size * 0.4, p.size * 0.65, p.size * 0.6, 0, p.size * 0.8);
    ctx.bezierCurveTo(-p.size * 0.65, p.size * 0.6, -p.size * 0.75, -p.size * 0.4, 0, -p.size);

    ctx.fillStyle = "rgba(168, 85, 247, 0.22)";
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 114, 182, 0.45)";
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  });

  // Glowing dust motes
  particles.forEach((pt) => {
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.phase += 0.025;

    if (pt.y < -10) pt.y = height + 10;
    if (pt.x < -10) pt.x = width + 10;
    if (pt.x > width + 10) pt.x = -10;

    const twinkle = 0.4 + 0.6 * Math.sin(pt.phase);
    ctx.fillStyle = pt.warm
      ? `rgba(253, 230, 138, ${0.55 * twinkle})`
      : `rgba(216, 180, 254, ${0.45 * twinkle})`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

function renderFrame() {
  animTime += 0.016;
  const scheme = COLOR_SCHEMES[bloomParams.schemeIndex];
  const cx = width * 0.52;
  const cy = height * 0.46;

  drawBackgroundAura(scheme);
  drawDriftingPetalsAndDust(scheme);
  drawOrbitalArcs(cx, cy, scheme);

  // Three nested harmonic petal layers for rich depth
  drawLuminousPetalLayer(cx, cy, scheme, 1.0, 0, 1.0);
  drawLuminousPetalLayer(cx, cy, scheme, 0.76, Math.PI / bloomParams.k, 0.9);
  drawLuminousPetalLayer(cx, cy, scheme, 0.52, (Math.PI * 2) / bloomParams.k, 0.8);

  drawStemAndFilaments(cx, cy, scheme);

  requestAnimationFrame(renderFrame);
}

function exportPng() {
  const link = document.createElement("a");
  link.download = "floragali-bloom.png";
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function saveSnapshot() {
  try {
    const saved = JSON.parse(localStorage.getItem("floragali_saved_blooms") || "[]");
    saved.unshift({ timestamp: new Date().toISOString(), params: { ...bloomParams } });
    localStorage.setItem("floragali_saved_blooms", JSON.stringify(saved.slice(0, 12)));
    saveSnapshotBtn.textContent = "Saved ✓";
    setTimeout(() => {
      saveSnapshotBtn.textContent = "Save Bloom";
    }, 1400);
  } catch {
    // Ignore storage errors
  }
}

function bindEvents() {
  window.addEventListener("resize", () => {
    resizeCanvas();
    rebuildOrbits();
  });

  refreshBloomBtn.addEventListener("click", generateNewBloom);

  togglePanelBtn.addEventListener("click", () => {
    const isOpen = !controlsDrawer.hidden;
    controlsDrawer.hidden = isOpen;
    togglePanelBtn.setAttribute("aria-expanded", String(!isOpen));
  });

  closeDrawerBtn.addEventListener("click", () => {
    controlsDrawer.hidden = true;
    togglePanelBtn.setAttribute("aria-expanded", "false");
  });

  lobesSlider.addEventListener("input", () => {
    bloomParams.k = parseInt(lobesSlider.value, 10);
    syncUI();
  });

  radiusSlider.addEventListener("input", () => {
    bloomParams.a = parseInt(radiusSlider.value, 10);
    syncUI();
  });

  orbitSlider.addEventListener("input", () => {
    bloomParams.orbitCount = parseInt(orbitSlider.value, 10);
    rebuildOrbits();
    syncUI();
  });

  glowSlider.addEventListener("input", () => {
    bloomParams.glow = parseFloat(glowSlider.value);
    syncUI();
  });

  exportPngBtn.addEventListener("click", exportPng);
  saveSnapshotBtn.addEventListener("click", saveSnapshot);
}

function init() {
  resizeCanvas();
  initAmbientElements();
  syncUI();
  bindEvents();
  requestAnimationFrame(renderFrame);
}

init();

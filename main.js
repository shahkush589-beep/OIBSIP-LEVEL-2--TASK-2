import { createIcons, Zap, Activity, Info, Award, Calendar, ExternalLink, Lightbulb, ZapOff, Sparkles } from 'lucide';

// Initialize Lucide icons
createIcons({
  icons: {
    Zap,
    Activity,
    Info,
    Award,
    Calendar,
    ExternalLink,
    Lightbulb,
    ZapOff,
    Sparkles
  }
});

// Environment Configurations
const APP_TITLE = import.meta.env.VITE_APP_TITLE || "Nikola Tesla - Cosmic Energy Console";
const LIGHTNING_COLOR = import.meta.env.VITE_LIGHTNING_COLOR || "#00f3ff";
const ACCENT_COLOR = import.meta.env.VITE_ENERGY_ACCENT_COLOR || "#8b5cf6";
const DEFAULT_FREQUENCY = parseInt(import.meta.env.VITE_DEFAULT_AC_FREQUENCY) || 60;
const MAX_SPARK_COUNT = parseInt(import.meta.env.VITE_MAX_SPARK_COUNT) || 100;

document.title = APP_TITLE;

// --- DYNAMIC HERO LIGHTNING BACKGROUND ---
const canvas = document.getElementById('lightning-canvas');
const ctx = canvas.getContext('2d');

let width = canvas.width = canvas.offsetWidth;
let height = canvas.height = canvas.offsetHeight;

window.addEventListener('resize', () => {
  if (canvas) {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  }
});

let mouse = { x: width / 2, y: height / 2, active: false };
const coilSource = { x: width / 2, y: height / 2 };

// Update mouse coords relative to canvas
const heroSection = document.querySelector('.hero-section');
heroSection.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
  mouse.active = true;
});

heroSection.addEventListener('mouseleave', () => {
  mouse.active = false;
});

// Lightning Bolt Generator class
class LightningBolt {
  constructor(startX, startY, endX, endY, intensity = 1, isBranch = false) {
    this.startX = startX;
    this.startY = startY;
    this.endX = endX;
    this.endY = endY;
    this.intensity = intensity;
    this.isBranch = isBranch;
    this.life = 1.0;
    this.decay = 0.05 + Math.random() * 0.05;
    this.steps = [];
    this.generatePath();
  }

  generatePath() {
    const steps = [];
    steps.push({ x: this.startX, y: this.startY });

    const dx = this.endX - this.startX;
    const dy = this.endY - this.startY;
    const distance = Math.hypot(dx, dy);
    
    // Subdivide path
    const divisions = Math.max(4, Math.floor(distance / 25));
    let currentX = this.startX;
    let currentY = this.startY;

    for (let i = 1; i < divisions; i++) {
      const t = i / divisions;
      // Interpolate along line
      let tx = this.startX + dx * t;
      let ty = this.startY + dy * t;

      // Add perpendicular displacement
      const offset = (Math.random() - 0.5) * (distance / 8);
      const angle = Math.atan2(dy, dx) + Math.PI / 2;
      tx += Math.cos(angle) * offset;
      ty += Math.sin(angle) * offset;

      steps.push({ x: tx, y: ty });
      
      // Branching logic (random branches from main path)
      if (!this.isBranch && Math.random() < 0.15 && i < divisions - 1) {
        const branchAngle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.5;
        const branchLen = distance * 0.3 * (1 - t);
        const bx = tx + Math.cos(branchAngle) * branchLen;
        const by = ty + Math.sin(branchAngle) * branchLen;
        activeBolts.push(new LightningBolt(tx, ty, bx, by, this.intensity * 0.6, true));
      }
    }

    steps.push({ x: this.endX, y: this.endY });
    this.steps = steps;
  }

  draw(ctx) {
    if (this.steps.length < 2) return;
    
    ctx.save();
    ctx.lineWidth = (this.isBranch ? 1.5 : 3.5) * this.intensity * this.life;
    ctx.strokeStyle = LIGHTNING_COLOR;
    ctx.shadowColor = LIGHTNING_COLOR;
    ctx.shadowBlur = 15 * this.life;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(this.steps[0].x, this.steps[0].y);
    for (let i = 1; i < this.steps.length; i++) {
      ctx.lineTo(this.steps[i].x, this.steps[i].y);
    }
    ctx.stroke();
    
    // Core white light for high voltage effect
    ctx.lineWidth = (this.isBranch ? 0.6 : 1.2) * this.intensity * this.life;
    ctx.strokeStyle = '#ffffff';
    ctx.shadowBlur = 0;
    ctx.stroke();
    
    ctx.restore();
  }

  update() {
    this.life -= this.decay;
  }
}

let activeBolts = [];
let sparks = [];

// Spark particles
class Spark {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 4;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.life = 1.0;
    this.decay = 0.02 + Math.random() * 0.03;
    this.size = 1 + Math.random() * 2;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.life;
    ctx.fillStyle = LIGHTNING_COLOR;
    ctx.shadowColor = LIGHTNING_COLOR;
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Generate continuous lightning from coil centers to mouse
let sparkTimer = 0;
function animateLightning() {
  ctx.clearRect(0, 0, width, height);

  // Source center representing the emitter
  coilSource.x = width / 2;
  coilSource.y = height * 0.45;

  // Draw central emitter node (a small glowing tech orbit)
  ctx.save();
  ctx.shadowColor = LIGHTNING_COLOR;
  ctx.shadowBlur = 25;
  ctx.fillStyle = '#1e1b4b';
  ctx.strokeStyle = LIGHTNING_COLOR;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(coilSource.x, coilSource.y, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  
  // Inner core
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(coilSource.x, coilSource.y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Create sparks at emitter
  if (Math.random() < 0.3) {
    sparks.push(new Spark(coilSource.x, coilSource.y));
  }

  // Create random small electric arcs around emitter
  if (Math.random() < 0.08) {
    const angle = Math.random() * Math.PI * 2;
    const len = 30 + Math.random() * 70;
    const tx = coilSource.x + Math.cos(angle) * len;
    const ty = coilSource.y + Math.sin(angle) * len;
    activeBolts.push(new LightningBolt(coilSource.x, coilSource.y, tx, ty, 0.4));
  }

  // Mouse lightning integration
  if (mouse.active) {
    // Spark particles at mouse position
    if (Math.random() < 0.5) {
      sparks.push(new Spark(mouse.x, mouse.y));
    }
    
    // Spark electrical arc to mouse pointer
    if (Math.random() < 0.15) {
      activeBolts.push(new LightningBolt(coilSource.x, coilSource.y, mouse.x, mouse.y, 0.8));
    }
  }

  // Update and draw bolts
  activeBolts = activeBolts.filter(bolt => {
    bolt.update();
    bolt.draw(ctx);
    return bolt.life > 0;
  });

  // Update and draw sparks
  sparks = sparks.filter(spark => {
    spark.update();
    spark.draw(ctx);
    return spark.life > 0;
  });

  requestAnimationFrame(animateLightning);
}

// Click to release super-bolt
heroSection.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const clickY = e.clientY - rect.top;
  
  // High intensity bolt
  activeBolts.push(new LightningBolt(coilSource.x, coilSource.y, clickX, clickY, 1.5));
  
  // Explode particles at click location
  for (let i = 0; i < 25; i++) {
    sparks.push(new Spark(clickX, clickY));
  }
});

// Run animation
animateLightning();


// --- INTERACTIVE AC/DC SIMULATOR ---
const waveCanvas = document.getElementById('wave-canvas');
const wCtx = waveCanvas.getContext('2d');

let wWidth = waveCanvas.width = waveCanvas.offsetWidth;
let wHeight = waveCanvas.height = waveCanvas.offsetHeight;

window.addEventListener('resize', () => {
  if (waveCanvas) {
    wWidth = waveCanvas.width = waveCanvas.offsetWidth;
    wHeight = waveCanvas.height = waveCanvas.offsetHeight;
  }
});

// Control Elements
const acToggle = document.getElementById('btn-ac');
const dcToggle = document.getElementById('btn-dc');
const freqSlider = document.getElementById('slider-freq');
const voltSlider = document.getElementById('slider-volt');
const freqVal = document.getElementById('freq-val');
const voltVal = document.getElementById('volt-val');
const bulbGlow = document.getElementById('bulb-glow');
const currentTypeLabel = document.getElementById('current-type-label');

let currentMode = 'AC'; // AC or DC
let frequency = DEFAULT_FREQUENCY; // Hz
let voltage = 120; // V
let timeOffset = 0;

// Setup Event Listeners
if (acToggle && dcToggle) {
  acToggle.addEventListener('click', () => {
    currentMode = 'AC';
    acToggle.classList.add('active');
    dcToggle.classList.remove('active');
    freqSlider.disabled = false;
    freqSlider.parentElement.style.opacity = '1';
    currentTypeLabel.innerText = "Alternating Current (AC)";
  });

  dcToggle.addEventListener('click', () => {
    currentMode = 'DC';
    dcToggle.classList.add('active');
    acToggle.classList.remove('active');
    freqSlider.disabled = true;
    freqSlider.parentElement.style.opacity = '0.4';
    currentTypeLabel.innerText = "Direct Current (DC)";
  });
}

if (freqSlider) {
  freqSlider.addEventListener('input', (e) => {
    frequency = parseInt(e.target.value);
    freqVal.innerText = frequency + " Hz";
  });
}

if (voltSlider) {
  voltSlider.addEventListener('input', (e) => {
    voltage = parseInt(e.target.value);
    voltVal.innerText = voltage + " V";
  });
}

// Simulated wire path (electrons flow along this)
const electrons = [];
const numElectrons = 35;
for (let i = 0; i < numElectrons; i++) {
  electrons.push({
    progress: i / numElectrons,
  });
}

function animateSimulator() {
  wCtx.clearRect(0, 0, wWidth, wHeight);

  const centerY = wHeight / 2;
  const paddingX = 40;
  const waveLength = wWidth - paddingX * 2;

  // 1. Draw Wave Graph Reference Lines
  wCtx.save();
  wCtx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  wCtx.lineWidth = 1;
  wCtx.setLineDash([5, 5]);
  wCtx.beginPath();
  wCtx.moveTo(paddingX, centerY);
  wCtx.lineTo(wWidth - paddingX, centerY);
  wCtx.stroke();
  wCtx.restore();

  // Draw actual electric wave line
  wCtx.save();
  wCtx.beginPath();
  wCtx.strokeStyle = currentMode === 'AC' ? LIGHTNING_COLOR : ACCENT_COLOR;
  wCtx.lineWidth = 3;
  wCtx.shadowColor = currentMode === 'AC' ? LIGHTNING_COLOR : ACCENT_COLOR;
  wCtx.shadowBlur = 10;

  timeOffset += (currentMode === 'AC' ? frequency * 0.005 : 0.05);

  const amplitude = (voltage / 240) * (wHeight * 0.35);

  if (currentMode === 'AC') {
    for (let x = paddingX; x <= wWidth - paddingX; x++) {
      const relativeX = (x - paddingX) / waveLength;
      const angle = relativeX * Math.PI * 4 - timeOffset;
      const y = centerY + Math.sin(angle) * amplitude;
      if (x === paddingX) {
        wCtx.moveTo(x, y);
      } else {
        wCtx.lineTo(x, y);
      }
    }
  } else {
    const y = centerY - amplitude;
    wCtx.moveTo(paddingX, y);
    wCtx.lineTo(wWidth - paddingX, y);
  }
  wCtx.stroke();
  wCtx.restore();

  // 2. Draw Electrons flowing along wire
  const wireY = wHeight - 25;
  wCtx.save();
  wCtx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  wCtx.lineWidth = 6;
  wCtx.beginPath();
  wCtx.moveTo(paddingX, wireY);
  wCtx.lineTo(wWidth - paddingX, wireY);
  wCtx.stroke();
  wCtx.restore();

  electrons.forEach(e => {
    let flowSpeed = 0;
    if (voltage > 0) {
      if (currentMode === 'AC') {
        const currentPhase = Math.sin(timeOffset);
        flowSpeed = currentPhase * (voltage / 240) * 0.015;
      } else {
        flowSpeed = (voltage / 240) * 0.008;
      }
    }
    
    e.progress += flowSpeed;
    if (e.progress > 1) e.progress -= 1;
    if (e.progress < 0) e.progress += 1;

    const electronX = paddingX + e.progress * waveLength;
    
    wCtx.save();
    wCtx.fillStyle = '#ffffff';
    wCtx.shadowBlur = 8;
    wCtx.shadowColor = '#ffffff';
    wCtx.beginPath();
    wCtx.arc(electronX, wireY, 4, 0, Math.PI * 2);
    wCtx.fill();
    wCtx.restore();
  });

  // 3. Compute Power and light up Bulb glow
  let power = 0;
  if (currentMode === 'AC') {
    const currentSine = Math.sin(timeOffset * 2);
    const basePower = (voltage / 240) * (voltage / 240);
    const flickerAmp = frequency < 15 ? (1 - frequency / 15) * 0.4 : 0;
    power = basePower * (1 + currentSine * flickerAmp);
  } else {
    power = (voltage / 240) * (voltage / 240);
  }

  power = Math.max(0, Math.min(1.2, power));

  const opacity = power.toFixed(2);
  const glowRadius = Math.round(power * 35);
  
  if (bulbGlow) {
    bulbGlow.style.opacity = opacity;
    bulbGlow.style.filter = `drop-shadow(0px 0px ${glowRadius}px #facc15)`;
  }

  requestAnimationFrame(animateSimulator);
}

// Start Simulator
animateSimulator();

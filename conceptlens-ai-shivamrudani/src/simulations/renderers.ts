import {
  computeFusionState,
  computePendulumState,
  computeProjectileMetrics,
  computeProjectilePosition,
  computeRiemannSum,
  computeThinLens,
  computeWaveMetrics,
  generateBubbleSortFrames,
  generateQuickSortFrames,
  generateSearchTrace,
  INITIAL_SORT_DATA,
  RIEMANN_A,
  RIEMANN_B,
  riemannFn,
  SEARCH_ARRAY,
} from './math';

const BG_CANVAS = '#060A13';
const GRID_LINE = 'rgba(148, 163, 184, 0.08)';
const AXIS_LINE = 'rgba(148, 163, 184, 0.28)';
const CYAN = '#38BDF8';
const VIOLET = '#818CF8';
const EMERALD = '#34D399';
const AMBER = '#FBBF24';
const ROSE = '#FB7185';
const TEXT_MUTED = '#94A3B8';
const TEXT_BRIGHT = '#F1F5F9';

export interface SimParams {
  // Projectile
  angle: number;
  velocity: number;
  // Riemann
  rectangles: number;
  // Search
  searchTarget: number;
  // Fusion
  plasmaTemp: number;
  plasmaDensity: number;
  // Lens
  focalLength: number;
  objectDistance: number;
  // Wave
  phaseDeg: number;
  frequency: number;
  // Pendulum
  pendulumLength: number;
  gravity: number;
  // Sorting
  sortSpeed: number;
  sortSeed: number;
  // Newton's Laws
  appliedForce: number;
  mass: number;
  frictionCoeff: number;
  // Ohm's Law
  voltage: number;
  resistance: number;
  // Electromagnetic Induction
  fieldStrength: number;
  coilTurns: number;
  magnetSpeed: number;
  // Reaction Rates
  reactionTemp: number;
  initialConc: number;
  catalystActive: boolean;
  // Probability
  probN: number;
  probP: number;
}

export const DEFAULT_SIM_PARAMS: SimParams = {
  angle: 45,
  velocity: 26,
  rectangles: 8,
  searchTarget: 84,
  plasmaTemp: 135,
  plasmaDensity: 1.9,
  focalLength: 10,
  objectDistance: 22,
  phaseDeg: 30,
  frequency: 1.6,
  pendulumLength: 1.4,
  gravity: 9.81,
  sortSpeed: 2,
  sortSeed: 0,
  appliedForce: 28,
  mass: 4.0,
  frictionCoeff: 0.15,
  voltage: 12,
  resistance: 10,
  fieldStrength: 0.8,
  coilTurns: 60,
  magnetSpeed: 0.7,
  reactionTemp: 35,
  initialConc: 1.6,
  catalystActive: false,
  probN: 12,
  probP: 0.5,
};

function clearStage(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = BG_CANVAS;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient radial glow at top-center
  const grad = ctx.createRadialGradient(w * 0.5, 0, 10, w * 0.5, h * 0.4, w * 0.75);
  grad.addColorStop(0, 'rgba(56, 189, 248, 0.06)');
  grad.addColorStop(0.6, 'rgba(129, 140, 248, 0.03)');
  grad.addColorStop(1, 'rgba(6, 10, 19, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawSubtleGrid(ctx: CanvasRenderingContext2D, w: number, h: number, step = 28) {
  ctx.save();
  ctx.strokeStyle = GRID_LINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < w; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = step; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 1. Projectile Motion Renderer
// ---------------------------------------------------------------------------
export function renderProjectile(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearStage(ctx, w, h);
  drawSubtleGrid(ctx, w, h, 30);

  const metrics = computeProjectileMetrics(params.angle, params.velocity);
  const padL = 34;
  const padR = 20;
  const padT = 26;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  // Dynamic world bounds with breathing room
  const maxWorldX = Math.max(45, metrics.range * 1.15);
  const maxWorldY = Math.max(22, metrics.maxHeight * 1.28);

  const toX = (wx: number) => padL + (wx / maxWorldX) * plotW;
  const toY = (wy: number) => padT + plotH - (wy / maxWorldY) * plotH;

  // Ground line & vertical axis
  ctx.strokeStyle = AXIS_LINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + plotH);
  ctx.lineTo(w - padR, padT + plotH);
  ctx.stroke();

  // Dashed full trajectory preview
  ctx.save();
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.35)';
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const samples = 72;
  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * metrics.flightTime;
    const p = computeProjectilePosition(params.angle, params.velocity, t);
    const px = toX(p.x);
    const py = toY(p.y);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();

  // Animated progress t within flight loop (+0.55s pause at landing)
  const loopDur = Math.max(1.2, metrics.flightTime) + 0.65;
  const localT = Math.min(metrics.flightTime, elapsedSec % loopDur);
  const curPos = computeProjectilePosition(params.angle, params.velocity, localT);

  // Glowing traveled arc
  ctx.save();
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 2.6;
  ctx.shadowColor = CYAN;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  const activeSamples = 60;
  for (let i = 0; i <= activeSamples; i++) {
    const t = (i / activeSamples) * localT;
    const p = computeProjectilePosition(params.angle, params.velocity, t);
    const px = toX(p.x);
    const py = toY(p.y);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();

  // Launch angle indicator arc
  const originX = toX(0);
  const originY = toY(0);
  const rad = (params.angle * Math.PI) / 180;
  ctx.save();
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(originX, originY, 24, -rad, 0);
  ctx.stroke();
  ctx.fillStyle = AMBER;
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText(`${params.angle}°`, originX + 28, originY - 8);
  ctx.restore();

  // Peak height guide marker
  const apexX = toX(metrics.range / 2);
  const apexY = toY(metrics.maxHeight);
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(apexX, apexY);
  ctx.lineTo(apexX, originY);
  ctx.stroke();
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`H=${metrics.maxHeight.toFixed(1)}m`, apexX, Math.max(14, apexY - 8));
  ctx.restore();

  // Range marker at landing
  const landX = toX(metrics.range);
  ctx.save();
  ctx.fillStyle = VIOLET;
  ctx.beginPath();
  ctx.arc(landX, originY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  const rLabelX = Math.min(w - 46, Math.max(padL + 36, landX));
  ctx.lineWidth = 3;
  ctx.strokeStyle = BG_CANVAS;
  ctx.strokeText(`R=${metrics.range.toFixed(1)}m`, rLabelX, originY - 10);
  ctx.fillText(`R=${metrics.range.toFixed(1)}m`, rLabelX, originY - 10);
  ctx.restore();

  // Projectile orb + instantaneous velocity tangent vector
  const bx = toX(curPos.x);
  const by = toY(curPos.y);
  const vx = params.velocity * Math.cos(rad);
  const vy = params.velocity * Math.sin(rad) - 9.81 * localT;
  const speedMag = Math.max(0.01, Math.hypot(vx, vy));
  const vecLen = Math.min(34, 14 + speedMag * 0.45);
  const ux = (vx / speedMag) * vecLen;
  const uy = -(vy / speedMag) * vecLen;
  ctx.save();
  ctx.strokeStyle = EMERALD;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx + ux, by + uy);
  ctx.stroke();
  const headAngle = Math.atan2(uy, ux);
  ctx.fillStyle = EMERALD;
  ctx.beginPath();
  ctx.moveTo(bx + ux, by + uy);
  ctx.lineTo(bx + ux - 6 * Math.cos(headAngle - 0.45), by + uy - 6 * Math.sin(headAngle - 0.45));
  ctx.lineTo(bx + ux - 6 * Math.cos(headAngle + 0.45), by + uy - 6 * Math.sin(headAngle + 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.shadowColor = CYAN;
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#E0F2FE';
  ctx.beginPath();
  ctx.arc(bx, by, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Axis labels
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('y (m)', 8, 16);
  ctx.textAlign = 'right';
  ctx.fillText('x (m)', w - 8, originY + 18);
}

// ---------------------------------------------------------------------------
// 2. Riemann Sums Renderer
// ---------------------------------------------------------------------------
export function renderRiemann(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearStage(ctx, w, h);
  drawSubtleGrid(ctx, w, h, 28);

  const res = computeRiemannSum(params.rectangles, RIEMANN_A, RIEMANN_B, 'midpoint');
  const padL = 36;
  const padR = 18;
  const padT = 28;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxY = 6.8;
  const toX = (x: number) => padL + ((x - RIEMANN_A) / (RIEMANN_B - RIEMANN_A)) * plotW;
  const toY = (y: number) => padT + plotH - (y / maxY) * plotH;

  // Sweeping highlight index when playing
  const highlightIdx = Math.floor(elapsedSec * 2.8) % res.rectangles.length;

  // Draw Riemann rectangles
  res.rectangles.forEach((rect, idx) => {
    const x1 = toX(rect.x);
    const x2 = toX(rect.x + rect.width);
    const yTop = toY(rect.height);
    const yBot = toY(0);
    const isActive = idx === highlightIdx;

    ctx.fillStyle = isActive ? 'rgba(56, 189, 248, 0.36)' : 'rgba(56, 189, 248, 0.16)';
    ctx.strokeStyle = isActive ? CYAN : 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = isActive ? 1.6 : 1;
    ctx.fillRect(x1, yTop, Math.max(1, x2 - x1 - 0.5), yBot - yTop);
    ctx.strokeRect(x1, yTop, Math.max(1, x2 - x1 - 0.5), yBot - yTop);

    // Midpoint dot
    if (res.rectangles.length <= 24) {
      const mx = toX(rect.x + rect.width / 2);
      ctx.fillStyle = isActive ? '#FFFFFF' : CYAN;
      ctx.beginPath();
      ctx.arc(mx, yTop, isActive ? 3.2 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Axes
  ctx.strokeStyle = AXIS_LINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, toY(0));
  ctx.lineTo(w - padR, toY(0));
  ctx.stroke();

  // Exact curve f(x) = 0.2x² + 1
  ctx.save();
  ctx.strokeStyle = VIOLET;
  ctx.lineWidth = 2.6;
  ctx.shadowColor = VIOLET;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  for (let i = 0; i <= 80; i++) {
    const x = RIEMANN_A + (i / 80) * (RIEMANN_B - RIEMANN_A);
    const px = toX(x);
    const py = toY(riemannFn(x));
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();

  // X ticks
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  for (let x = 0; x <= 5; x++) {
    const px = toX(x);
    ctx.fillText(String(x), px, toY(0) + 15);
  }
  ctx.textAlign = 'right';
  for (let y = 0; y <= 6; y += 2) {
    ctx.fillText(String(y), padL - 7, toY(y) + 3);
  }

  // Equation pill inside stage top-left
  ctx.fillStyle = VIOLET;
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('f(x) = 0.2x² + 1', padL + 8, padT + 6);
}

// ---------------------------------------------------------------------------
// 3. Binary vs. Linear Search Race Renderer
// ---------------------------------------------------------------------------
export function renderSearchRace(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearStage(ctx, w, h);

  const trace = generateSearchTrace(params.searchTarget);
  const maxSteps = Math.max(trace.linearIndices.length, trace.binarySteps.length);
  // Advance 1 step every 0.45s, hold 1.6s at end, then repeat
  const stepInterval = 0.48;
  const totalDur = maxSteps * stepInterval + 1.8;
  const stepTick = Math.floor((elapsedSec % totalDur) / stepInterval);

  const binStepIdx = Math.min(stepTick, trace.binarySteps.length - 1);
  const linStepIdx = Math.min(stepTick, trace.linearIndices.length - 1);
  const binState = trace.binarySteps[binStepIdx];
  const linCurIdx = trace.linearIndices[linStepIdx];
  const binDone = binState.found && stepTick >= trace.binarySteps.length - 1;
  const linDone = SEARCH_ARRAY[linCurIdx] === params.searchTarget;

  const padX = 14;
  const gap = 3;
  const count = SEARCH_ARRAY.length;
  const boxW = (w - padX * 2 - gap * (count - 1)) / count;
  const boxH = 34;

  // Target header
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`TARGET VALUE: ${params.searchTarget}`, padX, 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = AMBER;
  ctx.fillText(`INDEX [${trace.targetIndex}]`, w - padX, 22);

  // Track 1: Binary Search
  const binY = 58;
  ctx.textAlign = 'left';
  ctx.fillStyle = CYAN;
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Binary Search  O(log n)', padX, binY - 10);
  ctx.textAlign = 'right';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillStyle = binDone ? EMERALD : CYAN;
  ctx.fillText(
    binDone ? `FOUND in ${binStepIdx + 1} steps` : `Step ${binStepIdx + 1}`,
    w - padX,
    binY - 10,
  );

  for (let i = 0; i < count; i++) {
    const x = padX + i * (boxW + gap);
    const inRange = i >= binState.low && i <= binState.high;
    const isMid = i === binState.mid;
    const isTargetFound = isMid && binDone;

    ctx.fillStyle = isTargetFound
      ? 'rgba(52, 211, 153, 0.3)'
      : isMid
        ? 'rgba(56, 189, 248, 0.35)'
        : inRange
          ? 'rgba(56, 189, 248, 0.1)'
          : 'rgba(15, 23, 42, 0.55)';
    ctx.strokeStyle = isTargetFound
      ? EMERALD
      : isMid
        ? CYAN
        : inRange
          ? 'rgba(56, 189, 248, 0.45)'
          : 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = isMid ? 1.8 : 1;

    ctx.beginPath();
    ctx.roundRect(x, binY, boxW, boxH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isTargetFound || isMid ? TEXT_BRIGHT : inRange ? '#CBD5E1' : '#475569';
    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(SEARCH_ARRAY[i]), x + boxW / 2, binY + 21);
  }

  // Track 2: Linear Search
  const linY = 148;
  ctx.textAlign = 'left';
  ctx.fillStyle = VIOLET;
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Linear Search  O(n)', padX, linY - 10);
  ctx.textAlign = 'right';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillStyle = linDone ? EMERALD : VIOLET;
  ctx.fillText(
    linDone ? `FOUND in ${linStepIdx + 1} steps` : `Step ${linStepIdx + 1}`,
    w - padX,
    linY - 10,
  );

  for (let i = 0; i < count; i++) {
    const x = padX + i * (boxW + gap);
    const visited = i < linCurIdx;
    const isCur = i === linCurIdx;
    const isFound = isCur && linDone;

    ctx.fillStyle = isFound
      ? 'rgba(52, 211, 153, 0.3)'
      : isCur
        ? 'rgba(129, 140, 248, 0.36)'
        : visited
          ? 'rgba(129, 140, 248, 0.08)'
          : 'rgba(15, 23, 42, 0.7)';
    ctx.strokeStyle = isFound
      ? EMERALD
      : isCur
        ? VIOLET
        : visited
          ? 'rgba(129, 140, 248, 0.25)'
          : 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = isCur ? 1.8 : 1;

    ctx.beginPath();
    ctx.roundRect(x, linY, boxW, boxH, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isFound || isCur ? TEXT_BRIGHT : visited ? '#64748B' : '#CBD5E1';
    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(SEARCH_ARRAY[i]), x + boxW / 2, linY + 21);
  }

  // Bottom index caption
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '500 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  for (let i = 0; i < count; i += 3) {
    const x = padX + i * (boxW + gap) + boxW / 2;
    ctx.fillText(`[${i}]`, x, linY + boxH + 16);
  }
}

// ---------------------------------------------------------------------------
// 4. Nuclear Fusion (D + T -> He-4 + n) Renderer
// ---------------------------------------------------------------------------
export function renderNuclearFusion(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearStage(ctx, w, h);

  const state = computeFusionState(params.plasmaTemp, params.plasmaDensity);
  const cx = w * 0.5;
  const cy = h * 0.52;
  const coreR = Math.min(w, h) * 0.38;

  // Magnetic confinement plasma glow
  const glowAlpha = Math.min(0.42, 0.08 + (params.plasmaTemp / 220) * 0.28);
  const plasmaGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreR * 1.25);
  plasmaGrad.addColorStop(
    0,
    state.thresholdReached
      ? `rgba(56, 189, 248, ${glowAlpha + 0.18})`
      : `rgba(129, 140, 248, ${glowAlpha})`,
  );
  plasmaGrad.addColorStop(0.6, `rgba(129, 140, 248, ${glowAlpha * 0.45})`);
  plasmaGrad.addColorStop(1, 'rgba(6, 10, 19, 0)');
  ctx.fillStyle = plasmaGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, coreR * 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Rotating magnetic field rings
  for (let r = 0; r < 3; r++) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(elapsedSec * (0.35 + r * 0.2) * (r % 2 === 0 ? 1 : -1));
    ctx.strokeStyle =
      r === 0
        ? 'rgba(56, 189, 248, 0.32)'
        : r === 1
          ? 'rgba(129, 140, 248, 0.25)'
          : 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.ellipse(0, 0, coreR * (0.72 + r * 0.16), coreR * (0.48 + r * 0.12), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Ambient plasma spark particles scaling with density
  const particleCount = Math.round(8 + params.plasmaDensity * 10);
  for (let i = 0; i < particleCount; i++) {
    const angle = elapsedSec * (1.1 + (i % 5) * 0.35) + i * 2.39996;
    const rad = coreR * (0.3 + ((i * 37) % 70) / 100);
    const px = cx + Math.cos(angle) * rad;
    const py = cy + Math.sin(angle) * rad * 0.72;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(129, 140, 248, 0.55)';
    ctx.beginPath();
    ctx.arc(px, py, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Collision cycle: 0 -> 0.5 approach, 0.5 -> 1.0 post-collision (fuse or bounce)
  const cycleSpeed = 0.55 + (params.plasmaTemp / 200) * 0.85;
  const phase = (elapsedSec * cycleSpeed) % 1;

  const drawNucleonCluster = (
    x: number,
    y: number,
    protons: number,
    neutrons: number,
    label: string,
    accent: string,
  ) => {
    const total = protons + neutrons;
    const offsets =
      total === 1
        ? [[0, 0]]
        : total === 2
          ? [[-4, 0], [4, 0]]
          : total === 3
            ? [[-4, 3], [4, 3], [0, -4]]
            : [[-4, -3], [4, -3], [-4, 4], [4, 4]];

    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 10;
    offsets.forEach(([ox, oy], idx) => {
      const isProton = idx < protons;
      ctx.fillStyle = isProton ? accent : '#CBD5E1';
      ctx.beginPath();
      ctx.arc(x + ox, y + oy, 4.4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;
    ctx.fillStyle = TEXT_BRIGHT;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y - 13);
    ctx.restore();
  };

  if (phase < 0.5) {
    // Approach phase: Deuterium from left, Tritium from right
    const p = phase / 0.5;
    const eased = 1 - Math.pow(1 - p, 2);
    const minDist = state.thresholdReached ? 4 : 26; // bounce apart if below threshold
    const sep = (1 - eased) * (w * 0.34) + minDist;
    const jitter = Math.sin(elapsedSec * 20) * (params.plasmaTemp / 180) * 2;

    drawNucleonCluster(cx - sep, cy + jitter, 1, 1, '²H (D)', CYAN);
    drawNucleonCluster(cx + sep, cy - jitter, 1, 2, '³H (T)', VIOLET);
  } else {
    const post = (phase - 0.5) / 0.5;
    if (state.thresholdReached) {
      // Glowing energy flash expanding from core
      const flashAlpha = Math.max(0, 1 - post * 1.45);
      if (flashAlpha > 0) {
        const flashR = 14 + post * coreR * 1.1;
        const fGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, flashR);
        fGrad.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha})`);
        fGrad.addColorStop(0.4, `rgba(56, 189, 248, ${flashAlpha * 0.85})`);
        fGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = fGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, flashR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(251, 191, 36, ${flashAlpha})`;
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('+17.6 MeV', cx, cy - 26 - post * 14);
      }

      // Helium-4 drifting left-up & high-energy Neutron shooting right-down
      const heX = cx - post * (w * 0.25);
      const heY = cy - post * 28;
      const nX = cx + post * (w * 0.38);
      const nY = cy + post * 22;

      // Fast neutron trail
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nX, nY);
      ctx.stroke();
      ctx.restore();

      drawNucleonCluster(heX, heY, 2, 2, '⁴He', AMBER);
      drawNucleonCluster(nX, nY, 0, 1, 'n (14.1 MeV)', CYAN);
    } else {
      // Coulomb repulsion bounce apart
      const sep = 26 + post * (w * 0.28);
      drawNucleonCluster(cx - sep, cy - post * 12, 1, 1, '²H', CYAN);
      drawNucleonCluster(cx + sep, cy + post * 12, 1, 2, '³H', VIOLET);

      ctx.fillStyle = 'rgba(251, 113, 133, 0.9)';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('Coulomb Repulsion — Raise T / Density', cx, h - 14);
    }
  }

  // Top status caption & compact Lawson ignition gauge
  ctx.fillStyle = state.thresholdReached ? EMERALD : AMBER;
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(state.thresholdReached ? 'IGNITION REACHED' : 'SUB-THRESHOLD', 14, 20);

  const gaugeW = 86;
  const gaugeH = 6;
  const gaugeX = w - gaugeW - 14;
  const gaugeY = 14;
  const fillRatio = Math.min(1, Math.max(0, state.ignitionRatio));
  ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.fillRect(gaugeX, gaugeY, gaugeW, gaugeH);
  ctx.fillStyle = state.thresholdReached ? EMERALD : CYAN;
  ctx.fillRect(gaugeX, gaugeY, gaugeW * fillRatio, gaugeH);
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '500 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`Lawson ${(state.ignitionRatio * 100).toFixed(0)}%`, w - 14, 31);
}

// ---------------------------------------------------------------------------
// 5. Thin Lens Formula (Optical Bench + 3-Ray Diagram) Renderer
// ---------------------------------------------------------------------------
export function renderThinLens(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearStage(ctx, w, h);
  drawSubtleGrid(ctx, w, h, 26);

  const optics = computeThinLens(params.focalLength, params.objectDistance);
  const cx = w * 0.5;
  const cy = h * 0.54;
  // Scale: 1 cm = 4.2 px (fits u up to 40 cm cleanly)
  const scale = Math.min(w / 88, 4.6);
  const objH = 38;

  const toX = (cm: number) => cx + cm * scale;
  const toY = (pxUp: number) => cy - pxUp;

  // Principal axis
  ctx.strokeStyle = AXIS_LINE;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(10, cy);
  ctx.lineTo(w - 10, cy);
  ctx.stroke();

  // Focal markers F1, F2, 2F1, 2F2
  const marks = [
    { cm: -params.focalLength, label: 'F₁' },
    { cm: params.focalLength, label: 'F₂' },
    { cm: -params.focalLength * 2, label: '2F₁' },
    { cm: params.focalLength * 2, label: '2F₂' },
  ];
  marks.forEach((m) => {
    const mx = toX(m.cm);
    if (mx > 12 && mx < w - 12) {
      ctx.fillStyle = AMBER;
      ctx.beginPath();
      ctx.arc(mx, cy, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = TEXT_MUTED;
      ctx.font = '600 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(m.label, mx, cy + 15);
    }
  });

  // Biconvex Glass Lens at x = cx
  const lensH = h * 0.4;
  ctx.save();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx, cy - lensH);
  ctx.quadraticCurveTo(cx + 14, cy, cx, cy + lensH);
  ctx.quadraticCurveTo(cx - 14, cy, cx, cy - lensH);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Object arrow at u (< 0)
  const objX = toX(optics.u);
  const objTipY = toY(objH);

  const drawArrow = (
    x: number,
    yBase: number,
    yTip: number,
    color: string,
    label: string,
    dashed = false,
  ) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.6;
    if (dashed) ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x, yBase);
    ctx.lineTo(x, yTip);
    ctx.stroke();
    ctx.setLineDash([]);

    const dir = yTip < yBase ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(x, yTip);
    ctx.lineTo(x - 5, yTip - dir * 8);
    ctx.lineTo(x + 5, yTip - dir * 8);
    ctx.closePath();
    ctx.fill();

    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    const labelY = dir < 0 ? yTip - 8 : yTip + 14;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = BG_CANVAS;
    ctx.strokeText(label, x, labelY);
    ctx.fillText(label, x, labelY);
    ctx.restore();
  };

  drawArrow(objX, cy, objTipY, CYAN, 'Obj');

  const f1X = toX(-params.focalLength);
  const f2X = toX(params.focalLength);

  // Clamp image height for safe drawing
  const imgX = optics.v !== null ? toX(optics.v) : null;
  const imgH = optics.magnification !== null ? objH * optics.magnification : null;
  const imgTipY = imgH !== null ? toY(imgH) : null;

  // Ray 1: Parallel to axis from object tip -> lens -> through F2
  ctx.save();
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(objX, objTipY);
  ctx.lineTo(cx, objTipY);
  // Slope after lens goes from (cx, objTipY) through (f2X, cy)
  const slope1 = (cy - objTipY) / (f2X - cx);
  const rightEdgeX = w - 10;
  ctx.lineTo(rightEdgeX, objTipY + slope1 * (rightEdgeX - cx));
  ctx.stroke();

  // Ray 2: Straight through optical center (cx, cy)
  ctx.strokeStyle = VIOLET;
  ctx.beginPath();
  ctx.moveTo(objX, objTipY);
  const slope2 = (cy - objTipY) / (cx - objX);
  ctx.lineTo(rightEdgeX, cy + slope2 * (rightEdgeX - cx));
  ctx.stroke();

  // Ray 3: Through F1 -> hits lens -> emerges parallel
  ctx.strokeStyle = AMBER;
  const dxToF1 = f1X - objX;
  if (Math.abs(dxToF1) > 1) {
    const slope3 = (cy - objTipY) / dxToF1;
    const lensHitY = objTipY + slope3 * (cx - objX);
    if (lensHitY > 8 && lensHitY < h - 8) {
      ctx.beginPath();
      ctx.moveTo(objX, objTipY);
      ctx.lineTo(cx, lensHitY);
      ctx.lineTo(rightEdgeX, lensHitY);
      ctx.stroke();

      // Virtual backward extension for Ray 3 if virtual
      if (optics.v !== null && optics.v < 0 && imgX !== null && imgTipY !== null) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.beginPath();
        ctx.moveTo(cx, lensHitY);
        ctx.lineTo(Math.max(10, imgX), lensHitY);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Virtual backward dashed extensions for Rays 1 & 2 when v < 0
  if (optics.v !== null && optics.v < 0 && imgX !== null && imgTipY !== null) {
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.beginPath();
    ctx.moveTo(cx, objTipY);
    ctx.lineTo(imgX, imgTipY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(129, 140, 248, 0.45)';
    ctx.beginPath();
    ctx.moveTo(objX, objTipY);
    ctx.lineTo(imgX, imgTipY);
    ctx.stroke();
  }
  ctx.restore();

  // Draw animated photon pulses gliding along Ray 1
  const pulseP = (elapsedSec * 0.55) % 1;
  const seg1Len = cx - objX;
  const seg2Len = rightEdgeX - cx;
  const totalLen = seg1Len + seg2Len;
  const dist = pulseP * totalLen;
  const px = dist <= seg1Len ? objX + dist : cx + (dist - seg1Len);
  const py = dist <= seg1Len ? objTipY : objTipY + slope1 * (dist - seg1Len);
  if (py > 6 && py < h - 6) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = CYAN;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Draw formed Image arrow
  if (imgX !== null && imgTipY !== null && imgX > 10 && imgX < w - 10) {
    const clampedTipY = Math.max(18, Math.min(h - 18, imgTipY));
    const isVirtual = (optics.v ?? 0) < 0;
    drawArrow(
      imgX,
      cy,
      clampedTipY,
      isVirtual ? VIOLET : EMERALD,
      isVirtual ? 'Virtual' : 'Image',
      isVirtual,
    );
  }

  // Top-left label
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(optics.imageType.toUpperCase(), 12, 18);
}

// ---------------------------------------------------------------------------
// 6. Wave Interference Renderer
// ---------------------------------------------------------------------------
export function renderWaveInterference(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearStage(ctx, w, h);
  drawSubtleGrid(ctx, w, h, 28);

  const metrics = computeWaveMetrics(params.phaseDeg, params.frequency);
  const midY = h * 0.54;
  const amp = h * 0.19;
  const padX = 14;
  const plotW = w - padX * 2;
  const omega = params.frequency * Math.PI * 1.4;
  const k = (params.frequency * Math.PI * 2.2) / plotW;

  // Equilibrium centerline
  ctx.strokeStyle = AXIS_LINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(padX, midY);
  ctx.lineTo(w - padX, midY);
  ctx.stroke();

  const drawWave = (
    fn: (x: number) => number,
    color: string,
    lineWidth: number,
    glow = false,
  ) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const px = padX + (i / steps) * plotW;
      const py = midY - fn(px - padX) * amp;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Wave 1 (cyan translucent)
  drawWave((x) => Math.sin(k * x - omega * elapsedSec), 'rgba(56, 189, 248, 0.45)', 1.5);
  // Wave 2 (violet translucent, shifted by phaseRad)
  drawWave(
    (x) => Math.sin(k * x - omega * elapsedSec + metrics.phaseRad),
    'rgba(129, 140, 248, 0.5)',
    1.5,
  );
  // Resultant superposition wave y1 + y2
  const resColor =
    metrics.interferenceType === 'Constructive'
      ? CYAN
      : metrics.interferenceType === 'Destructive'
        ? ROSE
        : EMERALD;
  drawWave(
    (x) =>
      Math.sin(k * x - omega * elapsedSec) +
      Math.sin(k * x - omega * elapsedSec + metrics.phaseRad),
    resColor,
    2.8,
    true,
  );

  // Clean inline legend at top
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.fillText('— y₁', 14, 18);
  ctx.fillStyle = 'rgba(129, 140, 248, 0.9)';
  ctx.fillText('— y₂', 56, 18);
  ctx.fillStyle = resColor;
  ctx.fillText(`━ y₁+y₂ (${metrics.interferenceType})`, 98, 18);
}

// ---------------------------------------------------------------------------
// 7. Pendulum Energy Renderer (Swinging Pendulum + Live KE/PE Bar Meters)
// ---------------------------------------------------------------------------
export function renderPendulumEnergy(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearStage(ctx, w, h);

  const state = computePendulumState(params.pendulumLength, params.gravity, elapsedSec);

  // Left side: Pendulum swing
  const pivotX = w * 0.34;
  const pivotY = 26;
  const maxRodPx = h - 62;
  const rodPx = 62 + ((params.pendulumLength - 0.5) / 2.0) * (maxRodPx - 62);

  // Subtle vertical equilibrium line & arc guide
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(pivotX, pivotY + rodPx + 14);
  ctx.stroke();

  const maxRad = (42 * Math.PI) / 180;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, rodPx, Math.PI / 2 - maxRad, Math.PI / 2 + maxRad);
  ctx.stroke();
  ctx.restore();

  // Pivot mount
  ctx.fillStyle = '#334155';
  ctx.fillRect(pivotX - 24, pivotY - 4, 48, 5);
  ctx.fillStyle = CYAN;
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, 4, 0, Math.PI * 2);
  ctx.fill();

  const bobX = pivotX + Math.sin(state.theta) * rodPx;
  const bobY = pivotY + Math.cos(state.theta) * rodPx;

  // Rod
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pivotX, pivotY);
  ctx.lineTo(bobX, bobY);
  ctx.stroke();

  // Glowing Bob (blends cyan at peak KE, violet at peak PE)
  const bobColor = state.kePercent >= state.pePercent ? CYAN : VIOLET;
  ctx.save();
  ctx.shadowColor = bobColor;
  ctx.shadowBlur = 16;
  ctx.fillStyle = bobColor;
  ctx.beginPath();
  ctx.arc(bobX, bobY, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#E0F2FE';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Right side: Synced KE vs PE Bar Meters
  const dividerX = w * 0.65;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(dividerX, 14);
  ctx.lineTo(dividerX, h - 14);
  ctx.stroke();

  const barBaseY = h - 34;
  const barMaxH = h - 78;
  const barW = 28;
  const keX = dividerX + 20;
  const peX = dividerX + 66;

  // Total Energy dashed ceiling
  const topLineY = barBaseY - barMaxH;
  ctx.save();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(dividerX + 10, topLineY);
  ctx.lineTo(w - 10, topLineY);
  ctx.stroke();
  ctx.fillStyle = EMERALD;
  ctx.font = '600 9px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`E_tot ${state.totalEnergy.toFixed(1)}J`, w - 12, topLineY - 5);
  ctx.restore();

  // Bar tracks
  ctx.fillStyle = 'rgba(30, 41, 59, 0.65)';
  ctx.beginPath();
  ctx.roundRect(keX, topLineY, barW, barMaxH, 6);
  ctx.roundRect(peX, topLineY, barW, barMaxH, 6);
  ctx.fill();

  // KE bar (cyan)
  const keH = (state.kePercent / 100) * barMaxH;
  ctx.fillStyle = CYAN;
  ctx.beginPath();
  ctx.roundRect(keX, barBaseY - keH, barW, Math.max(2, keH), 6);
  ctx.fill();

  // PE bar (violet)
  const peH = (state.pePercent / 100) * barMaxH;
  ctx.fillStyle = VIOLET;
  ctx.beginPath();
  ctx.roundRect(peX, barBaseY - peH, barW, Math.max(2, peH), 6);
  ctx.fill();

  // Bar labels & live %
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = CYAN;
  ctx.fillText('KE', keX + barW / 2, barBaseY + 14);
  ctx.fillText(`${Math.round(state.kePercent)}%`, keX + barW / 2, barBaseY + 26);

  ctx.fillStyle = VIOLET;
  ctx.fillText('PE', peX + barW / 2, barBaseY + 14);
  ctx.fillText(`${Math.round(state.pePercent)}%`, peX + barW / 2, barBaseY + 26);
}

// ---------------------------------------------------------------------------
// 8. Sorting Race (Bubble Sort vs Quick Sort) Renderer
// ---------------------------------------------------------------------------
const cachedBubbleFrames = generateBubbleSortFrames(INITIAL_SORT_DATA);
const cachedQuickFrames = generateQuickSortFrames(INITIAL_SORT_DATA);

export function getSortingStats(elapsedSec: number, speed: number) {
  const fps = 3 + speed * 3.5;
  const maxFrames = Math.max(cachedBubbleFrames.length, cachedQuickFrames.length);
  const holdFrames = Math.round(fps * 1.8);
  const tick = Math.floor(elapsedSec * fps) % (maxFrames + holdFrames);
  const bubbleFrame = cachedBubbleFrames[Math.min(tick, cachedBubbleFrames.length - 1)];
  const quickFrame = cachedQuickFrames[Math.min(tick, cachedQuickFrames.length - 1)];
  return { bubbleFrame, quickFrame };
}

export function renderSortingRace(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearStage(ctx, w, h);

  const { bubbleFrame, quickFrame } = getSortingStats(elapsedSec, params.sortSpeed);
  const midX = w * 0.5;

  // Vertical split divider
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(midX, 12);
  ctx.lineTo(midX, h - 12);
  ctx.stroke();

  const drawPanel = (
    frame: typeof bubbleFrame,
    startX: number,
    panelW: number,
    title: string,
    accent: string,
  ) => {
    const padX = 12;
    const topY = 44;
    const botY = h - 18;
    const chartH = botY - topY;
    const count = frame.values.length;
    const gap = 3;
    const barW = (panelW - padX * 2 - gap * (count - 1)) / count;

    // Header
    ctx.textAlign = 'left';
    ctx.fillStyle = frame.done ? EMERALD : accent;
    ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, startX + padX, 20);

    ctx.textAlign = 'right';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillStyle = frame.done ? EMERALD : TEXT_MUTED;
    ctx.fillText(
      frame.done ? `DONE (${frame.comparisons})` : `Cmp: ${frame.comparisons}`,
      startX + panelW - padX,
      20,
    );

    // Bars
    for (let i = 0; i < count; i++) {
      const val = frame.values[i];
      const barH = (val / 100) * chartH;
      const x = startX + padX + i * (barW + gap);
      const y = botY - barH;
      const isCmp =
        frame.comparing !== null && (frame.comparing[0] === i || frame.comparing[1] === i);

      ctx.fillStyle = frame.done
        ? EMERALD
        : isCmp
          ? frame.swapped
            ? AMBER
            : '#FFFFFF'
          : accent;

      ctx.beginPath();
      ctx.roundRect(x, y, Math.max(2, barW), barH, [3, 3, 0, 0]);
      ctx.fill();
    }
  };

  drawPanel(bubbleFrame, 0, midX, 'Bubble Sort', VIOLET);
  drawPanel(quickFrame, midX, midX, 'Quick Sort', CYAN);
}

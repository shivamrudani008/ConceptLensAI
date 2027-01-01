import {
  computeBinomialStats,
  computeInductionState,
  computeNewtonState,
  computeOhmsLaw,
  computeReactionRateState,
} from './math';
import type { SimParams } from './renderers';

const BG_CANVAS = '#060A13';
const GRID_LINE = 'rgba(148, 163, 184, 0.08)';
const AXIS_LINE = 'rgba(148, 163, 184, 0.30)';
const CYAN = '#38BDF8';
const VIOLET = '#818CF8';
const EMERALD = '#34D399';
const AMBER = '#FBBF24';
const ROSE = '#FB7185';
const TEXT_MUTED = '#94A3B8';
const TEXT_BRIGHT = '#F1F5F9';

function clearAndGrid(ctx: CanvasRenderingContext2D, w: number, h: number, step = 28) {
  ctx.fillStyle = BG_CANVAS;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.strokeStyle = GRID_LINE;
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth = 3,
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 4) return;
  const ang = Math.atan2(dy, dx);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  const head = 8;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(ang - 0.45), y2 - head * Math.sin(ang - 0.45));
  ctx.lineTo(x2 - head * Math.cos(ang + 0.45), y2 - head * Math.sin(ang + 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 9. Newton's Laws of Motion (Free-Body Force Vectors + Sliding Crate)
// ---------------------------------------------------------------------------
export function renderNewtonsLaws(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearAndGrid(ctx, w, h, 28);
  const state = computeNewtonState(params.appliedForce, params.mass, params.frictionCoeff, elapsedSec);

  const groundY = h * 0.72;
  // Ground track
  ctx.fillStyle = '#0E1525';
  ctx.fillRect(0, groundY, w, h - groundY);
  ctx.strokeStyle = AXIS_LINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(w, groundY);
  ctx.stroke();

  // Distance tick marks along floor
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '500 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  for (let i = 0; i <= 6; i++) {
    const tx = 36 + (i / 6) * (w - 72);
    ctx.beginPath();
    ctx.moveTo(tx, groundY);
    ctx.lineTo(tx, groundY + 6);
    ctx.stroke();
    ctx.fillText(`${i * 4}m`, tx, groundY + 18);
  }

  // Block position looped smoothly across track based on real kinematics
  const crateSize = Math.min(64, 42 + params.mass * 2.2);
  const trackSpan = Math.max(80, w - crateSize - 110);
  const visualDist = state.moving ? (state.displacement * 14) % trackSpan : 0;
  const cx = 64 + crateSize / 2 + visualDist;
  const cy = groundY - crateSize / 2;

  // Crate body
  ctx.save();
  ctx.fillStyle = state.moving ? 'rgba(56, 189, 248, 0.16)' : 'rgba(148, 163, 184, 0.14)';
  ctx.strokeStyle = state.moving ? CYAN : TEXT_MUTED;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - crateSize / 2, groundY - crateSize, crateSize, crateSize, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = TEXT_BRIGHT;
  ctx.font = '700 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${params.mass.toFixed(1)} kg`, cx, cy);
  ctx.restore();

  // Weight (mg) downward & Normal (N) upward vectors
  const vertLen = Math.min(52, 22 + params.mass * 2.5);
  drawArrow(ctx, cx, groundY - crateSize, cx, groundY - crateSize - vertLen, '#64748B', 2);
  drawArrow(ctx, cx, groundY, cx, Math.min(h - 28, groundY + vertLen * 0.65), '#64748B', 2);
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '500 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`N=${state.normalForce.toFixed(0)}N`, cx + 8, groundY - crateSize - vertLen + 6);

  // Applied force vector (right)
  const fScale = 1.65;
  const appLen = Math.min(110, Math.abs(state.appliedForce) * fScale);
  drawArrow(ctx, cx + crateSize / 2, cy, cx + crateSize / 2 + appLen, cy, CYAN, 3.2);
  ctx.fillStyle = CYAN;
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`F=${state.appliedForce.toFixed(0)}N`, cx + crateSize / 2 + appLen * 0.5, cy - 12);

  // Friction force vector (left)
  if (Math.abs(state.frictionForce) > 0.5) {
    const fricLen = Math.min(100, Math.abs(state.frictionForce) * fScale);
    drawArrow(ctx, cx - crateSize / 2, cy + 8, cx - crateSize / 2 - fricLen, cy + 8, ROSE, 2.8);
    ctx.fillStyle = ROSE;
    ctx.fillText(`f=${Math.abs(state.frictionForce).toFixed(1)}N`, cx - crateSize / 2 - fricLen * 0.5, cy + 24);
  }

  // Top telemetry header
  ctx.textAlign = 'left';
  ctx.fillStyle = state.moving ? EMERALD : AMBER;
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillText(
    state.moving
      ? `ACCELERATING: a = ${state.acceleration.toFixed(2)} m/s²`
      : 'STATIC EQUILIBRIUM: |F| ≤ μN',
    14,
    22,
  );
  ctx.textAlign = 'right';
  ctx.fillStyle = TEXT_MUTED;
  ctx.fillText(`F_net = ${state.netForce.toFixed(1)} N`, w - 14, 22);
}

// ---------------------------------------------------------------------------
// 10. Ohm's Law & Electrical Circuits (Loop + Electron Drift + Resistor Heat)
// ---------------------------------------------------------------------------
export function renderOhmsLaw(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearAndGrid(ctx, w, h, 30);
  const state = computeOhmsLaw(params.voltage, params.resistance);

  const left = w * 0.16;
  const right = w * 0.84;
  const top = h * 0.24;
  const bottom = h * 0.78;

  // Circuit wire loop
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(left, top, right - left, bottom - top, 14);
  ctx.stroke();
  ctx.restore();

  // Animated charge carriers flowing clockwise around the perimeter
  const widthLoop = right - left;
  const heightLoop = bottom - top;
  const perimeter = 2 * (widthLoop + heightLoop);
  const speedPx = Math.min(240, state.current * 65);
  const particleCount = 16;

  for (let i = 0; i < particleCount; i++) {
    const d = ((i / particleCount) * perimeter + elapsedSec * speedPx) % perimeter;
    let px = left;
    let py = top;
    if (d < widthLoop) {
      px = left + d;
      py = top;
    } else if (d < widthLoop + heightLoop) {
      px = right;
      py = top + (d - widthLoop);
    } else if (d < 2 * widthLoop + heightLoop) {
      px = right - (d - widthLoop - heightLoop);
      py = bottom;
    } else {
      px = left;
      py = bottom - (d - 2 * widthLoop - heightLoop);
    }
    ctx.fillStyle = state.regime === 'Thermal Warning' ? ROSE : CYAN;
    ctx.beginPath();
    ctx.arc(px, py, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Battery source on left wire
  const batY = (top + bottom) / 2;
  ctx.fillStyle = BG_CANVAS;
  ctx.fillRect(left - 22, batY - 24, 44, 48);
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(left - 16, batY - 9);
  ctx.lineTo(left + 16, batY - 9);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = VIOLET;
  ctx.beginPath();
  ctx.moveTo(left - 9, batY + 7);
  ctx.lineTo(left + 9, batY + 7);
  ctx.stroke();
  ctx.fillStyle = TEXT_BRIGHT;
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`${state.voltage.toFixed(1)} V`, left - 24, batY + 4);

  // Resistor / Load glow box on top wire
  const resX = (left + right) / 2;
  const glowRatio = Math.min(1, state.power / 28);
  ctx.save();
  if (glowRatio > 0.15) {
    const rGrad = ctx.createRadialGradient(resX, top, 4, resX, top, 28 + glowRatio * 34);
    rGrad.addColorStop(
      0,
      state.regime === 'Thermal Warning'
        ? `rgba(251, 113, 133, ${0.42 * glowRatio})`
        : `rgba(251, 191, 36, ${0.38 * glowRatio})`,
    );
    rGrad.addColorStop(1, 'rgba(6, 10, 19, 0)');
    ctx.fillStyle = rGrad;
    ctx.beginPath();
    ctx.arc(resX, top, 28 + glowRatio * 34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#0E1525';
  ctx.strokeStyle =
    state.regime === 'Thermal Warning' ? ROSE : state.regime === 'High Current' ? AMBER : EMERALD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(resX - 46, top - 16, 92, 32, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = TEXT_BRIGHT;
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`R = ${state.resistance.toFixed(1)} Ω`, resX, top);
  ctx.restore();

  // Ammeter readout in center
  ctx.fillStyle = '#0E1525';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(resX - 66, batY - 28, 132, 56, 12);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '500 9.5px "JetBrains Mono", monospace';
  ctx.fillText('LIVE CURRENT (I = V / R)', resX, batY - 12);
  ctx.fillStyle = CYAN;
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText(`${state.current.toFixed(2)} A`, resX, batY + 8);
  ctx.fillStyle = AMBER;
  ctx.font = '500 10px "JetBrains Mono", monospace';
  ctx.fillText(`Power P = ${state.power.toFixed(1)} W`, resX, bottom + 22);

  // Status caption
  ctx.textAlign = 'left';
  ctx.fillStyle =
    state.regime === 'Thermal Warning' ? ROSE : state.regime === 'High Current' ? AMBER : EMERALD;
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillText(state.regime.toUpperCase(), 14, 22);
}

// ---------------------------------------------------------------------------
// 11. Electromagnetic Induction (Faraday's Law Moving Magnet + Live EMF Plot)
// ---------------------------------------------------------------------------
export function renderInduction(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearAndGrid(ctx, w, h, 28);
  const state = computeInductionState(params.fieldStrength, params.coilTurns, params.magnetSpeed, elapsedSec);

  const coilCenterX = w * 0.56;
  const centerY = h * 0.36;

  // Draw coil windings
  const loops = Math.min(9, Math.max(4, Math.round(params.coilTurns / 12)));
  const coilSpan = 88;
  for (let i = 0; i < loops; i++) {
    const lx = coilCenterX - coilSpan / 2 + (i / (loops - 1)) * coilSpan;
    ctx.strokeStyle = Math.abs(state.emfVolts) > 1.2 ? AMBER : CYAN;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(lx, centerY, 9, 36, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Moving bar magnet
  const magTravel = w * 0.25;
  const magX = coilCenterX + state.magnetPosition * magTravel;
  const magW = 68;
  const magH = 26;
  ctx.save();
  // North pole (rose)
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(magX - magW / 2, centerY - magH / 2, magW / 2, magH);
  // South pole (indigo)
  ctx.fillStyle = '#4F46E5';
  ctx.fillRect(magX, centerY - magH / 2, magW / 2, magH);
  ctx.strokeStyle = '#F1F5F9';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(magX - magW / 2, centerY - magH / 2, magW, magH);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', magX - magW / 4, centerY);
  ctx.fillText('S', magX + magW / 4, centerY);
  ctx.restore();

  // Live EMF waveform trace along bottom half
  const plotTop = h * 0.62;
  const plotBot = h - 20;
  const plotMid = (plotTop + plotBot) / 2;
  const plotH = (plotBot - plotTop) * 0.44;
  ctx.strokeStyle = AXIS_LINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(20, plotMid);
  ctx.lineTo(w - 20, plotMid);
  ctx.stroke();

  const maxScale = Math.max(8, state.peakEmfVolts * 1.15);
  ctx.strokeStyle = EMERALD;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  const samples = 110;
  for (let i = 0; i <= samples; i++) {
    const dt = ((samples - i) / samples) * 2.5;
    const s = computeInductionState(params.fieldStrength, params.coilTurns, params.magnetSpeed, elapsedSec - dt);
    const px = 20 + (i / samples) * (w - 40);
    const py = plotMid - (s.emfVolts / maxScale) * plotH;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Current EMF dot
  const curPy = plotMid - (state.emfVolts / maxScale) * plotH;
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.arc(w - 20, curPy, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = CYAN;
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillText(`EMF ε = ${state.emfVolts >= 0 ? '+' : ''}${state.emfVolts.toFixed(2)} V`, 14, 22);
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '500 9.5px "JetBrains Mono", monospace';
  ctx.fillText('ε(t) = −N · dΦ/dt', 20, plotTop - 4);
}

// ---------------------------------------------------------------------------
// 12. Chemical Reaction Rates (Particle Collisions + Decay Curve)
// ---------------------------------------------------------------------------
export function renderReactionRates(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearAndGrid(ctx, w, h, 28);
  const state = computeReactionRateState(params.reactionTemp, params.initialConc, params.catalystActive);
  const splitX = w * 0.48;

  // Left: Reaction vessel with animated reactant (cyan) -> product (emerald) particles
  const vesselPad = 14;
  const vW = splitX - vesselPad * 1.5;
  const vH = h - 48;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(vesselPad, 34, vW, vH, 10);
  ctx.stroke();

  const cycleDur = 10;
  const simT = elapsedSec % cycleDur;
  const remainingFrac = state.concentrationAt(simT) / Math.max(0.1, params.initialConc);
  const totalParticles = Math.min(34, Math.max(10, Math.round(params.initialConc * 14)));
  const speedScale = 0.6 + (params.reactionTemp / 60) * 1.2;

  for (let i = 0; i < totalParticles; i++) {
    const seedX = Math.sin(i * 12.9898) * 43758.5453;
    const seedY = Math.sin(i * 78.233) * 19341.123;
    const fx = Math.abs(seedX - Math.floor(seedX));
    const fy = Math.abs(seedY - Math.floor(seedY));
    const vx = (Math.cos(i * 2.1) * 32 + 12) * speedScale;
    const vy = (Math.sin(i * 3.3) * 28 + 10) * speedScale;

    let rx = (fx * vW + vx * elapsedSec) % (2 * (vW - 16));
    let ry = (fy * vH + vy * elapsedSec) % (2 * (vH - 16));
    if (rx < 0) rx += 2 * (vW - 16);
    if (ry < 0) ry += 2 * (vH - 16);
    const px = vesselPad + 8 + (rx > vW - 16 ? 2 * (vW - 16) - rx : rx);
    const py = 42 + (ry > vH - 16 ? 2 * (vH - 16) - ry : ry);

    const isReactant = i / totalParticles < remainingFrac;
    ctx.fillStyle = isReactant ? CYAN : EMERALD;
    ctx.beginPath();
    ctx.arc(px, py, isReactant ? 4.2 : 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '600 10px "JetBrains Mono", monospace';
  ctx.fillText('REACTANT (A) → PRODUCT (B)', vesselPad, 22);

  // Right: First-order concentration decay curve [A](t)
  const gx = splitX + 16;
  const gw = w - gx - 20;
  const gy = 38;
  const gh = h - 68;
  ctx.strokeStyle = AXIS_LINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.lineTo(gx, gy + gh);
  ctx.lineTo(gx + gw, gy + gh);
  ctx.stroke();

  // Baseline uncatalyzed comparison dashed curve
  const baseState = computeReactionRateState(params.reactionTemp, params.initialConc, false);
  if (params.catalystActive) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const t = (i / 50) * cycleDur;
      const c = baseState.concentrationAt(t) / Math.max(0.1, params.initialConc);
      const px = gx + (i / 50) * gw;
      const py = gy + gh - c * gh;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Active decay curve
  ctx.strokeStyle = params.catalystActive ? EMERALD : VIOLET;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= 50; i++) {
    const t = (i / 50) * cycleDur;
    const c = state.concentrationAt(t) / Math.max(0.1, params.initialConc);
    const px = gx + (i / 50) * gw;
    const py = gy + gh - c * gh;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Live marker dot along curve
  const markerX = gx + (simT / cycleDur) * gw;
  const markerY = gy + gh - remainingFrac * gh;
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.arc(markerX, markerY, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = params.catalystActive ? EMERALD : VIOLET;
  ctx.fillText(
    params.catalystActive ? 'CATALYZED [A](t)' : '[A](t) = [A]₀ e^(−kt)',
    gx,
    22,
  );
  ctx.fillStyle = TEXT_MUTED;
  ctx.font = '500 9.5px "JetBrains Mono", monospace';
  ctx.fillText(`t = 0s`, gx, gy + gh + 16);
  ctx.textAlign = 'right';
  ctx.fillText(`t = ${cycleDur}s`, gx + gw, gy + gh + 16);
}

// ---------------------------------------------------------------------------
// 13. Probability & Statistics (Binomial PMF Histogram + Normal Envelope)
// ---------------------------------------------------------------------------
export function renderProbability(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsedSec: number,
  params: SimParams,
) {
  clearAndGrid(ctx, w, h, 28);
  const stats = computeBinomialStats(params.probN, params.probP);

  const padL = 40;
  const padR = 22;
  const padT = 38;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxP = Math.max(0.1, ...stats.pmf) * 1.18;

  // Axes
  ctx.strokeStyle = AXIS_LINE;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + plotH);
  ctx.lineTo(padL + plotW, padT + plotH);
  ctx.stroke();

  // Animated sampling glow sweeping lightly across bars
  const barCount = stats.pmf.length;
  const gap = 4;
  const barW = Math.max(6, (plotW - gap * (barCount - 1)) / barCount);

  for (let k = 0; k < barCount; k++) {
    const prob = stats.pmf[k];
    const barH = (prob / maxP) * plotH;
    const x = padL + k * (barW + gap);
    const y = padT + plotH - barH;
    const nearMean = Math.abs(k - stats.mean) <= stats.stdDev;

    const pulse = 0.88 + 0.12 * Math.sin(elapsedSec * 2.5 - k * 0.4);
    ctx.fillStyle = nearMean ? `rgba(56, 189, 248, ${0.78 * pulse})` : 'rgba(129, 140, 248, 0.55)';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
    ctx.fill();

    if (barCount <= 16 || k % 2 === 0) {
      ctx.fillStyle = TEXT_MUTED;
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(k), x + barW / 2, padT + plotH + 14);
    }
  }

  // Smooth Gaussian / Normal approximation overlay
  if (stats.stdDev > 0.35) {
    ctx.strokeStyle = EMERALD;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const steps = 90;
    for (let i = 0; i <= steps; i++) {
      const k = (i / steps) * stats.n;
      const gauss =
        (1 / (stats.stdDev * Math.sqrt(2 * Math.PI))) *
        Math.exp(-0.5 * Math.pow((k - stats.mean) / stats.stdDev, 2));
      const px = padL + (k / Math.max(1, stats.n)) * (plotW - barW) + barW / 2;
      const py = padT + plotH - (gauss / maxP) * plotH;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Mean marker line
  const meanX = padL + (stats.mean / Math.max(1, stats.n)) * (plotW - barW) + barW / 2;
  ctx.save();
  ctx.strokeStyle = AMBER;
  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(meanX, padT);
  ctx.lineTo(meanX, padT + plotH);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = CYAN;
  ctx.font = '600 10.5px "JetBrains Mono", monospace';
  ctx.fillText(`Binomial(n=${stats.n}, p=${stats.p.toFixed(2)})  μ = ${stats.mean.toFixed(2)}  σ = ${stats.stdDev.toFixed(2)}`, 14, 22);
  ctx.fillStyle = EMERALD;
  ctx.font = '500 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('Normal Fit', w - 16, 22);
}

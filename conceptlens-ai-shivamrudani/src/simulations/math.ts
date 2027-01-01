/**
 * Pure mathematical, physical, and algorithmic computation engines
 * for all 8 ConceptLens AI simulations.
 */

export const GRAVITY_DEFAULT = 9.81;

// ---------------------------------------------------------------------------
// 1. Projectile Motion
// ---------------------------------------------------------------------------
export interface ProjectileMetrics {
  vx: number;
  vy: number;
  flightTime: number;
  maxHeight: number;
  range: number;
}

export function computeProjectileMetrics(
  angleDeg: number,
  velocity: number,
  g = GRAVITY_DEFAULT,
): ProjectileMetrics {
  const rad = (angleDeg * Math.PI) / 180;
  const vx = velocity * Math.cos(rad);
  const vy = velocity * Math.sin(rad);
  const flightTime = (2 * vy) / g;
  const maxHeight = (vy * vy) / (2 * g);
  const range = vx * flightTime;
  return { vx, vy, flightTime, maxHeight, range };
}

export function computeProjectilePosition(
  angleDeg: number,
  velocity: number,
  t: number,
  g = GRAVITY_DEFAULT,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  const x = velocity * Math.cos(rad) * t;
  const y = Math.max(0, velocity * Math.sin(rad) * t - 0.5 * g * t * t);
  return { x, y };
}

// ---------------------------------------------------------------------------
// 2. Riemann Sums — f(x) = 0.2x² + 1 on [0, 5]
// ---------------------------------------------------------------------------
export const RIEMANN_A = 0;
export const RIEMANN_B = 5;

export function riemannFn(x: number): number {
  return 0.2 * x * x + 1;
}

export interface RiemannResult {
  approxArea: number;
  exactArea: number;
  error: number;
  percentError: number;
  dx: number;
  rectangles: Array<{ x: number; width: number; height: number }>;
}

export function computeRiemannSum(
  n: number,
  a = RIEMANN_A,
  b = RIEMANN_B,
  method: 'left' | 'midpoint' | 'right' = 'midpoint',
): RiemannResult {
  const clampedN = Math.max(1, Math.round(n));
  const dx = (b - a) / clampedN;
  let approxArea = 0;
  const rectangles: Array<{ x: number; width: number; height: number }> = [];

  for (let i = 0; i < clampedN; i++) {
    const xLeft = a + i * dx;
    const sampleX =
      method === 'left'
        ? xLeft
        : method === 'right'
          ? xLeft + dx
          : xLeft + dx / 2;
    const height = riemannFn(sampleX);
    approxArea += height * dx;
    rectangles.push({ x: xLeft, width: dx, height });
  }

  // Exact antiderivative of 0.2x² + 1 is (0.2/3)x³ + x
  const antideriv = (x: number) => (0.2 / 3) * x * x * x + x;
  const exactArea = antideriv(b) - antideriv(a);
  const error = Math.abs(approxArea - exactArea);
  const percentError = exactArea > 0 ? (error / exactArea) * 100 : 0;

  return { approxArea, exactArea, error, percentError, dx, rectangles };
}

// ---------------------------------------------------------------------------
// 3. Binary Search vs Linear Search (16 sorted blocks)
// ---------------------------------------------------------------------------
export const SEARCH_ARRAY = [4, 9, 14, 19, 25, 31, 38, 42, 49, 56, 63, 71, 78, 84, 91, 97];

export interface BinaryStep {
  low: number;
  mid: number;
  high: number;
  found: boolean;
}

export interface SearchTrace {
  target: number;
  targetIndex: number;
  binarySteps: BinaryStep[];
  linearIndices: number[];
}

export function generateSearchTrace(target: number, arr = SEARCH_ARRAY): SearchTrace {
  const binarySteps: BinaryStep[] = [];
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const found = arr[mid] === target;
    binarySteps.push({ low, mid, high, found });
    if (found) break;
    if (arr[mid] < target) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  const linearIndices: number[] = [];
  for (let i = 0; i < arr.length; i++) {
    linearIndices.push(i);
    if (arr[i] === target) break;
  }

  return {
    target,
    targetIndex: arr.indexOf(target),
    binarySteps,
    linearIndices,
  };
}

// ---------------------------------------------------------------------------
// 4. Nuclear Fusion (D + T -> He-4 + n + 17.6 MeV)
// ---------------------------------------------------------------------------
export interface FusionState {
  /** Triple-product proxy score relative to Lawson ignition threshold (1.0 = ignition) */
  ignitionRatio: number;
  thresholdReached: boolean;
  reactionRate: number; // arbitrary reactions/sec for visualization
  energyOutputMW: number;
  regime: 'Sub-Critical Plasma' | 'Breakeven Plasma' | 'Fusion Ignition';
}

export function computeFusionState(tempMK: number, density1e20: number): FusionState {
  // D-T reactivity peaks sharply around 150 MK; threshold near 100 MK & density >= 1.5
  const tempFactor =
    tempMK <= 20
      ? 0
      : Math.pow(Math.min(tempMK, 220) / 150, 2.2) *
        Math.exp(-Math.max(0, 110 - tempMK) / 45);
  const densityFactor = Math.pow(density1e20 / 1.6, 2);
  const ignitionRatio = Math.max(0, tempFactor * densityFactor);
  const thresholdReached = tempMK >= 100 && ignitionRatio >= 1.0;

  let regime: FusionState['regime'] = 'Sub-Critical Plasma';
  if (thresholdReached) {
    regime = 'Fusion Ignition';
  } else if (ignitionRatio >= 0.45 && tempMK >= 70) {
    regime = 'Breakeven Plasma';
  }

  const reactionRate = thresholdReached
    ? Math.min(18, 4 + ignitionRatio * 5.2)
    : ignitionRatio * 2.5;
  const energyOutputMW = thresholdReached
    ? Math.round(17.6 * reactionRate * 14.2)
    : Math.round(17.6 * reactionRate * 2.4);

  return {
    ignitionRatio,
    thresholdReached,
    reactionRate,
    energyOutputMW,
    regime,
  };
}

// ---------------------------------------------------------------------------
// 5. Thin Lens Formula (Cartesian: 1/f = 1/v - 1/u, object on left => u < 0)
// ---------------------------------------------------------------------------
export interface LensOpticsResult {
  f: number;
  u: number; // negative Cartesian coordinate (-objectDist)
  v: number | null; // null if at focal point (infinity)
  magnification: number | null;
  imageType: 'Real & Inverted' | 'Virtual & Upright' | 'At Infinity (Parallel Rays)';
}

export function computeThinLens(focalLength: number, objectDistancePos: number): LensOpticsResult {
  const f = focalLength;
  const u = -Math.abs(objectDistancePos);
  // 1/f = 1/v - 1/u  =>  1/v = 1/f + 1/u
  const invV = 1 / f + 1 / u;

  if (Math.abs(invV) < 1e-4) {
    return {
      f,
      u,
      v: null,
      magnification: null,
      imageType: 'At Infinity (Parallel Rays)',
    };
  }

  const v = 1 / invV;
  const magnification = v / u;
  const imageType = v > 0 ? 'Real & Inverted' : 'Virtual & Upright';

  return { f, u, v, magnification, imageType };
}

// ---------------------------------------------------------------------------
// 6. Wave Interference & Superposition
// ---------------------------------------------------------------------------
export interface WaveMetrics {
  phaseDeg: number;
  phaseRad: number;
  frequencyHz: number;
  resultantAmplitude: number; // normalized for A1=A2=1, range [0, 2]
  interferenceType: 'Constructive' | 'Partial' | 'Destructive';
}

export function computeWaveMetrics(phaseDeg: number, frequencyHz: number): WaveMetrics {
  const normalizedDeg = ((phaseDeg % 360) + 360) % 360;
  const phaseRad = (normalizedDeg * Math.PI) / 180;
  // For y1 = sin(kx - wt) and y2 = sin(kx - wt + phi), R = 2|cos(phi/2)|
  const resultantAmplitude = 2 * Math.abs(Math.cos(phaseRad / 2));

  let interferenceType: WaveMetrics['interferenceType'] = 'Partial';
  if (resultantAmplitude >= 1.75) {
    interferenceType = 'Constructive';
  } else if (resultantAmplitude <= 0.35) {
    interferenceType = 'Destructive';
  }

  return {
    phaseDeg: normalizedDeg,
    phaseRad,
    frequencyHz,
    resultantAmplitude,
    interferenceType,
  };
}

// ---------------------------------------------------------------------------
// 7. Pendulum Energy (SHM Conservation of Mechanical Energy)
// ---------------------------------------------------------------------------
export interface PendulumState {
  theta: number; // rad
  omega: number; // rad/s
  period: number; // seconds
  potentialEnergy: number; // Joules (m = 1 kg)
  kineticEnergy: number; // Joules
  totalEnergy: number; // Joules
  kePercent: number;
  pePercent: number;
}

export function computePendulumState(
  lengthM: number,
  gravity: number,
  timeSec: number,
  maxAngleDeg = 42,
  massKg = 1.0,
): PendulumState {
  const maxTheta = (maxAngleDeg * Math.PI) / 180;
  const angularFreq = Math.sqrt(gravity / lengthM);
  const period = (2 * Math.PI) / angularFreq;

  const theta = maxTheta * Math.cos(angularFreq * timeSec);
  const omega = -maxTheta * angularFreq * Math.sin(angularFreq * timeSec);

  const maxHeight = lengthM * (1 - Math.cos(maxTheta));
  const currentHeight = lengthM * (1 - Math.cos(theta));

  const totalEnergy = massKg * gravity * maxHeight;
  const potentialEnergy = Math.min(totalEnergy, Math.max(0, massKg * gravity * currentHeight));
  const kineticEnergy = Math.max(0, totalEnergy - potentialEnergy);

  const pePercent = totalEnergy > 0 ? (potentialEnergy / totalEnergy) * 100 : 0;
  const kePercent = totalEnergy > 0 ? (kineticEnergy / totalEnergy) * 100 : 0;

  return {
    theta,
    omega,
    period,
    potentialEnergy,
    kineticEnergy,
    totalEnergy,
    kePercent,
    pePercent,
  };
}

// ---------------------------------------------------------------------------
// 8. Sorting Race (Bubble Sort vs Quick Sort step trace)
// ---------------------------------------------------------------------------
export interface SortFrame {
  values: number[];
  comparing: [number, number] | null;
  swapped: boolean;
  comparisons: number;
  done: boolean;
}

export const INITIAL_SORT_DATA = [72, 24, 88, 41, 15, 95, 53, 30, 66, 12, 81, 47, 19, 60];

export function generateBubbleSortFrames(initial = INITIAL_SORT_DATA): SortFrame[] {
  const arr = [...initial];
  const frames: SortFrame[] = [
    { values: [...arr], comparing: null, swapped: false, comparisons: 0, done: false },
  ];
  let comparisons = 0;

  for (let i = 0; i < arr.length; i++) {
    let anySwap = false;
    for (let j = 0; j < arr.length - i - 1; j++) {
      comparisons++;
      let swapped = false;
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
        anySwap = true;
      }
      frames.push({
        values: [...arr],
        comparing: [j, j + 1],
        swapped,
        comparisons,
        done: false,
      });
    }
    if (!anySwap) break;
  }

  frames.push({
    values: [...arr],
    comparing: null,
    swapped: false,
    comparisons,
    done: true,
  });
  return frames;
}

export function generateQuickSortFrames(initial = INITIAL_SORT_DATA): SortFrame[] {
  const arr = [...initial];
  const frames: SortFrame[] = [
    { values: [...arr], comparing: null, swapped: false, comparisons: 0, done: false },
  ];
  let comparisons = 0;

  function partition(low: number, high: number): number {
    const pivot = arr[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      comparisons++;
      let swapped = false;
      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swapped = true;
        }
      }
      frames.push({
        values: [...arr],
        comparing: [j, high],
        swapped,
        comparisons,
        done: false,
      });
    }
    if (i + 1 !== high) {
      [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
      frames.push({
        values: [...arr],
        comparing: [i + 1, high],
        swapped: true,
        comparisons,
        done: false,
      });
    }
    return i + 1;
  }

  function quickSort(low: number, high: number) {
    if (low < high) {
      const pi = partition(low, high);
      quickSort(low, pi - 1);
      quickSort(pi + 1, high);
    }
  }

  quickSort(0, arr.length - 1);

  frames.push({
    values: [...arr],
    comparing: null,
    swapped: false,
    comparisons,
    done: true,
  });
  return frames;
}

// ---------------------------------------------------------------------------
// 9. Newton's Laws of Motion (F_net = F_applied - f_friction = m * a)
// ---------------------------------------------------------------------------
export interface NewtonState {
  appliedForce: number; // N
  mass: number; // kg
  frictionCoeff: number; // μ
  normalForce: number; // N
  maxStaticFriction: number; // N
  frictionForce: number; // N (opposing motion)
  netForce: number; // N
  acceleration: number; // m/s²
  velocity: number; // m/s at time t
  displacement: number; // m at time t (clamped to track preview)
  moving: boolean;
}

export function computeNewtonState(
  appliedForce: number,
  mass: number,
  frictionCoeff: number,
  timeSec = 0,
  g = GRAVITY_DEFAULT,
): NewtonState {
  const safeMass = Math.max(0.5, mass);
  const normalForce = safeMass * g;
  const maxStaticFriction = frictionCoeff * normalForce;
  const moving = Math.abs(appliedForce) > maxStaticFriction;
  const frictionForce = moving
    ? Math.sign(appliedForce) * maxStaticFriction
    : appliedForce;
  const netForce = moving ? appliedForce - frictionForce : 0;
  const acceleration = netForce / safeMass;
  const cycleT = timeSec % 4.0;
  const velocity = acceleration * cycleT;
  const displacement = 0.5 * acceleration * cycleT * cycleT;

  return {
    appliedForce,
    mass: safeMass,
    frictionCoeff,
    normalForce,
    maxStaticFriction,
    frictionForce,
    netForce,
    acceleration,
    velocity,
    displacement,
    moving,
  };
}

// ---------------------------------------------------------------------------
// 10. Ohm's Law & Electrical Circuits (V = I * R, P = V * I = I² * R)
// ---------------------------------------------------------------------------
export interface OhmsLawState {
  voltage: number; // V
  resistance: number; // Ω
  current: number; // A
  power: number; // W
  currentMA: number; // mA
  regime: 'Safe Load' | 'High Current' | 'Thermal Warning';
}

export function computeOhmsLaw(voltage: number, resistance: number): OhmsLawState {
  const safeR = Math.max(0.5, resistance);
  const current = voltage / safeR;
  const power = voltage * current;
  let regime: OhmsLawState['regime'] = 'Safe Load';
  if (power >= 25 || current >= 2.5) {
    regime = 'Thermal Warning';
  } else if (power >= 10 || current >= 1.2) {
    regime = 'High Current';
  }
  return {
    voltage,
    resistance: safeR,
    current,
    power,
    currentMA: current * 1000,
    regime,
  };
}

// ---------------------------------------------------------------------------
// 11. Electromagnetic Induction (Faraday's Law: ε = -N · dΦ/dt)
// ---------------------------------------------------------------------------
export interface InductionState {
  fluxWb: number; // Weber (magnetic flux through one loop)
  dFluxDt: number; // Wb/s
  emfVolts: number; // V (induced EMF)
  peakEmfVolts: number; // V
  inducedCurrentA: number; // A (assuming R_coil = 10 Ω)
  magnetPosition: number; // normalized [-1, 1]
}

export function computeInductionState(
  fieldStrengthT: number,
  coilTurns: number,
  speedHz: number,
  timeSec: number,
  coilAreaM2 = 0.04,
  coilResistanceOhm = 10,
): InductionState {
  const omega = 2 * Math.PI * speedHz;
  const magnetPosition = Math.sin(omega * timeSec);
  // Gaussian coupling profile as magnet moves through coil center
  const coupling = Math.exp(-3.2 * magnetPosition * magnetPosition);
  const dCouplingDPos = -6.4 * magnetPosition * coupling;
  const dPosDt = omega * Math.cos(omega * timeSec);
  const maxFlux = fieldStrengthT * coilAreaM2;
  const fluxWb = maxFlux * coupling;
  const dFluxDt = maxFlux * dCouplingDPos * dPosDt;
  const emfVolts = -coilTurns * dFluxDt;
  // Exact max of |x * exp(-3.2x^2)| occurs at x = 1/sqrt(6.4) ≈ 0.3953
  const peakFactor = (1 / Math.sqrt(6.4)) * Math.exp(-0.5) * 6.4;
  const peakEmfVolts = coilTurns * maxFlux * peakFactor * omega;
  const inducedCurrentA = emfVolts / coilResistanceOhm;

  return {
    fluxWb,
    dFluxDt,
    emfVolts,
    peakEmfVolts,
    inducedCurrentA,
    magnetPosition,
  };
}

// ---------------------------------------------------------------------------
// 12. Chemical Reaction Rates (First-Order Arrhenius Kinetics)
// ---------------------------------------------------------------------------
export interface ReactionRatesState {
  rateConstant: number; // k (s^-1)
  initialRate: number; // M/s
  halfLifeSec: number; // s = ln(2)/k
  activationEnergyKJ: number; // effective Ea (kJ/mol)
  effectiveFraction: number; // % of collisions with E >= Ea (scaled proxy)
  concentrationAt: (t: number) => number;
}

export function computeReactionRateState(
  tempC: number,
  initialConcM: number,
  catalystActive: boolean,
  baseEaKJ = 52,
): ReactionRatesState {
  const tempK = Math.max(250, tempC + 273.15);
  const R = 0.008314; // kJ/(mol·K)
  const activationEnergyKJ = catalystActive ? baseEaKJ * 0.72 : baseEaKJ;
  // Frequency factor scaled so room temp ~0.04 s^-1 and 80°C/catalyst shows clear speedup
  const A = 4.2e7;
  const rateConstant = A * Math.exp(-activationEnergyKJ / (R * tempK));
  const initialRate = rateConstant * initialConcM;
  const halfLifeSec = rateConstant > 1e-6 ? Math.LN2 / rateConstant : 9999;
  const effectiveFraction = Math.min(100, Math.exp(-activationEnergyKJ / (R * tempK * 1.45)) * 100);

  return {
    rateConstant,
    initialRate,
    halfLifeSec,
    activationEnergyKJ,
    effectiveFraction,
    concentrationAt: (t: number) => initialConcM * Math.exp(-rateConstant * Math.max(0, t)),
  };
}

// ---------------------------------------------------------------------------
// 13. Probability & Statistics (Binomial Distribution & Normal Approximation)
// ---------------------------------------------------------------------------
export interface BinomialStats {
  n: number;
  p: number;
  mean: number;
  variance: number;
  stdDev: number;
  pmf: number[]; // P(X = k) for k = 0..n
}

export function binomialPmf(n: number, p: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let coeff = 1;
  for (let i = 1; i <= k; i++) {
    coeff = (coeff * (n - i + 1)) / i;
  }
  return coeff * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

export function computeBinomialStats(n: number, p: number): BinomialStats {
  const safeN = Math.max(1, Math.min(20, Math.round(n)));
  const safeP = Math.max(0.05, Math.min(0.95, p));
  const mean = safeN * safeP;
  const variance = safeN * safeP * (1 - safeP);
  const stdDev = Math.sqrt(variance);
  const pmf: number[] = [];
  for (let k = 0; k <= safeN; k++) {
    pmf.push(binomialPmf(safeN, safeP, k));
  }
  return { n: safeN, p: safeP, mean, variance, stdDev, pmf };
}


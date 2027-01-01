import {
  computeBinomialStats,
  computeFusionState,
  computeInductionState,
  computeNewtonState,
  computeOhmsLaw,
  computePendulumState,
  computeProjectileMetrics,
  computeReactionRateState,
  computeRiemannSum,
  computeThinLens,
  computeWaveMetrics,
} from '../simulations/math';
import type { SimulationId } from '../types/simulation';

export interface FormulaLabVariableDef {
  key: string;
  symbol: string;
  name: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  meaning: string;
}

export interface FormulaLabCurvePoint {
  x: number;
  y: number;
}

export interface FormulaLabEvaluation {
  primaryResultLabel: string;
  primaryResultValue: string;
  secondaryResultLabel: string;
  secondaryResultValue: string;
  steps: string[];
  sensitivityNote: string;
  xLabel: string;
  yLabel: string;
  curve: FormulaLabCurvePoint[];
  currentPoint: FormulaLabCurvePoint;
  secondaryCurve?: {
    label: string;
    points: FormulaLabCurvePoint[];
  };
}

export interface FormulaLabSpec {
  id: SimulationId;
  title: string;
  subject: 'Physics' | 'Mathematics' | 'Chemistry' | 'Computer Science';
  equation: string;
  variables: FormulaLabVariableDef[];
  evaluate: (values: Record<string, number>) => FormulaLabEvaluation;
}

export const FORMULA_LAB_SPECS: Record<SimulationId, FormulaLabSpec> = {
  projectile: {
    id: 'projectile',
    title: 'Projectile Range & Trajectory Law',
    subject: 'Physics',
    equation: 'R = (v₀² · sin 2θ) / g   |   H = (v₀ · sin θ)² / (2g)',
    variables: [
      {
        key: 'v0',
        symbol: 'v₀',
        name: 'Launch Speed',
        unit: 'm/s',
        min: 10,
        max: 45,
        step: 1,
        defaultValue: 26,
        meaning: 'Initial speed magnitude at release.',
      },
      {
        key: 'theta',
        symbol: 'θ',
        name: 'Launch Angle',
        unit: '°',
        min: 10,
        max: 85,
        step: 1,
        defaultValue: 45,
        meaning: 'Elevation angle above level ground.',
      },
      {
        key: 'g',
        symbol: 'g',
        name: 'Gravity',
        unit: 'm/s²',
        min: 1.62,
        max: 24.8,
        step: 0.1,
        defaultValue: 9.81,
        meaning: 'Downward gravitational acceleration (Earth = 9.81).',
      },
    ],
    evaluate: (vals) => {
      const v0 = vals.v0 ?? 26;
      const theta = vals.theta ?? 45;
      const g = vals.g ?? 9.81;
      const m = computeProjectileMetrics(theta, v0, g);
      const rad = (theta * Math.PI) / 180;
      const sin2t = Math.sin(2 * rad);

      const curve: FormulaLabCurvePoint[] = [];
      for (let deg = 5; deg <= 85; deg += 2) {
        const pt = computeProjectileMetrics(deg, v0, g);
        curve.push({ x: deg, y: Number(pt.range.toFixed(2)) });
      }

      const sensitivityNote =
        theta < 45
          ? `At θ = ${theta}°, increasing the angle toward 45° raises sin(2θ) and increases horizontal range. Doubling v₀ quadruples R because R ∝ v₀².`
          : theta > 45
            ? `At θ = ${theta}°, the arc trades horizontal distance for extra peak height (${m.maxHeight.toFixed(1)} m). Lowering θ toward 45° maximizes range.`
            : `At θ = 45°, sin(2θ) = 1.00 — this is the exact maximum horizontal range for speed v₀ = ${v0} m/s.`;

      return {
        primaryResultLabel: 'Horizontal Range (R)',
        primaryResultValue: `${m.range.toFixed(2)} m`,
        secondaryResultLabel: 'Peak Height (H)',
        secondaryResultValue: `${m.maxHeight.toFixed(2)} m`,
        steps: [
          `1. Compute vertical & horizontal components: vₓ = ${v0}·cos(${theta}°) = ${m.vx.toFixed(2)} m/s, vᵧ = ${v0}·sin(${theta}°) = ${m.vy.toFixed(2)} m/s`,
          `2. Compute sin(2θ) = sin(${2 * theta}°) = ${sin2t.toFixed(3)}`,
          `3. Substitute into R = (${v0}² × ${sin2t.toFixed(3)}) / ${g.toFixed(2)} = ${m.range.toFixed(2)} m`,
        ],
        sensitivityNote,
        xLabel: 'Launch Angle θ (°)',
        yLabel: 'Range R (m)',
        curve,
        currentPoint: { x: theta, y: Number(m.range.toFixed(2)) },
      };
    },
  },

  riemann: {
    id: 'riemann',
    title: 'Riemann Sum Convergence',
    subject: 'Mathematics',
    equation: 'Sₙ = Σᵢ f(xᵢ*) · Δx   where f(x) = 0.2x² + 1 on [0, b]',
    variables: [
      {
        key: 'n',
        symbol: 'n',
        name: 'Rectangles',
        unit: 'bars',
        min: 2,
        max: 40,
        step: 1,
        defaultValue: 8,
        meaning: 'Number of equal-width partitions across [0, b].',
      },
      {
        key: 'b',
        symbol: 'b',
        name: 'Upper Limit',
        unit: 'units',
        min: 2,
        max: 8,
        step: 0.5,
        defaultValue: 5,
        meaning: 'Right endpoint of the definite integral interval [0, b].',
      },
    ],
    evaluate: (vals) => {
      const n = Math.round(vals.n ?? 8);
      const b = vals.b ?? 5;
      const res = computeRiemannSum(n, 0, b, 'midpoint');

      const curve: FormulaLabCurvePoint[] = [];
      for (let k = 2; k <= 40; k += 2) {
        const r = computeRiemannSum(k, 0, b, 'midpoint');
        curve.push({ x: k, y: Number(r.percentError.toFixed(3)) });
      }

      return {
        primaryResultLabel: 'Midpoint Sum (Sₙ)',
        primaryResultValue: res.approxArea.toFixed(4),
        secondaryResultLabel: 'Exact Integral',
        secondaryResultValue: res.exactArea.toFixed(4),
        steps: [
          `1. Partition width: Δx = (${b} − 0) / ${n} = ${res.dx.toFixed(3)}`,
          `2. Midpoint Riemann sum: S_${n} = Σ f(xᵢ*)·${res.dx.toFixed(3)} = ${res.approxArea.toFixed(4)}`,
          `3. Exact antiderivative [0.2x³/3 + x]₀^${b} = ${res.exactArea.toFixed(4)} (Error = ${res.percentError.toFixed(3)}%)`,
        ],
        sensitivityNote: `Midpoint Riemann error shrinks proportionally to 1/n². Doubling n from ${n} to ${Math.min(40, n * 2)} cuts error by roughly 4×.`,
        xLabel: 'Rectangles (n)',
        yLabel: 'Percent Error (%)',
        curve,
        currentPoint: { x: n, y: Number(res.percentError.toFixed(3)) },
      };
    },
  },

  search: {
    id: 'search',
    title: 'Binary vs. Linear Worst-Case Steps',
    subject: 'Computer Science',
    equation: 'T_binary(N) = ⌈log₂(N)⌉ + 1   vs.   T_linear(N) = N',
    variables: [
      {
        key: 'n',
        symbol: 'N',
        name: 'Array Size',
        unit: 'items',
        min: 4,
        max: 128,
        step: 4,
        defaultValue: 32,
        meaning: 'Number of sorted elements to search.',
      },
    ],
    evaluate: (vals) => {
      const n = Math.round(vals.n ?? 32);
      const binWorst = Math.ceil(Math.log2(n)) + 1;
      const speedup = n / binWorst;

      const curve: FormulaLabCurvePoint[] = [];
      const linearCurve: FormulaLabCurvePoint[] = [];
      for (let size = 4; size <= 128; size += 4) {
        curve.push({ x: size, y: Math.ceil(Math.log2(size)) + 1 });
        linearCurve.push({ x: size, y: size });
      }

      return {
        primaryResultLabel: 'Binary Max Steps',
        primaryResultValue: `${binWorst} checks`,
        secondaryResultLabel: 'Speedup vs Linear',
        secondaryResultValue: `${speedup.toFixed(1)}× faster`,
        steps: [
          `1. Linear search scans up to N = ${n} comparisons in worst case`,
          `2. Binary search halves the array each check: log₂(${n}) = ${Math.log2(n).toFixed(2)}`,
          `3. Worst-case binary steps = ⌈${Math.log2(n).toFixed(2)}⌉ + 1 = ${binWorst} checks (${speedup.toFixed(1)}× speedup)`,
        ],
        sensitivityNote: `Doubling N from ${n} to ${n * 2} doubles linear search time, but adds only +1 single step to Binary Search.`,
        xLabel: 'Sorted Array Size (N)',
        yLabel: 'Worst-Case Comparisons',
        curve,
        currentPoint: { x: n, y: binWorst },
        secondaryCurve: { label: 'Linear O(N)', points: linearCurve },
      };
    },
  },

  fusion: {
    id: 'fusion',
    title: 'D–T Plasma Lawson Ignition Criterion',
    subject: 'Physics',
    equation: '²H + ³H → ⁴He + n + 17.6 MeV   |   Lawson Ratio ∝ n² · f(T)',
    variables: [
      {
        key: 'temp',
        symbol: 'T',
        name: 'Plasma Temperature',
        unit: 'MK',
        min: 30,
        max: 200,
        step: 5,
        defaultValue: 135,
        meaning: 'Core thermal temperature in million Kelvin.',
      },
      {
        key: 'density',
        symbol: 'n',
        name: 'Plasma Density',
        unit: '×10²⁰ m⁻³',
        min: 0.6,
        max: 3.0,
        step: 0.1,
        defaultValue: 1.9,
        meaning: 'Number density of D–T fuel ions in magnetic confinement.',
      },
    ],
    evaluate: (vals) => {
      const temp = vals.temp ?? 135;
      const density = vals.density ?? 1.9;
      const st = computeFusionState(temp, density);

      const curve: FormulaLabCurvePoint[] = [];
      for (let t = 30; t <= 200; t += 5) {
        const s = computeFusionState(t, density);
        curve.push({ x: t, y: Number((s.ignitionRatio * 100).toFixed(1)) });
      }

      return {
        primaryResultLabel: 'Lawson Ignition Ratio',
        primaryResultValue: `${(st.ignitionRatio * 100).toFixed(0)}%`,
        secondaryResultLabel: 'Thermal Power',
        secondaryResultValue: `${st.energyOutputMW} MW`,
        steps: [
          `1. Evaluate thermal barrier tunneling at T = ${temp} MK (requires ≥ 100 MK for ignition)`,
          `2. Scale collision rate quadratically by density n² = (${density.toFixed(1)})² = ${(density * density).toFixed(2)}`,
          `3. Resulting regime: ${st.regime} (${(st.ignitionRatio * 100).toFixed(0)}% of ignition threshold)`,
        ],
        sensitivityNote: st.thresholdReached
          ? `Ignition threshold is satisfied! Reaction rate scales with n², so small density gains dramatically raise fusion output.`
          : `Below ignition threshold. Raise T above 100 MK and density n ≥ 1.6 ×10²⁰ m⁻³ to overcome Coulomb repulsion.`,
        xLabel: 'Plasma Temperature T (MK)',
        yLabel: 'Ignition Ratio (%)',
        curve,
        currentPoint: { x: temp, y: Number((st.ignitionRatio * 100).toFixed(1)) },
      };
    },
  },

  lens: {
    id: 'lens',
    title: 'Cartesian Thin Lens Equation',
    subject: 'Physics',
    equation: '1 / f = 1 / v − 1 / u   |   m = v / u   (u < 0)',
    variables: [
      {
        key: 'f',
        symbol: 'f',
        name: 'Focal Length',
        unit: 'cm',
        min: 6,
        max: 18,
        step: 1,
        defaultValue: 10,
        meaning: 'Positive focal length of a converging convex lens.',
      },
      {
        key: 'uDist',
        symbol: '|u|',
        name: 'Object Distance',
        unit: 'cm',
        min: 4,
        max: 36,
        step: 1,
        defaultValue: 22,
        meaning: 'Distance from object to lens center (Cartesian u = −|u|).',
      },
    ],
    evaluate: (vals) => {
      const f = vals.f ?? 10;
      const uDist = vals.uDist ?? 22;
      const res = computeThinLens(f, uDist);

      const curve: FormulaLabCurvePoint[] = [];
      for (let d = f + 2; d <= 36; d += 1) {
        const pt = computeThinLens(f, d);
        if (pt.v !== null && Math.abs(pt.v) <= 80) {
          curve.push({ x: d, y: Number(pt.v.toFixed(2)) });
        }
      }

      const clampedV = res.v !== null ? Math.max(-60, Math.min(80, res.v)) : 80;
      return {
        primaryResultLabel: 'Image Distance (v)',
        primaryResultValue: res.v === null ? '∞ (Parallel)' : `${res.v > 0 ? '+' : ''}${res.v.toFixed(2)} cm`,
        secondaryResultLabel: 'Magnification (m)',
        secondaryResultValue:
          res.magnification === null
            ? '∞'
            : `${res.magnification > 0 ? '+' : ''}${res.magnification.toFixed(2)}×`,
        steps: [
          `1. Cartesian convention: f = +${f} cm, u = −${uDist} cm`,
          `2. Rearrange: 1/v = 1/${f} + 1/(−${uDist}) = ${(1 / f - 1 / uDist).toFixed(4)} cm⁻¹`,
          res.v === null
            ? `3. 1/v = 0 ⇒ refracted rays emerge parallel (image at infinity)`
            : `3. Invert: v = ${res.v.toFixed(2)} cm, m = v/u = ${res.magnification?.toFixed(2)}× (${res.imageType})`,
        ],
        sensitivityNote:
          uDist > f
            ? `Since |u| > f, a real inverted image forms on the right. Moving the object closer to F pushes the image farther away and magnifies it.`
            : uDist < f
              ? `Since |u| < f, the lens acts as a magnifying glass — forming a virtual, upright, magnified image on the same side as the object.`
              : `At |u| = f, rays exit parallel and never converge.`,
        xLabel: 'Object Distance |u| (cm, real branch |u| > f)',
        yLabel: 'Image Distance v (cm)',
        curve,
        currentPoint: { x: Math.max(f + 2, uDist), y: Number(clampedV.toFixed(2)) },
      };
    },
  },

  wave: {
    id: 'wave',
    title: 'Superposition Resultant Amplitude',
    subject: 'Physics',
    equation: 'A_res = 2A · |cos(Δφ / 2)|',
    variables: [
      {
        key: 'phase',
        symbol: 'Δφ',
        name: 'Phase Difference',
        unit: '°',
        min: 0,
        max: 360,
        step: 5,
        defaultValue: 30,
        meaning: 'Phase offset between two equal-amplitude coherent waves.',
      },
      {
        key: 'amp',
        symbol: 'A',
        name: 'Single Wave Amplitude',
        unit: 'm',
        min: 0.5,
        max: 3.0,
        step: 0.1,
        defaultValue: 1.0,
        meaning: 'Peak displacement of each individual wave.',
      },
    ],
    evaluate: (vals) => {
      const phase = vals.phase ?? 30;
      const amp = vals.amp ?? 1.0;
      const wm = computeWaveMetrics(phase, 1.5);
      const scaledAmp = wm.resultantAmplitude * amp;

      const curve: FormulaLabCurvePoint[] = [];
      for (let deg = 0; deg <= 360; deg += 10) {
        const m = computeWaveMetrics(deg, 1.5);
        curve.push({ x: deg, y: Number((m.resultantAmplitude * amp).toFixed(3)) });
      }

      return {
        primaryResultLabel: 'Resultant Amplitude',
        primaryResultValue: `${scaledAmp.toFixed(2)} m`,
        secondaryResultLabel: 'Interference Mode',
        secondaryResultValue: wm.interferenceType,
        steps: [
          `1. Half-phase angle: Δφ / 2 = ${phase}° / 2 = ${(phase / 2).toFixed(1)}°`,
          `2. Compute |cos(${(phase / 2).toFixed(1)}°)| = ${Math.abs(Math.cos(wm.phaseRad / 2)).toFixed(3)}`,
          `3. Multiply by 2A = ${(2 * amp).toFixed(1)} m ⇒ A_res = ${scaledAmp.toFixed(2)} m (${wm.interferenceType})`,
        ],
        sensitivityNote: `Constructive peaks occur at Δφ = 0° and 360° (A_res = ${(2 * amp).toFixed(1)} m); complete destructive cancellation occurs at Δφ = 180° (A_res = 0).`,
        xLabel: 'Phase Difference Δφ (°)',
        yLabel: 'Resultant Amplitude (m)',
        curve,
        currentPoint: { x: phase, y: Number(scaledAmp.toFixed(3)) },
      };
    },
  },

  pendulum: {
    id: 'pendulum',
    title: 'Simple Pendulum Period & Energy',
    subject: 'Physics',
    equation: 'T = 2π √(L / g)   |   E_total = mgL(1 − cos θ_max)',
    variables: [
      {
        key: 'L',
        symbol: 'L',
        name: 'String Length',
        unit: 'm',
        min: 0.5,
        max: 3.0,
        step: 0.1,
        defaultValue: 1.4,
        meaning: 'Distance from pivot to center of mass of the bob.',
      },
      {
        key: 'g',
        symbol: 'g',
        name: 'Gravity',
        unit: 'm/s²',
        min: 1.62,
        max: 24.8,
        step: 0.1,
        defaultValue: 9.81,
        meaning: 'Gravitational acceleration (Moon ≈ 1.62, Earth = 9.81).',
      },
    ],
    evaluate: (vals) => {
      const L = vals.L ?? 1.4;
      const g = vals.g ?? 9.81;
      const st = computePendulumState(L, g, 0, 42, 1.0);

      const curve: FormulaLabCurvePoint[] = [];
      for (let len = 0.4; len <= 3.0; len += 0.1) {
        const s = computePendulumState(len, g, 0, 42, 1.0);
        curve.push({ x: Number(len.toFixed(1)), y: Number(s.period.toFixed(3)) });
      }

      return {
        primaryResultLabel: 'Period (T)',
        primaryResultValue: `${st.period.toFixed(3)} s`,
        secondaryResultLabel: 'Total Energy (1 kg)',
        secondaryResultValue: `${st.totalEnergy.toFixed(2)} J`,
        steps: [
          `1. Compute length-to-gravity ratio: L / g = ${L.toFixed(1)} / ${g.toFixed(2)} = ${(L / g).toFixed(4)} s²`,
          `2. Take square root and multiply by 2π: T = 2π × ${Math.sqrt(L / g).toFixed(3)} = ${st.period.toFixed(3)} s`,
          `3. Max energy at 42° release (m = 1 kg): E = 1 × ${g.toFixed(2)} × ${L.toFixed(1)} × (1 − cos 42°) = ${st.totalEnergy.toFixed(2)} J`,
        ],
        sensitivityNote: `Period scales as √L — you must quadruple string length L to double the oscillation period T. Increasing gravity g speeds up the swing.`,
        xLabel: 'String Length L (m)',
        yLabel: 'Period T (s)',
        curve,
        currentPoint: { x: L, y: Number(st.period.toFixed(3)) },
      };
    },
  },

  sorting: {
    id: 'sorting',
    title: 'Sorting Complexity: O(n²) vs O(n log₂ n)',
    subject: 'Computer Science',
    equation: 'Bubble ≈ n(n−1)/2   vs.   Quick ≈ n · log₂(n)',
    variables: [
      {
        key: 'n',
        symbol: 'n',
        name: 'Input Elements',
        unit: 'items',
        min: 8,
        max: 100,
        step: 4,
        defaultValue: 32,
        meaning: 'Number of unsorted array elements.',
      },
    ],
    evaluate: (vals) => {
      const n = Math.round(vals.n ?? 32);
      const bubbleOps = Math.round((n * (n - 1)) / 2);
      const quickOps = Math.round(n * Math.log2(n));
      const ratio = bubbleOps / Math.max(1, quickOps);

      const curve: FormulaLabCurvePoint[] = [];
      const bubbleCurve: FormulaLabCurvePoint[] = [];
      for (let k = 8; k <= 100; k += 4) {
        curve.push({ x: k, y: Math.round(k * Math.log2(k)) });
        bubbleCurve.push({ x: k, y: Math.round((k * (k - 1)) / 2) });
      }

      return {
        primaryResultLabel: 'Quick Sort (~n log₂ n)',
        primaryResultValue: `${quickOps} ops`,
        secondaryResultLabel: 'Bubble Sort (~n²/2)',
        secondaryResultValue: `${bubbleOps} ops`,
        steps: [
          `1. Bubble Sort average/worst pairs: ${n} × (${n} − 1) / 2 = ${bubbleOps} comparisons`,
          `2. Quick Sort average partitions: ${n} × log₂(${n}) ≈ ${quickOps} comparisons`,
          `3. Efficiency advantage at n = ${n}: Quick Sort does ${ratio.toFixed(1)}× fewer operations`,
        ],
        sensitivityNote: `Because quadratic n² grows much faster than n log₂ n, increasing n from ${n} to ${Math.min(100, n * 2)} widens Quick Sort’s lead rapidly.`,
        xLabel: 'Input Size (n)',
        yLabel: 'Estimated Operations',
        curve,
        currentPoint: { x: n, y: quickOps },
        secondaryCurve: { label: 'Bubble O(n²)', points: bubbleCurve },
      };
    },
  },

  newtons_laws: {
    id: 'newtons_laws',
    title: "Newton's Second Law (F_net = m · a)",
    subject: 'Physics',
    equation: 'a = (F_applied − μ · m · g) / m',
    variables: [
      { key: 'F', symbol: 'F', name: 'Applied Force', unit: 'N', min: 0, max: 80, step: 2, defaultValue: 32, meaning: 'Horizontal push force.' },
      { key: 'm', symbol: 'm', name: 'Mass', unit: 'kg', min: 1, max: 16, step: 0.5, defaultValue: 4, meaning: 'Inertial mass resisting acceleration.' },
      { key: 'mu', symbol: 'μ', name: 'Friction Coeff.', unit: '', min: 0, max: 0.6, step: 0.05, defaultValue: 0.15, meaning: 'Surface friction multiplier.' },
    ],
    evaluate: (vals) => {
      const F = vals.F ?? 32;
      const m = vals.m ?? 4;
      const mu = vals.mu ?? 0.15;
      const s = computeNewtonState(F, m, mu, 0);
      const curve: FormulaLabCurvePoint[] = [];
      for (let f = 0; f <= 80; f += 4) {
        curve.push({ x: f, y: Number(computeNewtonState(f, m, mu, 0).acceleration.toFixed(3)) });
      }
      return {
        primaryResultLabel: 'Acceleration (a)',
        primaryResultValue: `${s.acceleration.toFixed(2)} m/s²`,
        secondaryResultLabel: 'Net Force (F_net)',
        secondaryResultValue: `${s.netForce.toFixed(1)} N`,
        steps: [
          `1. Max static friction: f_max = ${mu.toFixed(2)} × ${m.toFixed(1)} × 9.81 = ${s.maxStaticFriction.toFixed(2)} N`,
          `2. Net force: F_net = ${s.moving ? `${F.toFixed(1)} − ${s.maxStaticFriction.toFixed(2)}` : '0 (static equilibrium)'} = ${s.netForce.toFixed(2)} N`,
          `3. Acceleration: a = ${s.netForce.toFixed(2)} / ${m.toFixed(1)} = ${s.acceleration.toFixed(2)} m/s²`,
        ],
        sensitivityNote: s.moving
          ? `Above the ${s.maxStaticFriction.toFixed(1)} N threshold, every +10 N adds ${(10 / m).toFixed(2)} m/s² of acceleration.`
          : `Applied force must exceed ${s.maxStaticFriction.toFixed(1)} N before acceleration becomes nonzero.`,
        xLabel: 'Applied Force F (N)',
        yLabel: 'Acceleration a (m/s²)',
        curve,
        currentPoint: { x: F, y: s.acceleration },
      };
    },
  },

  ohms_law: {
    id: 'ohms_law',
    title: "Ohm's Law & Circuit Power",
    subject: 'Physics',
    equation: 'I = V / R   |   P = V · I = V² / R',
    variables: [
      { key: 'V', symbol: 'V', name: 'Voltage', unit: 'V', min: 1, max: 30, step: 1, defaultValue: 12, meaning: 'DC potential difference across load.' },
      { key: 'R', symbol: 'R', name: 'Resistance', unit: 'Ω', min: 2, max: 40, step: 1, defaultValue: 10, meaning: 'Load resistance opposing current.' },
    ],
    evaluate: (vals) => {
      const V = vals.V ?? 12;
      const R = vals.R ?? 10;
      const s = computeOhmsLaw(V, R);
      const curve: FormulaLabCurvePoint[] = [];
      for (let r = 2; r <= 40; r += 2) {
        curve.push({ x: r, y: Number((V / r).toFixed(3)) });
      }
      return {
        primaryResultLabel: 'Current (I)',
        primaryResultValue: `${s.current.toFixed(2)} A`,
        secondaryResultLabel: 'Power (P)',
        secondaryResultValue: `${s.power.toFixed(1)} W`,
        steps: [
          `1. Current: I = V / R = ${V.toFixed(1)} / ${R.toFixed(1)} = ${s.current.toFixed(2)} A`,
          `2. Power: P = V · I = ${V.toFixed(1)} × ${s.current.toFixed(2)} = ${s.power.toFixed(1)} W`,
          `3. Operating regime: ${s.regime}`,
        ],
        sensitivityNote: `Because I ∝ 1/R, halving resistance from ${R} Ω to ${Math.max(1, R / 2).toFixed(0)} Ω doubles current and thermal power.`,
        xLabel: 'Resistance R (Ω)',
        yLabel: 'Current I (A)',
        curve,
        currentPoint: { x: R, y: s.current },
      };
    },
  },

  induction: {
    id: 'induction',
    title: "Faraday's Law Peak Induced EMF",
    subject: 'Physics',
    equation: '|ε_max| = N · B · A · (max coupling slope) · ω',
    variables: [
      { key: 'N', symbol: 'N', name: 'Coil Turns', unit: 'turns', min: 10, max: 140, step: 5, defaultValue: 60, meaning: 'Wire loops linked by changing flux.' },
      { key: 'B', symbol: 'B', name: 'Magnetic Field', unit: 'T', min: 0.1, max: 2.0, step: 0.1, defaultValue: 0.8, meaning: 'Peak field strength of magnet.' },
      { key: 'f', symbol: 'f', name: 'Motion Speed', unit: 'Hz', min: 0.1, max: 2.0, step: 0.1, defaultValue: 0.7, meaning: 'Magnet oscillation cycles per second.' },
    ],
    evaluate: (vals) => {
      const N = vals.N ?? 60;
      const B = vals.B ?? 0.8;
      const f = vals.f ?? 0.7;
      const peak = computeInductionState(B, N, f, 0).peakEmfVolts;
      const curve: FormulaLabCurvePoint[] = [];
      for (let hz = 0.1; hz <= 2.01; hz += 0.1) {
        curve.push({ x: Number(hz.toFixed(1)), y: Number(computeInductionState(B, N, hz, 0).peakEmfVolts.toFixed(3)) });
      }
      return {
        primaryResultLabel: 'Peak Induced EMF',
        primaryResultValue: `${peak.toFixed(2)} V`,
        secondaryResultLabel: 'Peak Coil Current (10 Ω)',
        secondaryResultValue: `${(peak / 10).toFixed(2)} A`,
        steps: [
          `1. Max single-loop flux Φ_max = B · A = ${B.toFixed(1)} × 0.04 = ${(B * 0.04).toFixed(4)} Wb`,
          `2. Angular speed ω = 2πf = ${(2 * Math.PI * f).toFixed(2)} rad/s`,
          `3. Peak EMF scales linearly with N, B, and f → ${peak.toFixed(2)} V`,
        ],
        sensitivityNote: `Setting f = 0 Hz stops all flux change, driving induced EMF strictly to 0 V even with B = ${B.toFixed(1)} T.`,
        xLabel: 'Oscillation Frequency f (Hz)',
        yLabel: 'Peak EMF |ε| (V)',
        curve,
        currentPoint: { x: f, y: peak },
      };
    },
  },

  reaction_rates: {
    id: 'reaction_rates',
    title: 'Arrhenius Kinetics & Half-Life',
    subject: 'Chemistry',
    equation: 'k = A · e^(−Eₐ / RT)   |   t₁/₂ = ln(2) / k',
    variables: [
      { key: 'T', symbol: 'T', name: 'Temperature', unit: '°C', min: 10, max: 90, step: 5, defaultValue: 35, meaning: 'Thermal kinetic energy of reactants.' },
      { key: 'conc', symbol: '[A]₀', name: 'Initial Conc.', unit: 'M', min: 0.4, max: 3.0, step: 0.2, defaultValue: 1.6, meaning: 'Starting molar concentration.' },
      { key: 'cat', symbol: 'Cat', name: 'Catalyst (0=Off, 1=On)', unit: '', min: 0, max: 1, step: 1, defaultValue: 0, meaning: 'Lowers activation barrier by 28%.' },
    ],
    evaluate: (vals) => {
      const T = vals.T ?? 35;
      const conc = vals.conc ?? 1.6;
      const cat = (vals.cat ?? 0) >= 0.5;
      const s = computeReactionRateState(T, conc, cat);
      const curve: FormulaLabCurvePoint[] = [];
      for (let t = 0; t <= 10; t += 0.5) {
        curve.push({ x: t, y: Number(s.concentrationAt(t).toFixed(3)) });
      }
      return {
        primaryResultLabel: 'Half-Life (t₁/₂)',
        primaryResultValue: s.halfLifeSec > 200 ? `${s.halfLifeSec.toFixed(0)} s` : `${s.halfLifeSec.toFixed(2)} s`,
        secondaryResultLabel: 'Initial Rate (k·[A]₀)',
        secondaryResultValue: `${s.initialRate.toFixed(3)} M/s`,
        steps: [
          `1. Effective Eₐ = ${s.activationEnergyKJ.toFixed(1)} kJ/mol (${cat ? 'Catalyst ON' : 'Uncatalyzed'})`,
          `2. Arrhenius k at ${(T + 273.15).toFixed(1)} K → ${s.rateConstant.toFixed(4)} s⁻¹`,
          `3. First-order half-life t₁/₂ = ln(2) / k = ${s.halfLifeSec.toFixed(2)} s`,
        ],
        sensitivityNote: `Notice t₁/₂ depends on temperature T and Eₐ — changing [A]₀ scales initial rate without altering half-life.`,
        xLabel: 'Time t (s)',
        yLabel: 'Reactant [A] (M)',
        curve,
        currentPoint: { x: Math.min(10, s.halfLifeSec), y: s.concentrationAt(Math.min(10, s.halfLifeSec)) },
      };
    },
  },

  probability: {
    id: 'probability',
    title: 'Binomial Mean, Variance & PMF',
    subject: 'Mathematics',
    equation: 'μ = n · p   |   σ = √(n · p · (1 − p))',
    variables: [
      { key: 'n', symbol: 'n', name: 'Trials', unit: '', min: 4, max: 20, step: 1, defaultValue: 12, meaning: 'Independent Bernoulli trials.' },
      { key: 'p', symbol: 'p', name: 'Success Prob.', unit: '', min: 0.05, max: 0.95, step: 0.05, defaultValue: 0.5, meaning: 'Single-trial success chance.' },
    ],
    evaluate: (vals) => {
      const n = Math.round(vals.n ?? 12);
      const p = vals.p ?? 0.5;
      const s = computeBinomialStats(n, p);
      const curve: FormulaLabCurvePoint[] = s.pmf.map((prob, k) => ({
        x: k,
        y: Number((prob * 100).toFixed(2)),
      }));
      return {
        primaryResultLabel: 'Expected Mean (μ)',
        primaryResultValue: `${s.mean.toFixed(2)}`,
        secondaryResultLabel: 'Std. Dev. (σ)',
        secondaryResultValue: `${s.stdDev.toFixed(2)}`,
        steps: [
          `1. Mean μ = n · p = ${n} × ${p.toFixed(2)} = ${s.mean.toFixed(2)}`,
          `2. Variance σ² = ${n} × ${p.toFixed(2)} × ${(1 - p).toFixed(2)} = ${s.variance.toFixed(2)}`,
          `3. Std. Dev. σ = √${s.variance.toFixed(2)} = ${s.stdDev.toFixed(2)}`,
        ],
        sensitivityNote: `Variance is maximized at p = 0.50 (${(n * 0.25).toFixed(2)}) and approaches zero as outcomes become nearly certain.`,
        xLabel: 'Successes k',
        yLabel: 'Probability P(X = k) %',
        curve,
        currentPoint: {
          x: Math.round(s.mean),
          y: Number(((s.pmf[Math.round(s.mean)] ?? 0) * 100).toFixed(2)),
        },
      };
    },
  },
};

export const FORMULA_LAB_LIST: FormulaLabSpec[] = Object.values(FORMULA_LAB_SPECS);

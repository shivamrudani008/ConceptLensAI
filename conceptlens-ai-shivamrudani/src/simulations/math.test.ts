import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeProjectileMetrics,
  computeProjectilePosition,
  computeRiemannSum,
  generateSearchTrace,
  SEARCH_ARRAY,
  computeFusionState,
  computeThinLens,
  computeWaveMetrics,
  computePendulumState,
  generateBubbleSortFrames,
  generateQuickSortFrames,
  INITIAL_SORT_DATA,
  computeNewtonState,
  computeOhmsLaw,
  computeInductionState,
  computeReactionRateState,
  computeBinomialStats,
} from './math';

test('Projectile Motion computes accurate range, max height, and flight time at 45°', () => {
  const m = computeProjectileMetrics(45, 20, 9.81);
  assert.ok(Math.abs(m.range - 400 / 9.81) < 0.05);
  assert.ok(Math.abs(m.maxHeight - 200 / (2 * 9.81)) < 0.05);
  assert.ok(Math.abs(m.flightTime - (2 * 20 * Math.SQRT1_2) / 9.81) < 0.05);

  const apex = computeProjectilePosition(45, 20, m.flightTime / 2, 9.81);
  assert.ok(Math.abs(apex.y - m.maxHeight) < 0.05);
  assert.ok(Math.abs(apex.x - m.range / 2) < 0.05);
});

test('Riemann Sum converges to exact integral of f(x) = 0.2x² + 1 on [0, 5]', () => {
  const coarse = computeRiemannSum(4);
  const fine = computeRiemannSum(40);
  const expectedExact = (0.2 / 3) * 125 + 5; // 13.3333...
  assert.ok(Math.abs(coarse.exactArea - expectedExact) < 1e-6);
  assert.ok(fine.error < coarse.error);
  assert.ok(fine.error < 0.01);
});

test('Binary Search outperforms Linear Search on high-index targets', () => {
  const target = SEARCH_ARRAY[14]; // 91
  const trace = generateSearchTrace(target);
  assert.equal(trace.targetIndex, 14);
  assert.equal(trace.linearIndices.length, 15);
  assert.ok(trace.binarySteps.length <= 5);
  assert.equal(trace.binarySteps.at(-1)?.found, true);
});

test('Nuclear Fusion distinguishes sub-critical vs ignition regimes', () => {
  const cold = computeFusionState(40, 0.8);
  assert.equal(cold.thresholdReached, false);
  assert.equal(cold.regime, 'Sub-Critical Plasma');

  const hotDense = computeFusionState(150, 2.0);
  assert.equal(hotDense.thresholdReached, true);
  assert.equal(hotDense.regime, 'Fusion Ignition');
  assert.ok(hotDense.energyOutputMW > cold.energyOutputMW);
});

test('Thin Lens Formula follows Cartesian 1/f = 1/v - 1/u accurately', () => {
  // Real & Inverted: f = 10, u = -25 => 1/v = 1/10 - 1/25 = 3/50 => v = 16.6667, m = -0.6667
  const realCase = computeThinLens(10, 25);
  assert.equal(realCase.imageType, 'Real & Inverted');
  assert.ok(realCase.v !== null && Math.abs(realCase.v - 50 / 3) < 1e-4);
  assert.ok(realCase.magnification !== null && Math.abs(realCase.magnification - -2 / 3) < 1e-4);

  // Virtual & Upright: f = 10, u = -6 => 1/v = 1/10 - 1/6 = -4/60 => v = -15, m = +2.5
  const virtualCase = computeThinLens(10, 6);
  assert.equal(virtualCase.imageType, 'Virtual & Upright');
  assert.ok(virtualCase.v !== null && Math.abs(virtualCase.v - -15) < 1e-4);
  assert.ok(virtualCase.magnification !== null && Math.abs(virtualCase.magnification - 2.5) < 1e-4);

  // At focal point: f = 10, u = -10 => v = null (infinity)
  const infCase = computeThinLens(10, 10);
  assert.equal(infCase.v, null);
  assert.equal(infCase.imageType, 'At Infinity (Parallel Rays)');
});

test('Wave Interference identifies constructive (0°) and destructive (180°) superposition', () => {
  const constructive = computeWaveMetrics(0, 2.0);
  assert.equal(constructive.interferenceType, 'Constructive');
  assert.ok(Math.abs(constructive.resultantAmplitude - 2) < 1e-6);

  const destructive = computeWaveMetrics(180, 2.0);
  assert.equal(destructive.interferenceType, 'Destructive');
  assert.ok(destructive.resultantAmplitude < 1e-6);
});

test('Pendulum Energy conserves KE + PE = Total Energy across oscillation cycle', () => {
  const length = 1.5;
  const g = 9.81;
  const s0 = computePendulumState(length, g, 0);
  const sQuarter = computePendulumState(length, g, s0.period / 4);
  const sEighth = computePendulumState(length, g, s0.period / 8);

  assert.ok(Math.abs(s0.kineticEnergy) < 1e-6);
  assert.ok(Math.abs(s0.potentialEnergy - s0.totalEnergy) < 1e-6);
  assert.ok(Math.abs(sQuarter.potentialEnergy) < 1e-6);
  assert.ok(Math.abs(sQuarter.kineticEnergy - sQuarter.totalEnergy) < 1e-6);
  assert.ok(
    Math.abs(sEighth.kineticEnergy + sEighth.potentialEnergy - sEighth.totalEnergy) < 1e-6,
  );
});

test('Sorting Race sorts identically and Quick Sort uses fewer comparisons than Bubble Sort', () => {
  const expectedSorted = [...INITIAL_SORT_DATA].sort((a, b) => a - b);
  const bubble = generateBubbleSortFrames(INITIAL_SORT_DATA);
  const quick = generateQuickSortFrames(INITIAL_SORT_DATA);

  assert.deepEqual(bubble.at(-1)?.values, expectedSorted);
  assert.deepEqual(quick.at(-1)?.values, expectedSorted);
  assert.ok((quick.at(-1)?.comparisons ?? 999) < (bubble.at(-1)?.comparisons ?? 0));
});

test("Newton's Laws respects static friction threshold and computes F_net = m * a", () => {
  const staticCase = computeNewtonState(5, 5, 0.25, 1.0, 9.81);
  assert.equal(staticCase.moving, false);
  assert.equal(staticCase.acceleration, 0);
  assert.equal(staticCase.netForce, 0);

  const movingCase = computeNewtonState(40, 5, 0.2, 2.0, 9.81);
  assert.equal(movingCase.moving, true);
  assert.ok(Math.abs(movingCase.frictionForce - 5 * 9.81 * 0.2) < 1e-4);
  assert.ok(Math.abs(movingCase.acceleration - movingCase.netForce / 5) < 1e-6);
});

test("Ohm's Law computes current, power, and thermal warning regimes", () => {
  const safe = computeOhmsLaw(10, 20);
  assert.ok(Math.abs(safe.current - 0.5) < 1e-6);
  assert.ok(Math.abs(safe.power - 5) < 1e-6);
  assert.equal(safe.regime, 'Safe Load');

  const hot = computeOhmsLaw(30, 5);
  assert.ok(Math.abs(hot.current - 6) < 1e-6);
  assert.equal(hot.regime, 'Thermal Warning');
});

test('Electromagnetic Induction peak EMF scales linearly with turns N and field B', () => {
  const base = computeInductionState(0.5, 50, 1.0, 0.1);
  const doubledTurns = computeInductionState(0.5, 100, 1.0, 0.1);
  const doubledField = computeInductionState(1.0, 50, 1.0, 0.1);

  assert.ok(Math.abs(doubledTurns.peakEmfVolts / base.peakEmfVolts - 2) < 1e-6);
  assert.ok(Math.abs(doubledField.peakEmfVolts / base.peakEmfVolts - 2) < 1e-6);
});

test('Chemical Reaction Rates increase with temperature and catalyst lowers activation energy', () => {
  const cool = computeReactionRateState(20, 1.0, false);
  const warm = computeReactionRateState(60, 1.0, false);
  const catalyzed = computeReactionRateState(20, 1.0, true);

  assert.ok(warm.rateConstant > cool.rateConstant);
  assert.ok(warm.halfLifeSec < cool.halfLifeSec);
  assert.ok(catalyzed.activationEnergyKJ < cool.activationEnergyKJ);
  assert.ok(catalyzed.rateConstant > cool.rateConstant);
});

test('Binomial Probability PMF sums to 1 with exact mean and variance', () => {
  const stats = computeBinomialStats(10, 0.4);
  const sum = stats.pmf.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-6);
  assert.ok(Math.abs(stats.mean - 4) < 1e-6);
  assert.ok(Math.abs(stats.variance - 2.4) < 1e-6);
});

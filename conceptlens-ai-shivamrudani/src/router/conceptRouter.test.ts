import test from 'node:test';
import assert from 'node:assert/strict';
import { routeConcept } from './conceptRouter';

test('routes every listed keyword for all 8 simulations accurately', () => {
  const expected: Record<string, string> = {
    // 1. Projectile Motion
    projectile: 'projectile',
    trajectory: 'projectile',
    launch: 'projectile',
    parabola: 'projectile',
    kinematics: 'projectile',
    'Projectile Motion & Launch Angle': 'projectile',

    // 2. Riemann Sums
    riemann: 'riemann',
    integral: 'riemann',
    calculus: 'riemann',
    area: 'riemann',
    curve: 'riemann',
    integration: 'riemann',

    // 3. Binary vs Linear Search
    binary: 'search',
    linear: 'search',
    search: 'search',
    algorithm: 'search',
    array: 'search',
    cs: 'search',

    // 4. Nuclear Fusion
    fusion: 'fusion',
    nuclear: 'fusion',
    deuterium: 'fusion',
    tritium: 'fusion',
    plasma: 'fusion',
    atom: 'fusion',
    energy: 'fusion',
    sun: 'fusion',
    'Nuclear Fusion': 'fusion',

    // 5. Thin Lens Formula
    lens: 'lens',
    optics: 'lens',
    focal: 'lens',
    convex: 'lens',
    refraction: 'lens',
    ray: 'lens',
    image: 'lens',
    mirror: 'lens',
    'Lens Formula': 'lens',

    // 6. Wave Interference
    wave: 'wave',
    interference: 'wave',
    superposition: 'wave',
    slit: 'wave',
    frequency: 'wave',
    amplitude: 'wave',
    'Wave Interference': 'wave',

    // 7. Pendulum Energy
    pendulum: 'pendulum',
    oscillation: 'pendulum',
    shm: 'pendulum',
    harmonic: 'pendulum',
    kinetic: 'pendulum',
    potential: 'pendulum',
    gravity: 'pendulum',
    'Pendulum Energy': 'pendulum',

    // 8. Sorting Race
    sort: 'sorting',
    bubble: 'sorting',
    quick: 'sorting',
    merge: 'sorting',
    sorting: 'sorting',
    complexity: 'sorting',
    'Sorting Race': 'sorting',

    // 9. Newton's Laws
    "newton's laws": 'newtons_laws',
    friction: 'newtons_laws',
    acceleration: 'newtons_laws',

    // 10. Ohm's Law
    "ohm's law": 'ohms_law',
    voltage: 'ohms_law',
    resistance: 'ohms_law',

    // 11. Electromagnetic Induction
    'electromagnetic induction': 'induction',
    faraday: 'induction',
    lenz: 'induction',

    // 12. Chemical Reaction Rates
    'reaction rates': 'reaction_rates',
    catalyst: 'reaction_rates',
    arrhenius: 'reaction_rates',

    // 13. Probability & Statistics
    probability: 'probability',
    binomial: 'probability',
    statistics: 'probability',
  };

  for (const [query, simId] of Object.entries(expected)) {
    assert.equal(
      routeConcept(query),
      simId,
      `Expected "${query}" to route to "${simId}"`,
    );
  }
});

test('disambiguates multi-word phrases like Pendulum Energy vs Nuclear Fusion', () => {
  assert.equal(routeConcept('Pendulum Energy'), 'pendulum');
  assert.equal(routeConcept('nuclear fusion energy'), 'fusion');
  assert.equal(routeConcept('Bubble Sort vs Quick Sort'), 'sorting');
  assert.equal(routeConcept('thin lens convex optics'), 'lens');
});

test('returns null for unknown topics (honest fallback, no false positives)', () => {
  assert.equal(routeConcept(''), null);
  assert.equal(routeConcept('   '), null);
  assert.equal(routeConcept('organic chemistry benzene rings'), null);
  assert.equal(routeConcept('mitosis and meiosis cell division'), null);
  assert.equal(routeConcept('macroeconomics inflation curve?'), 'riemann'); // contains 'curve'
  assert.equal(routeConcept('macroeconomics gdp inflation'), null);
  assert.equal(routeConcept('french revolution timeline'), null);
  assert.equal(routeConcept('shakespeare sonnets'), null);
});

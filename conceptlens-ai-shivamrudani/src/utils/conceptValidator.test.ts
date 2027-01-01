import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkNumericalAnswer,
  slugifyTopic,
  validateAdaptiveQuestions,
  validateGeneratedConcept,
} from './conceptValidator';

test('validateGeneratedConcept accepts well-formed 14-part STEM concept', () => {
  const raw = {
    isSupportedStem: true,
    title: 'Electromagnetic Induction',
    subject: 'Physics',
    topicCategory: 'Electromagnetism',
    difficulty: 'Intermediate',
    shortIntro: 'Changing magnetic flux induces an electromotive force.',
    simpleExplanation: 'Moving a magnet near a coil pushes electrons around the wire.',
    detailedExplanation: 'By Faraday’s law, EMF equals the negative rate of change of magnetic flux.',
    importantPrinciples: ['Faraday’s Law', 'Lenz’s Law'],
    formulas: [{ name: 'Faraday’s Law', equation: 'ε = -N (dΦ_B / dt)', context: 'Coil of N turns' }],
    formulaVariables: [{ symbol: 'Φ_B', name: 'Magnetic Flux', unit: 'Wb', meaning: 'B · A · cos(θ)' }],
    examples: [
      {
        title: 'Induced EMF in a 50-turn coil',
        steps: ['Given N = 50, ΔΦ = 0.04 Wb, Δt = 0.2 s', 'ε = -50 × (0.04 / 0.2) = -10 V'],
        conclusion: 'Magnitude of induced EMF is 10 V.',
      },
    ],
    realWorldApplications: ['Electric generators', 'Induction cooktops'],
    commonMisconceptions: [
      {
        misconception: 'A strong static magnet induces current.',
        correction: 'Only a CHANGING magnetic flux induces current.',
      },
    ],
    visualization: {
      kind: 'graph',
      title: 'Induced EMF vs Rate of Flux Change',
      rationale: 'Linear proportionality between dΦ/dt and EMF.',
      graph: {
        xLabel: 'dΦ/dt (Wb/s)',
        yLabel: '|ε| (V)',
        equationLabel: '|ε| = N · |dΦ/dt|',
        points: [
          { x: 0, y: 0 },
          { x: 0.2, y: 10 },
          { x: 0.4, y: 20 },
          { x: 0.6, y: 30 },
        ],
      },
    },
    quiz: [
      {
        difficulty: 'easy',
        kind: 'mcq',
        prompt: 'What causes an induced EMF in a closed loop?',
        options: ['Static magnetic field', 'Changing magnetic flux', 'Constant temperature', 'Copper color'],
        correctIndex: 1,
        hint: 'Think about dΦ/dt.',
        explanation: 'Faraday’s Law requires magnetic flux to change over time.',
      },
      {
        difficulty: 'hard',
        kind: 'numerical',
        prompt: 'A 10-turn coil sees flux change by 0.5 Wb in 0.5 s. Find |ε| in volts.',
        expectedValue: 10,
        tolerance: 0.1,
        unit: 'V',
        hint: 'Use |ε| = N * ΔΦ / Δt.',
        explanation: '10 × (0.5 / 0.5) = 10 V.',
      },
    ],
  };

  const validated = validateGeneratedConcept(raw, 'Electromagnetic Induction');
  assert.ok(validated);
  assert.equal(validated.isSupportedStem, true);
  assert.equal(validated.slug, 'electromagnetic-induction');
  assert.equal(validated.visualization.kind, 'graph');
  assert.equal(validated.quiz.length, 2);
  assert.equal(validated.quiz[1].kind, 'numerical');
});

test('validateGeneratedConcept handles non-STEM honest fallback cleanly', () => {
  const res = validateGeneratedConcept(
    {
      isSupportedStem: false,
      title: 'Celebrity Gossip',
      unsupportedReason: 'This topic is not a STEM academic subject.',
    },
    'Celebrity Gossip',
  );
  assert.ok(res);
  assert.equal(res.isSupportedStem, false);
  assert.match(res.unsupportedReason ?? '', /not a STEM/i);
});

test('validateGeneratedConcept rejects critically empty payloads and filters bad quiz keys', () => {
  assert.equal(validateGeneratedConcept(null, 'test'), null);
  assert.equal(validateGeneratedConcept({ isSupportedStem: true }, 'test'), null);

  const qs = validateAdaptiveQuestions(
    [
      {
        difficulty: 'easy',
        kind: 'mcq',
        prompt: 'Out of bounds answer key?',
        options: ['A', 'B'],
        correctIndex: 5, // invalid!
        explanation: 'Should be dropped.',
      },
      {
        difficulty: 'medium',
        kind: 'mcq',
        prompt: 'Valid question',
        options: ['Yes', 'No'],
        correctIndex: 0,
        explanation: 'Valid explanation.',
      },
    ],
    'sample',
  );
  assert.equal(qs.length, 1);
  assert.equal(qs[0].prompt, 'Valid question');
});

test('checkNumericalAnswer validates numeric tolerance deterministically', () => {
  assert.deepEqual(checkNumericalAnswer('9.81', 9.8, 0.05), {
    validFormat: true,
    isCorrect: true,
    parsedValue: 9.81,
  });
  assert.deepEqual(checkNumericalAnswer('12.5', 9.8, 0.05), {
    validFormat: true,
    isCorrect: false,
    parsedValue: 12.5,
  });
  assert.equal(checkNumericalAnswer('abc', 10, 0.1).validFormat, false);
  assert.equal(slugifyTopic('  Fourier Transform (FFT)  '), 'fourier-transform-fft');
});

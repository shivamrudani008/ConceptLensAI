import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardStats,
  computeLearningAnalytics,
  createEmptyDashboardState,
  getSuggestedTopics,
  loadDashboardState,
  markPredictionCompared,
  recordPredictionAttempt,
  recordQuizAttempt,
  recordRecentConcept,
  saveDashboardState,
  toggleSavedConcept,
  updatePreferences,
} from './storage';

test('Dashboard state records recent concepts, toggles saved items, and computes quiz mastery', () => {
  let state = createEmptyDashboardState();
  state = recordRecentConcept(state, {
    key: 'sim:projectile',
    kind: 'predefined',
    simId: 'projectile',
    title: 'Projectile Motion & Launch Angle',
    subject: 'Physics',
  });
  state = toggleSavedConcept(state, {
    key: 'sim:projectile',
    kind: 'predefined',
    simId: 'projectile',
    title: 'Projectile Motion & Launch Angle',
    subject: 'Physics',
  });
  state = recordQuizAttempt(state, {
    conceptKey: 'sim:projectile',
    conceptTitle: 'Projectile Motion',
    subject: 'Physics',
    difficulty: 'medium',
    mode: 'assisted',
    score: 2,
    total: 3,
  });

  const stats = computeDashboardStats(state);
  assert.equal(stats.totalExplored, 1);
  assert.equal(stats.totalSaved, 1);
  assert.equal(stats.completedCount, 1);
  assert.equal(stats.averageQuizPercent, 67);

  // Toggle saved off
  state = toggleSavedConcept(state, {
    key: 'sim:projectile',
    kind: 'predefined',
    simId: 'projectile',
    title: 'Projectile Motion & Launch Angle',
    subject: 'Physics',
  });
  assert.equal(state.saved.length, 0);
});

test('Dashboard persists cleanly to mock storage and returns unvisited suggestions', () => {
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  let state = createEmptyDashboardState();
  state = recordRecentConcept(state, {
    key: 'ai:fourier-transform',
    kind: 'dynamic',
    title: 'Fourier Transform',
    subject: 'Mathematics',
  });
  saveDashboardState(state, mockStorage);

  const loaded = loadDashboardState(mockStorage);
  assert.equal(loaded.recent.length, 1);
  assert.equal(loaded.recent[0].title, 'Fourier Transform');

  const suggestions = getSuggestedTopics(loaded);
  assert.equal(suggestions.length, 4);
  assert.ok(!suggestions.some((s) => s.title === 'Fourier Transform'));
});

test('Learning Analytics computes exact Completion-Learning Gap and prediction accuracy', () => {
  let state = createEmptyDashboardState();
  state = recordQuizAttempt(state, {
    conceptKey: 'sim:newtons_laws',
    conceptTitle: "Newton's Laws",
    subject: 'Physics',
    difficulty: 'easy',
    mode: 'assisted',
    score: 4,
    total: 4, // 100%
  });
  state = recordQuizAttempt(state, {
    conceptKey: 'sim:newtons_laws',
    conceptTitle: "Newton's Laws",
    subject: 'Physics',
    difficulty: 'medium',
    mode: 'independent',
    score: 2,
    total: 4, // 50%
  });
  state = recordPredictionAttempt(state, {
    conceptKey: 'sim:newtons_laws',
    conceptTitle: "Newton's Laws",
    subject: 'Physics',
    question: 'Q',
    selectedOption: 'A',
    selectedIndex: 0,
    correctIndex: 0,
    isCorrect: true,
    reasoning: 'F=ma',
  });
  state = markPredictionCompared(state, state.predictions[0].id);
  state = recordPredictionAttempt(state, {
    conceptKey: 'sim:ohms_law',
    conceptTitle: "Ohm's Law",
    subject: 'Physics',
    question: 'Q2',
    selectedOption: 'B',
    selectedIndex: 1,
    correctIndex: 0,
    isCorrect: false,
    reasoning: '',
  });
  state = updatePreferences(state, { displayName: 'Aarav', defaultAiMode: 'challenge' });

  const analytics = computeLearningAnalytics(state);
  assert.equal(analytics.assistedAveragePercent, 100);
  assert.equal(analytics.independentAveragePercent, 50);
  assert.equal(analytics.completionLearningGap, 50);
  assert.equal(analytics.predictionAccuracyPercent, 50);
  assert.equal(state.predictions[1].comparedAt !== undefined, true);
  assert.equal(state.preferences.displayName, 'Aarav');
  assert.equal(state.preferences.defaultAiMode, 'challenge');
  assert.ok(analytics.topicsToRevise.length >= 1);
});

test('loadDashboardState migrates legacy attempts missing mode or preferences', () => {
  const legacyRaw = JSON.stringify({
    recent: [],
    saved: [],
    quizAttempts: [
      {
        id: 'old-1',
        conceptKey: 'sim:lens',
        conceptTitle: 'Thin Lens Formula',
        subject: 'Physics',
        difficulty: 'easy',
        score: 2,
        total: 2,
        completedAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    completedSessions: ['sim:lens'],
  });
  const loaded = loadDashboardState({ getItem: () => legacyRaw });
  assert.equal(loaded.quizAttempts[0].mode, 'assisted');
  assert.equal(loaded.preferences.displayName, 'Guest Learner');
  assert.deepEqual(loaded.predictions, []);
});

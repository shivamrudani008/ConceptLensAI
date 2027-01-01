import type {
  DynamicConcept,
  LearnerPreferences,
  LearningDashboardState,
  PredictionAttempt,
  QuizAttempt,
  RecentConceptEntry,
  SavedConceptEntry,
  SimulationId,
} from '../types/simulation';

export const DASHBOARD_STORAGE_KEY = 'conceptlens_ai_dashboard_v2';

export function createDefaultPreferences(): LearnerPreferences {
  return {
    displayName: 'Guest Learner',
    defaultAiMode: 'guided',
    defaultDepth: 'intermediate',
    studyGoalPerWeek: 4,
  };
}

export function createEmptyDashboardState(): LearningDashboardState {
  return {
    recent: [],
    saved: [],
    quizAttempts: [],
    predictions: [],
    simulationsTried: [],
    completedSessions: [],
    preferences: createDefaultPreferences(),
  };
}

export function loadDashboardState(storage?: Pick<Storage, 'getItem'>): LearningDashboardState {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return createEmptyDashboardState();
    const raw = store.getItem(DASHBOARD_STORAGE_KEY);
    if (!raw) return createEmptyDashboardState();
    const parsed = JSON.parse(raw) as Partial<LearningDashboardState>;

    // Backwards-compatible migration for existing v2 entries missing mode/predictions/preferences
    const quizAttempts: QuizAttempt[] = Array.isArray(parsed.quizAttempts)
      ? parsed.quizAttempts.slice(0, 80).map((q) => ({
          ...q,
          mode: q.mode === 'independent' ? 'independent' : 'assisted',
        }))
      : [];

    const prefs = parsed.preferences;
    const preferences: LearnerPreferences = {
      displayName:
        prefs && typeof prefs.displayName === 'string' && prefs.displayName.trim().length > 0
          ? prefs.displayName.trim().slice(0, 40)
          : 'Guest Learner',
      defaultAiMode:
        prefs?.defaultAiMode === 'direct' ||
        prefs?.defaultAiMode === 'guided' ||
        prefs?.defaultAiMode === 'challenge'
          ? prefs.defaultAiMode
          : 'guided',
      defaultDepth:
        prefs?.defaultDepth === 'beginner' ||
        prefs?.defaultDepth === 'intermediate' ||
        prefs?.defaultDepth === 'advanced'
          ? prefs.defaultDepth
          : 'intermediate',
      studyGoalPerWeek:
        typeof prefs?.studyGoalPerWeek === 'number' && prefs.studyGoalPerWeek >= 1
          ? Math.min(20, Math.round(prefs.studyGoalPerWeek))
          : 4,
    };

    return {
      recent: Array.isArray(parsed.recent) ? parsed.recent.slice(0, 30) : [],
      saved: Array.isArray(parsed.saved) ? parsed.saved.slice(0, 40) : [],
      quizAttempts,
      predictions: Array.isArray(parsed.predictions) ? parsed.predictions.slice(0, 80) : [],
      simulationsTried: Array.isArray(parsed.simulationsTried)
        ? Array.from(new Set(parsed.simulationsTried.filter((x): x is string => typeof x === 'string'))).slice(0, 40)
        : [],
      completedSessions: Array.isArray(parsed.completedSessions)
        ? parsed.completedSessions.slice(0, 60)
        : [],
      preferences,
    };
  } catch {
    return createEmptyDashboardState();
  }
}

export function saveDashboardState(
  state: LearningDashboardState,
  storage?: Pick<Storage, 'setItem'>,
): void {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return;
    store.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/private-mode storage errors cleanly
  }
}

export function recordRecentConcept(
  state: LearningDashboardState,
  entry: Omit<RecentConceptEntry, 'visitedAt'>,
  nowIso = new Date().toISOString(),
): LearningDashboardState {
  const filtered = state.recent.filter((item) => item.key !== entry.key);
  const simulationsTried =
    entry.kind === 'predefined' && entry.simId && !state.simulationsTried.includes(entry.simId)
      ? [entry.simId, ...state.simulationsTried].slice(0, 40)
      : state.simulationsTried;

  return {
    ...state,
    recent: [{ ...entry, visitedAt: nowIso }, ...filtered].slice(0, 20),
    simulationsTried,
  };
}

export function toggleSavedConcept(
  state: LearningDashboardState,
  entry: {
    key: string;
    kind: 'predefined' | 'dynamic';
    simId?: SimulationId;
    title: string;
    subject: string;
    dynamicConcept?: DynamicConcept;
  },
  nowIso = new Date().toISOString(),
): LearningDashboardState {
  const exists = state.saved.some((s) => s.key === entry.key);
  if (exists) {
    return {
      ...state,
      saved: state.saved.filter((s) => s.key !== entry.key),
    };
  }
  const newItem: SavedConceptEntry = {
    ...entry,
    savedAt: nowIso,
  };
  return {
    ...state,
    saved: [newItem, ...state.saved].slice(0, 40),
  };
}

export function recordPredictionAttempt(
  state: LearningDashboardState,
  attempt: Omit<PredictionAttempt, 'id' | 'submittedAt'>,
  nowIso = new Date().toISOString(),
): LearningDashboardState {
  const full: PredictionAttempt = {
    ...attempt,
    id: `pred-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    submittedAt: nowIso,
  };
  return {
    ...state,
    predictions: [full, ...state.predictions].slice(0, 80),
  };
}

export function markPredictionCompared(
  state: LearningDashboardState,
  predictionId: string,
  nowIso = new Date().toISOString(),
): LearningDashboardState {
  return {
    ...state,
    predictions: state.predictions.map((p) =>
      p.id === predictionId ? { ...p, comparedAt: nowIso } : p,
    ),
  };
}

export function recordQuizAttempt(
  state: LearningDashboardState,
  attempt: Omit<QuizAttempt, 'id' | 'completedAt'>,
  nowIso = new Date().toISOString(),
): LearningDashboardState {
  const fullAttempt: QuizAttempt = {
    ...attempt,
    id: `qa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    completedAt: nowIso,
  };
  const completedSessions = state.completedSessions.includes(attempt.conceptKey)
    ? state.completedSessions
    : [attempt.conceptKey, ...state.completedSessions].slice(0, 60);

  return {
    ...state,
    quizAttempts: [fullAttempt, ...state.quizAttempts].slice(0, 80),
    completedSessions,
  };
}

export function updatePreferences(
  state: LearningDashboardState,
  patch: Partial<LearnerPreferences>,
): LearningDashboardState {
  return {
    ...state,
    preferences: {
      ...state.preferences,
      ...patch,
    },
  };
}

export interface SubjectMetric {
  subject: string;
  assistedAvg: number | null;
  independentAvg: number | null;
  predictionAvg: number | null;
  attemptCount: number;
}

export interface RevisionItem {
  conceptKey: string;
  conceptTitle: string;
  subject: string;
  reason: string;
  latestIndependentPct: number | null;
  latestAssistedPct: number | null;
}

export interface LearningAnalyticsSummary {
  totalExplored: number;
  simulationsTriedCount: number;
  totalSaved: number;
  completedCount: number;
  totalQuizAttempts: number;
  totalPredictions: number;
  averageQuizPercent: number | null;
  assistedAveragePercent: number | null;
  independentAveragePercent: number | null;
  assistedCount: number;
  independentCount: number;
  /** Positive means assisted > independent (e.g. +20 percentage points) */
  completionLearningGap: number | null;
  predictionAccuracyPercent: number | null;
  improvementBetweenAttempts: number | null;
  subjectBreakdown: SubjectMetric[];
  topicsToRevise: RevisionItem[];
}

function pctOf(score: number, total: number): number {
  return total > 0 ? (score / total) * 100 : 0;
}

export function computeLearningAnalytics(state: LearningDashboardState): LearningAnalyticsSummary {
  const assisted = state.quizAttempts.filter((q) => q.mode !== 'independent');
  const independent = state.quizAttempts.filter((q) => q.mode === 'independent');

  const avgOf = (list: QuizAttempt[]): number | null => {
    if (list.length === 0) return null;
    const sum = list.reduce((acc, q) => acc + pctOf(q.score, q.total), 0);
    return Math.round(sum / list.length);
  };

  const assistedAveragePercent = avgOf(assisted);
  const independentAveragePercent = avgOf(independent);
  const averageQuizPercent = avgOf(state.quizAttempts);

  const completionLearningGap =
    assistedAveragePercent !== null && independentAveragePercent !== null
      ? assistedAveragePercent - independentAveragePercent
      : null;

  const predictionAccuracyPercent =
    state.predictions.length > 0
      ? Math.round(
          (state.predictions.filter((p) => p.isCorrect).length / state.predictions.length) * 100,
        )
      : null;

  // Compute average improvement across concepts attempted more than once (chronological oldest -> newest)
  const byConcept = new Map<string, QuizAttempt[]>();
  for (const qa of state.quizAttempts) {
    const arr = byConcept.get(qa.conceptKey) ?? [];
    arr.push(qa);
    byConcept.set(qa.conceptKey, arr);
  }
  const deltas: number[] = [];
  for (const list of byConcept.values()) {
    if (list.length >= 2) {
      const sorted = [...list].sort(
        (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime(),
      );
      const firstPct = pctOf(sorted[0].score, sorted[0].total);
      const lastPct = pctOf(sorted[sorted.length - 1].score, sorted[sorted.length - 1].total);
      deltas.push(lastPct - firstPct);
    }
  }
  const improvementBetweenAttempts =
    deltas.length > 0 ? Math.round(deltas.reduce((a, b) => a + b, 0) / deltas.length) : null;

  // Subject-wise breakdown
  const subjectSet = new Set<string>();
  state.quizAttempts.forEach((q) => subjectSet.add(q.subject));
  state.predictions.forEach((p) => subjectSet.add(p.subject));

  const subjectBreakdown: SubjectMetric[] = Array.from(subjectSet)
    .sort()
    .map((subject) => {
      const sAssisted = assisted.filter((q) => q.subject === subject);
      const sIndep = independent.filter((q) => q.subject === subject);
      const sPred = state.predictions.filter((p) => p.subject === subject);
      return {
        subject,
        assistedAvg: avgOf(sAssisted),
        independentAvg: avgOf(sIndep),
        predictionAvg:
          sPred.length > 0
            ? Math.round((sPred.filter((p) => p.isCorrect).length / sPred.length) * 100)
            : null,
        attemptCount: sAssisted.length + sIndep.length + sPred.length,
      };
    });

  // Identify topics requiring revision from real scores & wrong predictions
  const topicsToRevise: RevisionItem[] = [];
  for (const [conceptKey, list] of byConcept.entries()) {
    const latestIndep = list.find((q) => q.mode === 'independent');
    const latestAssisted = list.find((q) => q.mode !== 'independent');
    const indepPct = latestIndep ? Math.round(pctOf(latestIndep.score, latestIndep.total)) : null;
    const assistedPct = latestAssisted
      ? Math.round(pctOf(latestAssisted.score, latestAssisted.total))
      : null;

    if (indepPct !== null && indepPct < 70) {
      topicsToRevise.push({
        conceptKey,
        conceptTitle: list[0].conceptTitle,
        subject: list[0].subject,
        reason: `Independent score was ${indepPct}%. Revisit the core principle and retest.`,
        latestIndependentPct: indepPct,
        latestAssistedPct: assistedPct,
      });
    } else if (indepPct !== null && assistedPct !== null && assistedPct - indepPct >= 20) {
      topicsToRevise.push({
        conceptKey,
        conceptTitle: list[0].conceptTitle,
        subject: list[0].subject,
        reason: `${assistedPct - indepPct} pt gap between assisted practice and independent test.`,
        latestIndependentPct: indepPct,
        latestAssistedPct: assistedPct,
      });
    } else if (indepPct === null && assistedPct !== null) {
      topicsToRevise.push({
        conceptKey,
        conceptTitle: list[0].conceptTitle,
        subject: list[0].subject,
        reason: 'Practiced with hints — try an Independent Assessment to verify understanding.',
        latestIndependentPct: null,
        latestAssistedPct: assistedPct,
      });
    }
  }

  return {
    totalExplored: state.recent.length,
    simulationsTriedCount: state.simulationsTried.length,
    totalSaved: state.saved.length,
    completedCount: state.completedSessions.length,
    totalQuizAttempts: state.quizAttempts.length,
    totalPredictions: state.predictions.length,
    averageQuizPercent,
    assistedAveragePercent,
    independentAveragePercent,
    assistedCount: assisted.length,
    independentCount: independent.length,
    completionLearningGap,
    predictionAccuracyPercent,
    improvementBetweenAttempts,
    subjectBreakdown,
    topicsToRevise: topicsToRevise.slice(0, 6),
  };
}

export function computeDashboardStats(state: LearningDashboardState): {
  totalExplored: number;
  totalSaved: number;
  completedCount: number;
  averageQuizPercent: number | null;
} {
  const analytics = computeLearningAnalytics(state);
  return {
    totalExplored: analytics.totalExplored,
    totalSaved: analytics.totalSaved,
    completedCount: analytics.completedCount,
    averageQuizPercent: analytics.averageQuizPercent,
  };
}

export interface SuggestedNextTopic {
  title: string;
  subject: string;
  kind: 'predefined' | 'ai-prompt';
  simId?: SimulationId;
  reason: string;
}

const SUGGESTION_POOL: SuggestedNextTopic[] = [
  {
    title: "Newton's Laws of Motion",
    subject: 'Physics',
    kind: 'predefined',
    simId: 'newtons_laws',
    reason: 'Predict how force, mass, and friction determine acceleration before testing F = ma',
  },
  {
    title: "Ohm's Law & Circuits",
    subject: 'Physics',
    kind: 'predefined',
    simId: 'ohms_law',
    reason: 'Explore V = IR and electrical power with animated electron drift',
  },
  {
    title: 'Electromagnetic Induction',
    subject: 'Physics',
    kind: 'predefined',
    simId: 'induction',
    reason: 'Simulate Faraday’s Law EMF spikes as a magnet oscillates through a coil',
  },
  {
    title: 'Chemical Reaction Rates',
    subject: 'Chemistry',
    kind: 'predefined',
    simId: 'reaction_rates',
    reason: 'Test temperature and catalyst effects on collision theory & decay curves',
  },
  {
    title: 'Probability & Statistics',
    subject: 'Mathematics',
    kind: 'predefined',
    simId: 'probability',
    reason: 'Compare empirical trials against the Binomial distribution',
  },
  {
    title: 'Fourier Transform',
    subject: 'Mathematics',
    kind: 'ai-prompt',
    reason: 'Connects wave superposition to frequency-domain decomposition via AI',
  },
];

export function getSuggestedTopics(state: LearningDashboardState): SuggestedNextTopic[] {
  const visitedTitles = new Set(state.recent.map((r) => r.title.toLowerCase()));
  const fresh = SUGGESTION_POOL.filter((s) => !visitedTitles.has(s.title.toLowerCase()));
  return (fresh.length >= 3 ? fresh : SUGGESTION_POOL).slice(0, 4);
}

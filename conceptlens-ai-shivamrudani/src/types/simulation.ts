export type SimulationId =
  | 'projectile'
  | 'riemann'
  | 'search'
  | 'fusion'
  | 'lens'
  | 'wave'
  | 'pendulum'
  | 'sorting'
  | 'newtons_laws'
  | 'ohms_law'
  | 'induction'
  | 'reaction_rates'
  | 'probability';

export type SubjectTag = 'PHYS' | 'CALC' | 'CS' | 'CHEM' | 'ENG' | 'STAT';

export type SubjectCategory =
  | 'Physics'
  | 'Mathematics'
  | 'Chemistry'
  | 'Computer Science'
  | 'Engineering';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type QuizDifficulty = 'easy' | 'medium' | 'hard';

export type AiLearningMode = 'direct' | 'guided' | 'challenge';

export type AssessmentMode = 'assisted' | 'independent';

export type ExplanationDepth = 'beginner' | 'intermediate' | 'advanced';

export interface FormulaCard {
  step: number;
  title: string;
  formula: string;
  explanation: string;
}

export interface FormulaVariable {
  symbol: string;
  name: string;
  unit: string;
  meaning: string;
}

export interface GuidedStep {
  title: string;
  instruction: string;
  highlight: string;
}

export interface MiniQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PredictionPrompt {
  id: string;
  question: string;
  scenario: string;
  options: string[];
  correctIndex: number;
  actualOutcome: string;
  principleExplanation: string;
  possibleMisconception: string;
  followUpSuggestion: string;
}

export interface AdaptiveQuestion {
  id: string;
  difficulty: QuizDifficulty;
  kind: 'mcq' | 'numerical';
  prompt: string;
  options?: string[];
  correctIndex?: number;
  /** Deterministic expected numeric answer for numerical questions */
  expectedValue?: number;
  tolerance?: number;
  unit?: string;
  hint: string;
  explanation: string;
  misconceptionNote?: string;
  /** True when question tests transfer/new scenario for independent assessments */
  isTransfer?: boolean;
}

export interface SimulationMeta {
  id: SimulationId;
  title: string;
  shortTitle: string;
  subtitle: string;
  subject: SubjectTag;
  category: SubjectCategory;
  difficulty: DifficultyLevel;
  shortIntro: string;
  simpleExplanation: string;
  detailedExplanation: string;
  assumptions?: string[];
  principles: string[];
  variables: FormulaVariable[];
  workedExample: {
    problem: string;
    steps: string[];
    result: string;
  };
  applications: string[];
  misconceptions: Array<{ myth: string; reality: string }>;
  guidedSteps: GuidedStep[];
  prediction?: PredictionPrompt;
  keywords: string[];
  formulas: [FormulaCard, FormulaCard, FormulaCard];
  quiz: MiniQuiz;
}

// ---------------------------------------------------------------------------
// Dynamic AI Concept Engine (14-part structured schema + learning cycle)
// ---------------------------------------------------------------------------

export type VisualKind =
  | 'graph'
  | 'diagram'
  | 'flowchart'
  | 'step-visual'
  | 'structured-summary';

export interface GraphPoint {
  x: number;
  y: number;
}

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  role: 'input' | 'process' | 'core' | 'output';
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
}

export interface StepVisualFrame {
  step: number;
  title: string;
  caption: string;
  stateLabel: string;
}

export interface ConceptVisualization {
  kind: VisualKind;
  title: string;
  rationale: string;
  honestLimitationNote?: string;
  graph?: {
    xLabel: string;
    yLabel: string;
    equationLabel: string;
    points: GraphPoint[];
  };
  diagram?: {
    nodes: DiagramNode[];
    edges: DiagramEdge[];
  };
  flowchart?: {
    steps: Array<{
      id: string;
      title: string;
      detail: string;
      branchNote?: string;
    }>;
  };
  stepVisual?: {
    frames: StepVisualFrame[];
  };
  summaryCards?: Array<{
    heading: string;
    detail: string;
  }>;
}

export interface DynamicConcept {
  id: string;
  slug: string;
  isSupportedStem: boolean;
  unsupportedReason?: string;
  title: string;
  subject: SubjectCategory;
  topicCategory: string;
  difficulty: DifficultyLevel;
  learningObjectives?: string[];
  shortIntro: string;
  simpleExplanation: string;
  detailedExplanation: string;
  importantPrinciples: string[];
  formulas: Array<{
    name: string;
    equation: string;
    context: string;
  }>;
  formulaVariables: FormulaVariable[];
  examples: Array<{
    title: string;
    steps: string[];
    conclusion: string;
  }>;
  realWorldApplications: string[];
  commonMisconceptions: Array<{
    misconception: string;
    correction: string;
  }>;
  prediction?: PredictionPrompt;
  visualization: ConceptVisualization;
  quiz: AdaptiveQuestion[];
  generatedAt: string;
  cached?: boolean;
}

// ---------------------------------------------------------------------------
// AI Tutor, Predictions, Assessments & Learning Analytics Types
// ---------------------------------------------------------------------------

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: AiLearningMode;
  timestamp: string;
  isError?: boolean;
}

export interface PredictionAttempt {
  id: string;
  conceptKey: string;
  conceptTitle: string;
  subject: string;
  question: string;
  selectedOption: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  reasoning: string;
  comparedAt?: string;
  submittedAt: string;
}

export interface QuizAttempt {
  id: string;
  conceptKey: string;
  conceptTitle: string;
  subject: string;
  difficulty: QuizDifficulty;
  mode: AssessmentMode;
  score: number;
  total: number;
  missedTopics?: string[];
  completedAt: string;
}

export interface RecentConceptEntry {
  key: string;
  kind: 'predefined' | 'dynamic';
  simId?: SimulationId;
  title: string;
  subject: string;
  visitedAt: string;
}

export interface SavedConceptEntry {
  key: string;
  kind: 'predefined' | 'dynamic';
  simId?: SimulationId;
  title: string;
  subject: string;
  savedAt: string;
  dynamicConcept?: DynamicConcept;
}

export interface LearnerPreferences {
  displayName: string;
  defaultAiMode: AiLearningMode;
  defaultDepth: ExplanationDepth;
  studyGoalPerWeek: number;
}

export interface LearningDashboardState {
  recent: RecentConceptEntry[];
  saved: SavedConceptEntry[];
  quizAttempts: QuizAttempt[];
  predictions: PredictionAttempt[];
  simulationsTried: string[];
  completedSessions: string[];
  preferences: LearnerPreferences;
}

export type ApiErrorCode =
  | 'AI_NOT_CONFIGURED'
  | 'QUOTA_EXHAUSTED'
  | 'RATE_LIMITED'
  | 'INVALID_INPUT'
  | 'UPSTREAM_ERROR';

export interface ApiErrorPayload {
  error: string;
  code: ApiErrorCode;
  retryAfterSec?: number;
}

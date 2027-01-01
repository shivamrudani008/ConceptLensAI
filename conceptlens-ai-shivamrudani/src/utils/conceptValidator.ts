import type {
  AdaptiveQuestion,
  ConceptVisualization,
  DifficultyLevel,
  DynamicConcept,
  QuizDifficulty,
  SubjectCategory,
  VisualKind,
} from '../types/simulation';

const VALID_SUBJECTS: SubjectCategory[] = [
  'Physics',
  'Mathematics',
  'Chemistry',
  'Computer Science',
  'Engineering',
];

const VALID_DIFFICULTIES: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
const VALID_QUIZ_DIFFS: QuizDifficulty[] = ['easy', 'medium', 'hard'];
const VALID_VISUAL_KINDS: VisualKind[] = [
  'graph',
  'diagram',
  'flowchart',
  'step-visual',
  'structured-summary',
];

function asNonEmptyString(val: unknown, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function asStringArray(val: unknown, maxItems = 8): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((s) => s.length > 0)
    .slice(0, maxItems);
}

export function slugifyTopic(topic: string): string {
  return (
    topic
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || 'concept'
  );
}

export function validateAdaptiveQuestions(raw: unknown, topicSlug: string): AdaptiveQuestion[] {
  if (!Array.isArray(raw)) return [];
  const valid: AdaptiveQuestion[] = [];

  for (let i = 0; i < raw.length && valid.length < 9; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;

    const prompt = asNonEmptyString(obj.prompt);
    const explanation = asNonEmptyString(obj.explanation);
    if (!prompt || !explanation) continue;

    const rawDiff = typeof obj.difficulty === 'string' ? obj.difficulty.toLowerCase() : 'medium';
    const difficulty: QuizDifficulty = VALID_QUIZ_DIFFS.includes(rawDiff as QuizDifficulty)
      ? (rawDiff as QuizDifficulty)
      : 'medium';

    const hint = asNonEmptyString(
      obj.hint,
      'Review the key principles and formula relationships above.',
    );

    const kind = obj.kind === 'numerical' ? 'numerical' : 'mcq';

    if (kind === 'numerical') {
      const expectedValue =
        typeof obj.expectedValue === 'number' && Number.isFinite(obj.expectedValue)
          ? obj.expectedValue
          : null;
      if (expectedValue === null) continue;
      const tolerance =
        typeof obj.tolerance === 'number' && Number.isFinite(obj.tolerance) && obj.tolerance >= 0
          ? obj.tolerance
          : Math.max(0.05, Math.abs(expectedValue) * 0.03);
      valid.push({
        id: `${topicSlug}-q-${i + 1}`,
        difficulty,
        kind: 'numerical',
        prompt,
        expectedValue,
        tolerance,
        unit: asNonEmptyString(obj.unit, ''),
        hint,
        explanation,
      });
    } else {
      const options = asStringArray(obj.options, 5);
      if (options.length < 2) continue;
      const rawIdx = typeof obj.correctIndex === 'number' ? Math.trunc(obj.correctIndex) : -1;
      if (rawIdx < 0 || rawIdx >= options.length) continue;

      valid.push({
        id: `${topicSlug}-q-${i + 1}`,
        difficulty,
        kind: 'mcq',
        prompt,
        options,
        correctIndex: rawIdx,
        hint,
        explanation,
      });
    }
  }

  return valid;
}

function validateVisualization(raw: unknown, title: string): ConceptVisualization {
  const fallback: ConceptVisualization = {
    kind: 'structured-summary',
    title: `${title} — Visual Breakdown`,
    rationale: 'Structured conceptual breakdown selected for clear, accurate study.',
    summaryCards: [
      {
        heading: 'Core Mechanism',
        detail: `Explore how the fundamental variables and laws govern ${title}.`,
      },
    ],
  };

  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;

  const rawKind = typeof obj.kind === 'string' ? obj.kind : 'structured-summary';
  const kind: VisualKind = VALID_VISUAL_KINDS.includes(rawKind as VisualKind)
    ? (rawKind as VisualKind)
    : 'structured-summary';

  const visTitle = asNonEmptyString(obj.title, `${title} — Visual Model`);
  const rationale = asNonEmptyString(
    obj.rationale,
    'Selected to match the mathematical or structural nature of this topic.',
  );
  const honestLimitationNote = asNonEmptyString(obj.honestLimitationNote) || undefined;

  if (kind === 'graph' && obj.graph && typeof obj.graph === 'object') {
    const g = obj.graph as Record<string, unknown>;
    const rawPts = Array.isArray(g.points) ? g.points : [];
    const points = rawPts
      .map((pt) => {
        if (!pt || typeof pt !== 'object') return null;
        const p = pt as Record<string, unknown>;
        if (
          typeof p.x === 'number' &&
          Number.isFinite(p.x) &&
          typeof p.y === 'number' &&
          Number.isFinite(p.y)
        ) {
          return { x: p.x, y: p.y };
        }
        return null;
      })
      .filter((p): p is { x: number; y: number } => p !== null)
      .slice(0, 40);

    if (points.length >= 3) {
      return {
        kind: 'graph',
        title: visTitle,
        rationale,
        honestLimitationNote,
        graph: {
          xLabel: asNonEmptyString(g.xLabel, 'x'),
          yLabel: asNonEmptyString(g.yLabel, 'y'),
          equationLabel: asNonEmptyString(g.equationLabel, title),
          points,
        },
      };
    }
  }

  if (kind === 'diagram' && obj.diagram && typeof obj.diagram === 'object') {
    const d = obj.diagram as Record<string, unknown>;
    const rawNodes = Array.isArray(d.nodes) ? d.nodes : [];
    const nodes = rawNodes
      .map((n, idx) => {
        if (!n || typeof n !== 'object') return null;
        const item = n as Record<string, unknown>;
        const label = asNonEmptyString(item.label);
        if (!label) return null;
        const role: 'input' | 'process' | 'core' | 'output' =
          item.role === 'input' ||
          item.role === 'process' ||
          item.role === 'core' ||
          item.role === 'output'
            ? item.role
            : idx === 0
              ? 'input'
              : 'core';
        return {
          id: asNonEmptyString(item.id, `n${idx + 1}`),
          label,
          sublabel: asNonEmptyString(item.sublabel) || undefined,
          role,
        };
      })
      .filter((n): n is NonNullable<typeof n> => n !== null)
      .slice(0, 6);

    const nodeIds = new Set(nodes.map((n) => n.id));
    const rawEdges = Array.isArray(d.edges) ? d.edges : [];
    const edges = rawEdges
      .map((e) => {
        if (!e || typeof e !== 'object') return null;
        const item = e as Record<string, unknown>;
        const from = asNonEmptyString(item.from);
        const to = asNonEmptyString(item.to);
        if (!from || !to || !nodeIds.has(from) || !nodeIds.has(to)) return null;
        return {
          from,
          to,
          label: asNonEmptyString(item.label) || undefined,
        };
      })
      .filter((e): e is NonNullable<typeof e> => e !== null)
      .slice(0, 10);

    if (nodes.length >= 2) {
      return {
        kind: 'diagram',
        title: visTitle,
        rationale,
        honestLimitationNote,
        diagram: { nodes, edges },
      };
    }
  }

  if (kind === 'flowchart' && obj.flowchart && typeof obj.flowchart === 'object') {
    const f = obj.flowchart as Record<string, unknown>;
    const rawSteps = Array.isArray(f.steps) ? f.steps : [];
    const steps = rawSteps
      .map((s, idx) => {
        if (!s || typeof s !== 'object') return null;
        const item = s as Record<string, unknown>;
        const stepTitle = asNonEmptyString(item.title);
        const detail = asNonEmptyString(item.detail);
        if (!stepTitle || !detail) return null;
        return {
          id: asNonEmptyString(item.id, `step-${idx + 1}`),
          title: stepTitle,
          detail,
          branchNote: asNonEmptyString(item.branchNote) || undefined,
        };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null)
      .slice(0, 7);

    if (steps.length >= 2) {
      return {
        kind: 'flowchart',
        title: visTitle,
        rationale,
        honestLimitationNote,
        flowchart: { steps },
      };
    }
  }

  if (kind === 'step-visual' && obj.stepVisual && typeof obj.stepVisual === 'object') {
    const sv = obj.stepVisual as Record<string, unknown>;
    const rawFrames = Array.isArray(sv.frames) ? sv.frames : [];
    const frames = rawFrames
      .map((fr, idx) => {
        if (!fr || typeof fr !== 'object') return null;
        const item = fr as Record<string, unknown>;
        const frameTitle = asNonEmptyString(item.title);
        const caption = asNonEmptyString(item.caption);
        if (!frameTitle || !caption) return null;
        return {
          step: idx + 1,
          title: frameTitle,
          caption,
          stateLabel: asNonEmptyString(item.stateLabel, `Stage ${idx + 1}`),
        };
      })
      .filter((fr): fr is NonNullable<typeof fr> => fr !== null)
      .slice(0, 6);

    if (frames.length >= 2) {
      return {
        kind: 'step-visual',
        title: visTitle,
        rationale,
        honestLimitationNote,
        stepVisual: { frames },
      };
    }
  }

  // Fallback to structured-summary safely
  const rawCards = Array.isArray(obj.summaryCards) ? obj.summaryCards : [];
  const summaryCards = rawCards
    .map((c) => {
      if (!c || typeof c !== 'object') return null;
      const item = c as Record<string, unknown>;
      const heading = asNonEmptyString(item.heading);
      const detail = asNonEmptyString(item.detail);
      if (!heading || !detail) return null;
      return { heading, detail };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null)
    .slice(0, 5);

  return {
    kind: 'structured-summary',
    title: visTitle,
    rationale,
    honestLimitationNote:
      honestLimitationNote ??
      'This concept is presented as a structured visual summary rather than a numerical simulation to avoid simplified or inaccurate modeling.',
    summaryCards:
      summaryCards.length > 0 ? summaryCards : fallback.summaryCards,
  };
}

/**
 * Strictly validates and sanitizes a raw JSON object returned by Gemini
 * into a safe, complete DynamicConcept. Returns null if unparseable or critically malformed.
 */
export function validateGeneratedConcept(
  raw: unknown,
  originalQuery: string,
): DynamicConcept | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const isSupportedStem = obj.isSupportedStem !== false;
  const title = asNonEmptyString(obj.title, originalQuery.trim() || 'STEM Concept');
  const slug = slugifyTopic(title);

  if (!isSupportedStem) {
    return {
      id: `ai-${slug}`,
      slug,
      isSupportedStem: false,
      unsupportedReason: asNonEmptyString(
        obj.unsupportedReason,
        `"${originalQuery.trim()}" falls outside standard STEM subjects (Physics, Mathematics, Chemistry, Computer Science, and Engineering). Try a STEM topic or explore one of our interactive labs.`,
      ),
      title,
      subject: 'Physics',
      topicCategory: 'Non-STEM Query',
      difficulty: 'Beginner',
      shortIntro: '',
      simpleExplanation: '',
      detailedExplanation: '',
      importantPrinciples: [],
      formulas: [],
      formulaVariables: [],
      examples: [],
      realWorldApplications: [],
      commonMisconceptions: [],
      visualization: {
        kind: 'structured-summary',
        title: 'Topic Outside STEM Scope',
        rationale: 'ConceptLens AI focuses on accurate STEM visualizations.',
      },
      quiz: [],
      generatedAt: new Date().toISOString(),
    };
  }

  const shortIntro = asNonEmptyString(obj.shortIntro);
  const simpleExplanation = asNonEmptyString(obj.simpleExplanation);
  const detailedExplanation = asNonEmptyString(obj.detailedExplanation);

  // Require core explanatory fields to be present so we never render empty broken shells
  if (!shortIntro && !simpleExplanation && !detailedExplanation) {
    return null;
  }

  const rawSubject = asNonEmptyString(obj.subject, 'Physics');
  const subject: SubjectCategory = VALID_SUBJECTS.includes(rawSubject as SubjectCategory)
    ? (rawSubject as SubjectCategory)
    : 'Physics';

  const rawDiff = asNonEmptyString(obj.difficulty, 'Intermediate');
  const difficulty: DifficultyLevel = VALID_DIFFICULTIES.includes(rawDiff as DifficultyLevel)
    ? (rawDiff as DifficultyLevel)
    : 'Intermediate';

  const formulas = Array.isArray(obj.formulas)
    ? obj.formulas
        .map((f) => {
          if (!f || typeof f !== 'object') return null;
          const item = f as Record<string, unknown>;
          const equation = asNonEmptyString(item.equation);
          if (!equation) return null;
          return {
            name: asNonEmptyString(item.name, 'Key Equation'),
            equation,
            context: asNonEmptyString(item.context, ''),
          };
        })
        .filter((f): f is NonNullable<typeof f> => f !== null)
        .slice(0, 6)
    : [];

  const formulaVariables = Array.isArray(obj.formulaVariables)
    ? obj.formulaVariables
        .map((v) => {
          if (!v || typeof v !== 'object') return null;
          const item = v as Record<string, unknown>;
          const symbol = asNonEmptyString(item.symbol);
          const name = asNonEmptyString(item.name);
          if (!symbol || !name) return null;
          return {
            symbol,
            name,
            unit: asNonEmptyString(item.unit, 'dimensionless'),
            meaning: asNonEmptyString(item.meaning, name),
          };
        })
        .filter((v): v is NonNullable<typeof v> => v !== null)
        .slice(0, 10)
    : [];

  const examples = Array.isArray(obj.examples)
    ? obj.examples
        .map((ex) => {
          if (!ex || typeof ex !== 'object') return null;
          const item = ex as Record<string, unknown>;
          const exTitle = asNonEmptyString(item.title);
          const steps = asStringArray(item.steps, 6);
          if (!exTitle || steps.length === 0) return null;
          return {
            title: exTitle,
            steps,
            conclusion: asNonEmptyString(item.conclusion, ''),
          };
        })
        .filter((ex): ex is NonNullable<typeof ex> => ex !== null)
        .slice(0, 3)
    : [];

  const commonMisconceptions = Array.isArray(obj.commonMisconceptions)
    ? obj.commonMisconceptions
        .map((m) => {
          if (!m || typeof m !== 'object') return null;
          const item = m as Record<string, unknown>;
          const misconception = asNonEmptyString(item.misconception);
          const correction = asNonEmptyString(item.correction);
          if (!misconception || !correction) return null;
          return { misconception, correction };
        })
        .filter((m): m is NonNullable<typeof m> => m !== null)
        .slice(0, 4)
    : [];

  return {
    id: `ai-${slug}`,
    slug,
    isSupportedStem: true,
    title,
    subject,
    topicCategory: asNonEmptyString(obj.topicCategory, subject),
    difficulty,
    shortIntro: shortIntro || simpleExplanation,
    simpleExplanation: simpleExplanation || shortIntro,
    detailedExplanation: detailedExplanation || simpleExplanation || shortIntro,
    importantPrinciples: asStringArray(obj.importantPrinciples, 6),
    formulas,
    formulaVariables,
    examples,
    realWorldApplications: asStringArray(obj.realWorldApplications, 6),
    commonMisconceptions,
    visualization: validateVisualization(obj.visualization, title),
    quiz: validateAdaptiveQuestions(obj.quiz, slug),
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Deterministically validates a student's numerical answer against expectedValue ± tolerance.
 */
export function checkNumericalAnswer(
  rawInput: string,
  expectedValue: number,
  tolerance = 0.05,
): { validFormat: boolean; isCorrect: boolean; parsedValue: number | null } {
  const cleaned = rawInput.trim().replace(/,/g, '');
  if (!cleaned) {
    return { validFormat: false, isCorrect: false, parsedValue: null };
  }
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) {
    return { validFormat: false, isCorrect: false, parsedValue: null };
  }
  const isCorrect = Math.abs(parsed - expectedValue) <= Math.max(tolerance, 1e-6);
  return { validFormat: true, isCorrect, parsedValue: parsed };
}

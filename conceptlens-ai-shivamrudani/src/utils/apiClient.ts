import type {
  AdaptiveQuestion,
  ApiErrorPayload,
  DynamicConcept,
  QuizDifficulty,
  TutorMessage,
} from '../types/simulation';

export interface ServerHealthStatus {
  ok: boolean;
  aiConfigured: boolean;
  model: string;
  cachedConcepts: number;
}

export class ConceptApiError extends Error {
  readonly code: ApiErrorPayload['code'];
  readonly status: number;
  readonly retryAfterSec?: number;

  constructor(payload: ApiErrorPayload, status: number) {
    super(payload.error);
    this.name = 'ConceptApiError';
    this.code = payload.code;
    this.status = status;
    this.retryAfterSec = payload.retryAfterSec;
  }
}

async function parseJsonOrError<T>(res: Response): Promise<T> {
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }

  if (!res.ok) {
    const errBody = body as Partial<ApiErrorPayload> | null;
    throw new ConceptApiError(
      {
        code: errBody?.code ?? (res.status === 429 ? 'QUOTA_EXHAUSTED' : 'UPSTREAM_ERROR'),
        error:
          errBody?.error ??
          'The ConceptLens AI server could not complete this request right now.',
        retryAfterSec: errBody?.retryAfterSec,
      },
      res.status,
    );
  }

  return body as T;
}

export async function fetchServerHealth(): Promise<ServerHealthStatus> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) {
      return { ok: false, aiConfigured: false, model: 'gemini-4-hydrogen', cachedConcepts: 0 };
    }
    return (await res.json()) as ServerHealthStatus;
  } catch {
    return { ok: false, aiConfigured: false, model: 'gemini-4-hydrogen', cachedConcepts: 0 };
  }
}

export async function generateDynamicConcept(
  topic: string,
  subjectHint?: string,
): Promise<DynamicConcept> {
  const res = await fetch('/api/concepts/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ topic, subjectHint }),
  });
  const data = await parseJsonOrError<{ concept: DynamicConcept }>(res);
  return data.concept;
}

export async function sendTutorMessage(payload: {
  conceptTitle: string;
  conceptSummary: string;
  simulationContext?: string;
  mode?: 'direct' | 'guided' | 'challenge';
  complexity?: 'beginner' | 'intermediate' | 'advanced';
  question: string;
  history: Array<Pick<TutorMessage, 'role' | 'content'>>;
}): Promise<string> {
  const res = await fetch('/api/tutor/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrError<{ reply: string }>(res);
  return data.reply;
}

export async function requestAssessmentFeedback(payload: {
  conceptTitle: string;
  reasoning: string;
  scoreSummary: string;
}): Promise<string> {
  const res = await fetch('/api/assessment/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJsonOrError<{ feedback: string }>(res);
  return data.feedback;
}

export async function generateAdaptiveQuiz(payload: {
  topic: string;
  subject: string;
  difficulty: QuizDifficulty;
}): Promise<{ questions: AdaptiveQuestion[]; cached?: boolean }> {
  const res = await fetch('/api/quiz/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseJsonOrError<{ questions: AdaptiveQuestion[]; cached?: boolean }>(res);
}

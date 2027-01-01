import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Loader2,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  ConceptApiError,
  generateAdaptiveQuiz,
  requestAssessmentFeedback,
} from '../utils/apiClient';
import { checkNumericalAnswer } from '../utils/conceptValidator';
import type { AdaptiveQuestion, AssessmentMode, QuizDifficulty } from '../types/simulation';

interface AdaptiveQuizPanelProps {
  conceptKey: string;
  conceptTitle: string;
  subject: string;
  baseQuestions: AdaptiveQuestion[];
  aiConfigured: boolean;
  mode?: AssessmentMode;
  onAttemptLockChange?: (locked: boolean) => void;
  onQuizCompleted: (result: {
    conceptKey: string;
    conceptTitle: string;
    subject: string;
    difficulty: QuizDifficulty;
    mode: AssessmentMode;
    score: number;
    total: number;
  }) => void;
}

const DIFFICULTIES: Array<{ key: QuizDifficulty; label: string }> = [
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'hard', label: 'Hard' },
];

export const AdaptiveQuizPanel: React.FC<AdaptiveQuizPanelProps> = ({
  conceptKey,
  conceptTitle,
  subject,
  baseQuestions,
  aiConfigured,
  mode = 'assisted',
  onAttemptLockChange,
  onQuizCompleted,
}) => {
  const isIndependent = mode === 'independent';

  const [difficulty, setDifficulty] = useState<QuizDifficulty>('easy');
  const [extraQuestionsByDiff, setExtraQuestionsByDiff] = useState<
    Partial<Record<QuizDifficulty, AdaptiveQuestion[]>>
  >({});

  // Assisted state
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [numInputs, setNumInputs] = useState<Record<string, string>>({});
  const [numSubmitted, setNumSubmitted] = useState<
    Record<string, { validFormat: boolean; isCorrect: boolean }>
  >({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [scoreSavedForRound, setScoreSavedForRound] = useState(false);

  // Independent exam state
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [reflection, setReflection] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const [generatingAi, setGeneratingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const questions = useMemo(() => {
    if (isIndependent) {
      return baseQuestions;
    }
    const custom = extraQuestionsByDiff[difficulty];
    if (custom && custom.length > 0) return custom;
    const filtered = baseQuestions.filter((q) => q.difficulty === difficulty);
    return filtered.length > 0 ? filtered : baseQuestions;
  }, [baseQuestions, difficulty, extraQuestionsByDiff, isIndependent]);

  const assistedSummary = useMemo(() => {
    let answered = 0;
    let correct = 0;
    for (const q of questions) {
      if (q.kind === 'mcq') {
        if (mcqAnswers[q.id] !== undefined) {
          answered++;
          if (mcqAnswers[q.id] === q.correctIndex) correct++;
        }
      } else {
        const sub = numSubmitted[q.id];
        if (sub && sub.validFormat) {
          answered++;
          if (sub.isCorrect) correct++;
        }
      }
    }
    return { answered, correct, total: questions.length };
  }, [questions, mcqAnswers, numSubmitted]);

  const independentSelectedCount = useMemo(() => {
    let count = 0;
    for (const q of questions) {
      if (q.kind === 'mcq') {
        if (mcqAnswers[q.id] !== undefined) count++;
      } else if ((numInputs[q.id] ?? '').trim().length > 0) {
        count++;
      }
    }
    return count;
  }, [questions, mcqAnswers, numInputs]);

  const independentResults = useMemo(() => {
    if (!isIndependent || !examSubmitted) return null;
    let correct = 0;
    const items = questions.map((q) => {
      if (q.kind === 'mcq') {
        const chosen = mcqAnswers[q.id];
        const ok = chosen !== undefined && chosen === q.correctIndex;
        if (ok) correct++;
        return { q, ok, chosen, numValid: true };
      }
      const raw = (numInputs[q.id] ?? '').trim();
      const check =
        q.expectedValue !== undefined && raw.length > 0
          ? checkNumericalAnswer(raw, q.expectedValue, q.tolerance ?? 0.05)
          : { validFormat: false, isCorrect: false };
      if (check.isCorrect) correct++;
      return { q, ok: check.isCorrect, chosen: raw, numValid: check.validFormat };
    });
    const total = questions.length;
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { correct, total, percent, items };
  }, [isIndependent, examSubmitted, questions, mcqAnswers, numInputs]);

  const maybeCommitAssistedScore = (nextAnswered: number, nextCorrect: number, total: number) => {
    if (!scoreSavedForRound && total > 0 && nextAnswered === total) {
      setScoreSavedForRound(true);
      onQuizCompleted({
        conceptKey,
        conceptTitle,
        subject,
        difficulty,
        mode: 'assisted',
        score: nextCorrect,
        total,
      });
    }
  };

  const handleSelectDifficulty = (nextDiff: QuizDifficulty) => {
    setDifficulty(nextDiff);
    setScoreSavedForRound(false);
    setAiError(null);
  };

  const handleSelectMcq = (q: AdaptiveQuestion, idx: number) => {
    if (isIndependent) {
      if (examSubmitted) return;
      setMcqAnswers((prev) => ({ ...prev, [q.id]: idx }));
      onAttemptLockChange?.(true);
      return;
    }
    if (mcqAnswers[q.id] !== undefined) return;
    const nextMap = { ...mcqAnswers, [q.id]: idx };
    setMcqAnswers(nextMap);

    let ans = 0;
    let corr = 0;
    for (const item of questions) {
      if (item.kind === 'mcq') {
        if (nextMap[item.id] !== undefined) {
          ans++;
          if (nextMap[item.id] === item.correctIndex) corr++;
        }
      } else {
        const sub = numSubmitted[item.id];
        if (sub?.validFormat) {
          ans++;
          if (sub.isCorrect) corr++;
        }
      }
    }
    maybeCommitAssistedScore(ans, corr, questions.length);
  };

  const handleSubmitNumericalAssisted = (e: React.FormEvent, q: AdaptiveQuestion) => {
    e.preventDefault();
    if (q.expectedValue === undefined) return;
    const raw = numInputs[q.id] ?? '';
    const check = checkNumericalAnswer(raw, q.expectedValue, q.tolerance ?? 0.05);
    const nextNum = {
      ...numSubmitted,
      [q.id]: { validFormat: check.validFormat, isCorrect: check.isCorrect },
    };
    setNumSubmitted(nextNum);

    if (check.validFormat) {
      let ans = 0;
      let corr = 0;
      for (const item of questions) {
        if (item.kind === 'mcq') {
          if (mcqAnswers[item.id] !== undefined) {
            ans++;
            if (mcqAnswers[item.id] === item.correctIndex) corr++;
          }
        } else {
          const sub = nextNum[item.id];
          if (sub?.validFormat) {
            ans++;
            if (sub.isCorrect) corr++;
          }
        }
      }
      maybeCommitAssistedScore(ans, corr, questions.length);
    }
  };

  const handleSubmitIndependentExam = () => {
    if (examSubmitted || independentSelectedCount === 0) return;
    let correct = 0;
    for (const q of questions) {
      if (q.kind === 'mcq') {
        if (mcqAnswers[q.id] === q.correctIndex) correct++;
      } else if (q.expectedValue !== undefined) {
        const raw = (numInputs[q.id] ?? '').trim();
        if (raw.length > 0) {
          const check = checkNumericalAnswer(raw, q.expectedValue, q.tolerance ?? 0.05);
          if (check.isCorrect) correct++;
        }
      }
    }
    setExamSubmitted(true);
    onAttemptLockChange?.(false);
    onQuizCompleted({
      conceptKey,
      conceptTitle,
      subject,
      difficulty: 'medium',
      mode: 'independent',
      score: correct,
      total: questions.length,
    });
  };

  const handleRetry = () => {
    const ids = new Set(questions.map((q) => q.id));
    setMcqAnswers((prev) => {
      const copy = { ...prev };
      ids.forEach((id) => delete copy[id]);
      return copy;
    });
    setNumInputs((prev) => {
      const copy = { ...prev };
      ids.forEach((id) => delete copy[id]);
      return copy;
    });
    setNumSubmitted((prev) => {
      const copy = { ...prev };
      ids.forEach((id) => delete copy[id]);
      return copy;
    });
    setRevealedHints((prev) => {
      const copy = { ...prev };
      ids.forEach((id) => delete copy[id]);
      return copy;
    });
    setScoreSavedForRound(false);
    setExamSubmitted(false);
    setReflection('');
    setFeedbackText(null);
    setFeedbackError(null);
    onAttemptLockChange?.(false);
  };

  const handleGenerateAiQuestions = async () => {
    setGeneratingAi(true);
    setAiError(null);
    try {
      const res = await generateAdaptiveQuiz({
        topic: conceptTitle,
        subject,
        difficulty,
      });
      setExtraQuestionsByDiff((prev) => ({
        ...prev,
        [difficulty]: res.questions,
      }));
      setScoreSavedForRound(false);
    } catch (err) {
      setAiError(
        err instanceof ConceptApiError
          ? err.message
          : 'Could not generate new AI quiz questions right now.',
      );
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleGetReflectionFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!independentResults || reflection.trim().length < 5) return;
    setFeedbackLoading(true);
    setFeedbackError(null);
    try {
      const fb = await requestAssessmentFeedback({
        conceptTitle,
        reasoning: reflection.trim(),
        scoreSummary: `${independentResults.correct}/${independentResults.total} (${independentResults.percent}%)`,
      });
      setFeedbackText(fb);
    } catch (err) {
      setFeedbackError(
        err instanceof ConceptApiError
          ? err.message
          : 'Could not retrieve AI feedback right now.',
      );
    } finally {
      setFeedbackLoading(false);
    }
  };

  return (
    <div
      data-testid={isIndependent ? 'independent-assessment-panel' : 'adaptive-quiz-panel'}
      className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4 sm:p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
        <div>
          <p
            className={`text-[11px] font-semibold tracking-wider uppercase ${
              isIndependent ? 'text-emerald-300' : 'text-indigo-300'
            }`}
          >
            {isIndependent ? 'Independent Assessment · Transfer Check' : 'Assisted Practice Quiz'}
          </p>
          <h3 className="mt-0.5 text-[16px] font-bold text-slate-100">
            {conceptTitle} {isIndependent ? 'Independent Test' : 'Practice'}
          </h3>
        </div>

        {!isIndependent && (
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#070B14] p-1">
            {DIFFICULTIES.map((d) => {
              const active = difficulty === d.key;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => handleSelectDifficulty(d.key)}
                  className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active ? 'bg-sky-400 text-[#070B14]' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Independent Exam Lock Banner */}
      {isIndependent && !examSubmitted && (
        <div
          data-testid="independent-lock-banner"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3.5 text-[12.5px] leading-relaxed text-emerald-100"
        >
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
          <div>
            <span className="font-semibold">Independent Assessment Active.</span> Hints, instant
            answers, and AI Tutor assistance are paused until you submit. Your score is graded
            deterministically and compared with your assisted practice score in Analytics.
          </div>
        </div>
      )}

      {/* Score Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#070B14] px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-[13px]">
          {isIndependent ? (
            <ShieldCheck className="h-4 w-4 text-emerald-300 shrink-0" aria-hidden="true" />
          ) : (
            <Trophy className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
          )}

          {isIndependent && !examSubmitted ? (
            <span className="text-slate-300 font-mono text-[12.5px] tabular-nums">
              {independentSelectedCount} / {questions.length} answered (graded on submit)
            </span>
          ) : isIndependent && independentResults ? (
            <>
              <span className="text-slate-300">Independent Score:</span>
              <span
                data-testid="independent-score"
                className="font-mono font-bold text-emerald-300 tabular-nums"
              >
                {independentResults.correct} / {independentResults.total} ({independentResults.percent}%)
              </span>
            </>
          ) : (
            <>
              <span className="text-slate-300">Score:</span>
              <span data-testid="quiz-score" className="font-mono font-bold text-sky-300 tabular-nums">
                {assistedSummary.correct} / {assistedSummary.total}
              </span>
              <span className="text-[12px] text-slate-500">
                ({assistedSummary.answered} answered)
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131C31] px-2.5 text-[12px] font-semibold text-slate-200 hover:bg-[#19243E] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isIndependent ? 'Retake' : 'Retry'}</span>
          </button>

          {!isIndependent && (
            <button
              type="button"
              onClick={handleGenerateAiQuestions}
              disabled={generatingAi}
              title={
                aiConfigured
                  ? 'Generate fresh Gemini questions for this difficulty'
                  : 'Requires GEMINI_API_KEY configured on the server'
              }
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-2.5 text-[12px] font-semibold text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-60 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              {generatingAi ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Fresh AI Set</span>
            </button>
          )}
        </div>
      </div>

      {aiError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-3 text-[12.5px] leading-relaxed text-amber-100"
        >
          {aiError}
        </div>
      )}

      {/* Questions List */}
      {questions.length === 0 ? (
        <p className="text-[13px] text-slate-400">
          No questions available for this set yet.
        </p>
      ) : (
        <div className="space-y-4">
          {questions.map((q, qIdx) => {
            const isMcq = q.kind === 'mcq';
            const selected = mcqAnswers[q.id];
            const numStatus = numSubmitted[q.id];
            const hintVisible = !isIndependent && Boolean(revealedHints[q.id]);
            const revealFeedback = isIndependent ? examSubmitted : selected !== undefined;

            return (
              <article
                key={q.id}
                className="rounded-xl border border-slate-800/90 bg-[#070B14] p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[14px] font-semibold leading-snug text-slate-100">
                    <span className="mr-1.5 font-mono text-sky-400">Q{qIdx + 1}.</span>
                    {q.prompt}
                  </p>
                  {!isIndependent && q.hint && (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedHints((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                      }
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-800 px-2 py-1 text-[11px] font-medium text-slate-400 hover:border-sky-400/40 hover:text-sky-200 whitespace-nowrap"
                    >
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Hint</span>
                    </button>
                  )}
                </div>

                {hintVisible && (
                  <p className="rounded-lg border border-indigo-400/25 bg-indigo-500/10 px-3 py-2 text-[12px] text-indigo-200">
                    Hint: {q.hint}
                  </p>
                )}

                {isMcq && q.options ? (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => {
                      const isCorrect = idx === q.correctIndex;
                      const isChosen = selected === idx;

                      let style =
                        'border-slate-700/80 bg-[#0E1525] text-slate-200 hover:border-sky-400/50 hover:bg-[#131C31]';
                      if (revealFeedback && isCorrect) {
                        style = 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100';
                      } else if (revealFeedback && isChosen && !isCorrect) {
                        style = 'border-rose-400/60 bg-rose-500/15 text-rose-100';
                      } else if (revealFeedback) {
                        style = 'border-slate-800/80 bg-[#0E1525]/50 text-slate-500';
                      } else if (isIndependent && isChosen) {
                        style = 'border-sky-400 bg-sky-400/15 text-sky-100';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isIndependent && examSubmitted}
                          onClick={() => handleSelectMcq(q, idx)}
                          className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${style}`}
                        >
                          <span>{opt}</span>
                          {revealFeedback && isCorrect && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                          )}
                          {revealFeedback && isChosen && !isCorrect && (
                            <XCircle className="h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      if (isIndependent) {
                        e.preventDefault();
                      } else {
                        handleSubmitNumericalAssisted(e, q);
                      }
                    }}
                    className="flex flex-wrap items-center gap-2"
                  >
                    <label htmlFor={`num-${q.id}`} className="sr-only">
                      Numerical answer
                    </label>
                    <input
                      id={`num-${q.id}`}
                      type="text"
                      inputMode="decimal"
                      disabled={isIndependent && examSubmitted}
                      value={numInputs[q.id] ?? ''}
                      onChange={(e) => {
                        setNumInputs((prev) => ({ ...prev, [q.id]: e.target.value }));
                        if (isIndependent && !examSubmitted) onAttemptLockChange?.(true);
                      }}
                      placeholder={`Enter numeric value${q.unit ? ` (${q.unit})` : ''}`}
                      className="h-10 min-w-[180px] flex-1 rounded-xl border border-slate-700 bg-[#0E1525] px-3 font-mono text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25 disabled:opacity-70"
                    />
                    {q.unit && (
                      <span className="font-mono text-[12px] text-slate-400">{q.unit}</span>
                    )}
                    {!isIndependent && (
                      <button
                        type="submit"
                        className="h-10 rounded-xl bg-sky-400 px-4 text-[13px] font-bold text-[#070B14] hover:bg-sky-300 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      >
                        Check
                      </button>
                    )}
                  </form>
                )}

                {/* Assisted MCQ Feedback */}
                {!isIndependent && isMcq && selected !== undefined && (
                  <div
                    data-testid="quiz-feedback"
                    className={`rounded-xl border p-3 text-[12.5px] leading-relaxed ${
                      selected === q.correctIndex
                        ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                        : 'border-rose-400/35 bg-rose-500/10 text-rose-100'
                    }`}
                  >
                    <span className="font-bold">
                      {selected === q.correctIndex ? 'Correct. ' : 'Not quite. '}
                    </span>
                    {q.explanation}
                  </div>
                )}

                {/* Assisted Numerical Feedback */}
                {!isIndependent && !isMcq && numStatus && (
                  <div
                    data-testid="quiz-feedback"
                    className={`rounded-xl border p-3 text-[12.5px] leading-relaxed ${
                      !numStatus.validFormat
                        ? 'border-amber-400/35 bg-amber-500/10 text-amber-100'
                        : numStatus.isCorrect
                          ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                          : 'border-rose-400/35 bg-rose-500/10 text-rose-100'
                    }`}
                  >
                    {!numStatus.validFormat ? (
                      <span>Please enter a valid number (for example, 13.33 or -10).</span>
                    ) : (
                      <>
                        <span className="font-bold">
                          {numStatus.isCorrect
                            ? 'Correct. '
                            : `Expected ${q.expectedValue}${q.unit ? ` ${q.unit}` : ''}. `}
                        </span>
                        {q.explanation}
                      </>
                    )}
                  </div>
                )}

                {/* Post-Submission Independent Feedback */}
                {isIndependent && examSubmitted && independentResults && (() => {
                  const res = independentResults.items[qIdx];
                  return (
                    <div
                      data-testid="independent-feedback"
                      className={`rounded-xl border p-3 text-[12.5px] leading-relaxed space-y-1 ${
                        res.ok
                          ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                          : 'border-rose-400/35 bg-rose-500/10 text-rose-100'
                      }`}
                    >
                      <p>
                        <span className="font-bold">
                          {res.ok
                            ? 'Correct. '
                            : q.kind === 'numerical'
                              ? `Expected ${q.expectedValue}${q.unit ? ` ${q.unit}` : ''}. `
                              : 'Incorrect. '}
                        </span>
                        {q.explanation}
                      </p>
                      {!res.ok && q.misconceptionNote && (
                        <p className="text-amber-100">
                          <span className="font-semibold">Misconception check: </span>
                          {q.misconceptionNote}
                        </p>
                      )}
                    </div>
                  );
                })()}
              </article>
            );
          })}
        </div>
      )}

      {/* Independent Exam Submit Action */}
      {isIndependent && !examSubmitted && questions.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070B14] p-3.5">
          <span className="text-[12.5px] text-slate-400">
            Ready to grade? Answers lock once submitted.
          </span>
          <button
            type="button"
            disabled={independentSelectedCount === 0}
            data-testid="submit-independent-btn"
            onClick={handleSubmitIndependentExam}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-400 px-5 text-[13px] font-bold text-[#070B14] hover:bg-emerald-300 disabled:opacity-45 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Submit Assessment</span>
          </button>
        </div>
      )}

      {/* Post-Submission Summary & Optional AI Written Reflection Feedback */}
      {isIndependent && examSubmitted && independentResults && (
        <div className="rounded-xl border border-sky-400/30 bg-[#070B14] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[14px] font-bold text-slate-100">
                Recorded as Independent Attempt — {independentResults.percent}%
              </h4>
              <p className="text-[12px] text-slate-400">
                Compare this transfer score with your Assisted Practice in Learning Analytics.
              </p>
            </div>
          </div>

          <form onSubmit={handleGetReflectionFeedback} className="space-y-2.5 border-t border-slate-800 pt-3">
            <label
              htmlFor={`reflect-${conceptKey}`}
              className="block text-[12px] font-medium text-slate-300"
            >
              Explain in your own words the core principle behind your answers (optional AI feedback)
            </label>
            <textarea
              id={`reflect-${conceptKey}`}
              rows={2}
              maxLength={400}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="Summarize why the principle holds even in a new scenario..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#0E1525] px-3.5 py-2 text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={feedbackLoading || reflection.trim().length < 5}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-indigo-400/45 bg-indigo-500/15 px-3 text-[12px] font-semibold text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-50"
              >
                {feedbackLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>Request AI Reasoning Feedback</span>
              </button>
              {!aiConfigured && (
                <span className="text-[11.5px] text-slate-500">
                  Requires server GEMINI_API_KEY
                </span>
              )}
            </div>
          </form>

          {feedbackError && (
            <p className="rounded-lg border border-amber-400/35 bg-amber-500/10 p-2.5 text-[12px] text-amber-100">
              {feedbackError}
            </p>
          )}
          {feedbackText && (
            <div className="rounded-lg border border-indigo-400/30 bg-indigo-500/10 p-3 text-[12.5px] leading-relaxed text-indigo-100 whitespace-pre-wrap">
              {feedbackText}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

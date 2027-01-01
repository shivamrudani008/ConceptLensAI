import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FlaskConical,
  Lightbulb,
  Lock,
  RotateCcw,
} from 'lucide-react';
import type { PredictionPrompt } from '../types/simulation';

interface PredictionPanelProps {
  conceptKey: string;
  conceptTitle: string;
  subject: string;
  prediction: PredictionPrompt;
  onJumpToSimulation?: () => void;
  onPredictionSubmitted?: (payload: {
    conceptKey: string;
    conceptTitle: string;
    subject: string;
    question: string;
    selectedOption: string;
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
    reasoning: string;
  }) => string | void;
  onPredictionCompared?: (predictionId: string) => void;
}

export const PredictionPanel: React.FC<PredictionPanelProps> = ({
  conceptKey,
  conceptTitle,
  subject,
  prediction,
  onJumpToSimulation,
  onPredictionSubmitted,
  onPredictionCompared,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [reasoning, setReasoning] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [compared, setCompared] = useState(false);
  const [recordedId, setRecordedId] = useState<string | null>(null);

  const isCorrect = selectedIndex === prediction.correctIndex;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIndex === null || submitted) return;
    setSubmitted(true);
    const maybeId = onPredictionSubmitted?.({
      conceptKey,
      conceptTitle,
      subject,
      question: prediction.question,
      selectedOption: prediction.options[selectedIndex],
      selectedIndex,
      correctIndex: prediction.correctIndex,
      isCorrect: selectedIndex === prediction.correctIndex,
      reasoning: reasoning.trim(),
    });
    if (typeof maybeId === 'string') {
      setRecordedId(maybeId);
    }
  };

  const handleCompare = () => {
    setCompared(true);
    if (recordedId) {
      onPredictionCompared?.(recordedId);
    }
  };

  const handleReset = () => {
    setSelectedIndex(null);
    setReasoning('');
    setSubmitted(false);
    setCompared(false);
    setRecordedId(null);
  };

  return (
    <section
      data-testid="prediction-panel"
      aria-label={`Prediction check for ${conceptTitle}`}
      className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300">
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Step 1 · Predict Before You Simulate</span>
          </div>
          <h2 className="text-[18px] font-bold tracking-tight text-slate-100">
            {conceptTitle} — Hypothesis Check
          </h2>
          <p className="text-[13px] text-slate-400">
            Commit to what you think will happen first. Making a prediction strengthens understanding
            even when the outcome surprises you.
          </p>
        </div>

        {submitted && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-[#070B14] px-3 text-[12px] font-semibold text-slate-300 hover:border-sky-400/50 hover:text-sky-200 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Try Again</span>
          </button>
        )}
      </div>

      {/* Scenario Prompt */}
      <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4 space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
          Experimental Scenario
        </div>
        <p className="text-[13.5px] leading-relaxed text-slate-200">{prediction.scenario}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2.5">
          <p className="text-[14.5px] font-semibold text-slate-100">{prediction.question}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label={prediction.question}>
            {prediction.options.map((opt, idx) => {
              const isSelected = selectedIndex === idx;
              const isAnswer = idx === prediction.correctIndex;

              let style =
                'border-slate-700/80 bg-[#070B14] text-slate-200 hover:border-sky-400/55 hover:bg-[#10192D]';
              if (compared && isAnswer) {
                style = 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100';
              } else if (compared && isSelected && !isAnswer) {
                style = 'border-amber-400/60 bg-amber-500/15 text-amber-100';
              } else if (isSelected) {
                style = 'border-sky-400 bg-sky-400/15 text-sky-100';
              } else if (submitted) {
                style = 'border-slate-800 bg-[#070B14]/60 text-slate-500';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={submitted}
                  data-testid={`prediction-option-${idx}`}
                  onClick={() => setSelectedIndex(idx)}
                  className={`flex min-h-[48px] items-start justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-left text-[13px] font-medium transition-colors disabled:cursor-default ${style}`}
                >
                  <span className="leading-snug">{opt}</span>
                  {compared && isAnswer && (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional brief reasoning */}
        <div className="space-y-1.5">
          <label
            htmlFor="prediction-reasoning"
            className="block text-[12px] font-medium text-slate-300"
          >
            Why do you expect this? <span className="text-slate-500">(Optional short reasoning)</span>
          </label>
          <textarea
            id="prediction-reasoning"
            rows={2}
            maxLength={320}
            disabled={submitted}
            value={reasoning}
            onChange={(e) => setReasoning(e.target.value)}
            placeholder="Write one sentence explaining your intuition or formula..."
            className="w-full rounded-xl border border-slate-700/80 bg-[#070B14] px-3.5 py-2.5 text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25 disabled:opacity-70"
          />
        </div>

        {!submitted && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[12px] text-slate-400">
              Select an outcome to lock your prediction and test it in the live lab.
            </span>
            <button
              type="submit"
              disabled={selectedIndex === null}
              data-testid="submit-prediction-btn"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-sky-400 px-5 text-[13px] font-bold text-[#070B14] transition-colors hover:bg-sky-300 disabled:opacity-45 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Lock Prediction</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </form>

      {/* Step 2: Locked state — encourage experimentation before revealing */}
      {submitted && !compared && (
        <div
          data-testid="prediction-locked-card"
          className="rounded-xl border border-sky-400/35 bg-sky-400/10 p-4 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
            <div className="space-y-1">
              <h3 className="text-[14px] font-bold text-slate-100">
                Prediction locked — now test it
              </h3>
              <p className="text-[13px] leading-relaxed text-slate-300">
                You predicted:{' '}
                <span className="font-semibold text-sky-200">
                  {selectedIndex !== null ? prediction.options[selectedIndex] : ''}
                </span>
                . Run the interactive simulation to observe the real behavior, then compare your
                expectation against the actual result.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {onJumpToSimulation && (
              <button
                type="button"
                onClick={onJumpToSimulation}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-sky-400 px-4 text-[13px] font-bold text-[#070B14] hover:bg-sky-300 whitespace-nowrap"
              >
                <FlaskConical className="h-4 w-4" aria-hidden="true" />
                <span>Open Simulation Lab</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCompare}
              data-testid="compare-prediction-btn"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-indigo-400/50 bg-indigo-500/20 px-4 text-[13px] font-semibold text-indigo-100 hover:bg-indigo-500/30 whitespace-nowrap"
            >
              <span>Compare with Actual Result</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Comparison & Principle Reflection */}
      {compared && (
        <div
          data-testid="prediction-comparison-card"
          className={`rounded-xl border p-4 sm:p-5 space-y-4 ${
            isCorrect
              ? 'border-emerald-400/40 bg-emerald-500/10'
              : 'border-amber-400/40 bg-amber-500/10'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <Lightbulb
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                isCorrect ? 'text-emerald-300' : 'text-amber-300'
              }`}
              aria-hidden="true"
            />
            <div>
              <h3 className="text-[15px] font-bold text-slate-100">
                {isCorrect
                  ? 'Your intuition matched the experiment'
                  : 'Surprising result — a useful learning moment'}
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-200">
                {prediction.actualOutcome}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800/90 bg-[#070B14] p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Your Prediction
              </div>
              <p className="mt-1 text-[13px] text-slate-100">
                {selectedIndex !== null ? prediction.options[selectedIndex] : ''}
              </p>
              {reasoning.trim() && (
                <p className="mt-1.5 text-[12px] text-slate-400">
                  Reasoning: {reasoning.trim()}
                </p>
              )}
            </div>

            <div className="rounded-lg border border-slate-800/90 bg-[#070B14] p-3">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Core Principle
              </div>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-200">
                {prediction.principleExplanation}
              </p>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-800/70 pt-3 text-[12.5px]">
            {!isCorrect && (
              <p className="text-amber-100">
                <span className="font-semibold">Common misconception: </span>
                {prediction.possibleMisconception}
              </p>
            )}
            <p className="text-slate-300">
              <span className="font-semibold text-sky-300">Next experiment to try: </span>
              {prediction.followUpSuggestion}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

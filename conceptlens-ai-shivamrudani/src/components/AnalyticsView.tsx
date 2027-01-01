import React, { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  Compass,
  Info,
  ShieldCheck,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { LearningDashboardState, SimulationId } from '../types/simulation';
import { computeLearningAnalytics } from '../utils/storage';

interface AnalyticsViewProps {
  dashboard: LearningDashboardState;
  onSelectSimulation: (id: SimulationId, label: string) => void;
  onVisualizeTopic: (topic: string) => void;
  onOpenAssessments: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  dashboard,
  onSelectSimulation,
  onVisualizeTopic,
  onOpenAssessments,
}) => {
  const analytics = useMemo(() => computeLearningAnalytics(dashboard), [dashboard]);

  const gapLabel = useMemo(() => {
    if (analytics.completionLearningGap === null) return null;
    if (analytics.completionLearningGap >= 20) {
      return {
        tone: 'text-amber-300',
        border: 'border-amber-400/35 bg-amber-500/10',
        text: 'Noticeable gap between assisted practice and independent recall. Revisit core principles without hints and retake independent transfer checks.',
      };
    }
    if (analytics.completionLearningGap > 0) {
      return {
        tone: 'text-sky-300',
        border: 'border-sky-400/35 bg-sky-400/10',
        text: 'Modest gap — you perform slightly better with hints than alone. One more independent practice pass should tighten mastery.',
      };
    }
    return {
      tone: 'text-emerald-300',
      border: 'border-emerald-400/35 bg-emerald-500/10',
      text: 'Strong transfer — your independent scores match or exceed your assisted practice scores.',
    };
  }, [analytics.completionLearningGap]);

  return (
    <div className="space-y-6" data-testid="analytics-view">
      <header className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300">
          <Activity className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Evidence-Based Learning Telemetry</span>
        </div>
        <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
          Learning Analytics
        </h1>
        <p className="mt-1 text-[13.5px] text-slate-400 max-w-2xl">
          Calculated directly from your real predictions, assisted practice quizzes, and locked
          independent assessments saved in this browser. No numbers are simulated.
        </p>
      </header>

      {/* Primary KPI Strip */}
      <section aria-label="Core analytics metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Independent Mastery</span>
          </div>
          <div
            data-testid="analytics-independent-avg"
            className="mt-2 font-mono text-2xl font-bold text-emerald-300 tabular-nums"
          >
            {analytics.independentAveragePercent !== null
              ? `${analytics.independentAveragePercent}%`
              : '—'}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {analytics.independentCount} independent attempt{analytics.independentCount === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-slate-400">
            <Target className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>Prediction Accuracy</span>
          </div>
          <div
            data-testid="analytics-prediction-acc"
            className="mt-2 font-mono text-2xl font-bold text-sky-300 tabular-nums"
          >
            {analytics.predictionAccuracyPercent !== null
              ? `${analytics.predictionAccuracyPercent}%`
              : '—'}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {analytics.totalPredictions} prediction{analytics.totalPredictions === 1 ? '' : 's'} logged
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-slate-400">
            <Compass className="h-4 w-4 text-indigo-400" aria-hidden="true" />
            <span>Simulations Tried</span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-indigo-300 tabular-nums">
            {analytics.simulationsTriedCount} / 13
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            {analytics.totalExplored} total concepts explored
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-medium text-slate-400">
            <TrendingUp className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>Attempt Improvement</span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-amber-300 tabular-nums">
            {analytics.improvementBetweenAttempts !== null
              ? `${analytics.improvementBetweenAttempts > 0 ? '+' : ''}${analytics.improvementBetweenAttempts} pts`
              : '—'}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Avg change across retakes
          </p>
        </div>
      </section>

      {/* Completion-Learning Gap Indicator */}
      <section
        data-testid="completion-learning-gap-card"
        className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-300">
              Signature Diagnostic
            </p>
            <h2 className="mt-0.5 text-[18px] font-bold text-slate-100">
              Completion-Learning Gap Indicator
            </h2>
            <p className="mt-1 text-[13px] text-slate-400 max-w-2xl">
              Compares your average score on <span className="text-slate-200">Assisted Practice</span>{' '}
              (with hints and instant feedback) against your average score on{' '}
              <span className="text-slate-200">Independent Assessments</span> (no hints, no AI Tutor).
            </p>
          </div>

          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Gap (Assisted − Independent)
            </div>
            <div
              data-testid="completion-gap-value"
              className={`mt-0.5 font-mono text-2xl font-bold tabular-nums ${
                gapLabel ? gapLabel.tone : 'text-slate-500'
              }`}
            >
              {analytics.completionLearningGap !== null
                ? `${analytics.completionLearningGap > 0 ? '+' : ''}${analytics.completionLearningGap} pts`
                : '—'}
            </div>
          </div>
        </div>

        {analytics.assistedAveragePercent === null && analytics.independentAveragePercent === null ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-[#070B14] p-5 text-[13px] text-slate-400 space-y-3">
            <p>
              Complete at least one <strong className="text-slate-200">Practice Quiz</strong> and one{' '}
              <strong className="text-slate-200">Independent Test</strong> to compute your
              Completion-Learning Gap.
            </p>
            <button
              type="button"
              onClick={onOpenAssessments}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-400 px-3.5 text-[12.5px] font-bold text-[#070B14] hover:bg-emerald-300"
            >
              <span>Start an Independent Test</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Simple Crisp Horizontal SVG/Bar Comparison */}
            <div className="space-y-3 rounded-xl border border-slate-800 bg-[#070B14] p-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="font-medium text-slate-300">
                    Assisted Practice ({analytics.assistedCount} attempt{analytics.assistedCount === 1 ? '' : 's'})
                  </span>
                  <span className="font-mono font-bold text-sky-300 tabular-nums">
                    {analytics.assistedAveragePercent !== null
                      ? `${analytics.assistedAveragePercent}%`
                      : 'No data yet'}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-sky-400 transition-all duration-300"
                    style={{ width: `${analytics.assistedAveragePercent ?? 0}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="font-medium text-slate-300">
                    Independent Assessment ({analytics.independentCount} attempt{analytics.independentCount === 1 ? '' : 's'})
                  </span>
                  <span className="font-mono font-bold text-emerald-300 tabular-nums">
                    {analytics.independentAveragePercent !== null
                      ? `${analytics.independentAveragePercent}%`
                      : 'No data yet'}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${analytics.independentAveragePercent ?? 0}%` }}
                  />
                </div>
              </div>
            </div>

            {gapLabel && (
              <div className={`rounded-xl border p-3.5 text-[13px] leading-relaxed ${gapLabel.border}`}>
                {gapLabel.text}
              </div>
            )}
          </div>
        )}

        <p className="flex items-start gap-2 text-[11.5px] leading-relaxed text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Note: This indicator is a rough numeric difference between two quiz formats in this
            browser. It is not a measure of intelligence, aptitude, or any medical/learning condition.
          </span>
        </p>
      </section>

      {/* Bottom Grid: Subject Breakdown & Topics Requiring Revision */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 lg:col-span-6 space-y-3.5">
          <h2 className="text-[14px] font-bold text-slate-100">Subject-wise Performance</h2>
          {analytics.subjectBreakdown.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-800 bg-[#070B14] p-4 text-[13px] text-slate-400">
              Try a prediction or quiz in Physics, Mathematics, Chemistry, or Computer Science to
              populate subject performance bars.
            </p>
          ) : (
            <div className="space-y-3">
              {analytics.subjectBreakdown.map((item) => (
                <div
                  key={item.subject}
                  className="rounded-xl border border-slate-800 bg-[#070B14] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-slate-100">{item.subject}</span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {item.attemptCount} signal{item.attemptCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11.5px] tabular-nums">
                    <div className="rounded-lg bg-[#0E1525] px-2 py-1.5">
                      <div className="text-[10px] text-slate-500">Assisted</div>
                      <div className="text-sky-300">
                        {item.assistedAvg !== null ? `${item.assistedAvg}%` : '—'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#0E1525] px-2 py-1.5">
                      <div className="text-[10px] text-slate-500">Indep.</div>
                      <div className="text-emerald-300">
                        {item.independentAvg !== null ? `${item.independentAvg}%` : '—'}
                      </div>
                    </div>
                    <div className="rounded-lg bg-[#0E1525] px-2 py-1.5">
                      <div className="text-[10px] text-slate-500">Predict</div>
                      <div className="text-indigo-300">
                        {item.predictionAvg !== null ? `${item.predictionAvg}%` : '—'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 lg:col-span-6 space-y-3.5">
          <h2 className="text-[14px] font-bold text-slate-100">Recommended Revision</h2>
          {analytics.topicsToRevise.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-800 bg-[#070B14] p-4 text-[13px] text-slate-400">
              No weak spots flagged yet. Any concept with an independent score below 70% or a large
              practice-to-test gap will automatically appear here.
            </p>
          ) : (
            <div className="space-y-2.5">
              {analytics.topicsToRevise.map((item) => (
                <button
                  key={item.conceptKey}
                  type="button"
                  onClick={() => {
                    if (item.conceptKey.startsWith('sim:')) {
                      const simId = item.conceptKey.replace('sim:', '') as SimulationId;
                      onSelectSimulation(simId, item.conceptTitle);
                    } else {
                      onVisualizeTopic(item.conceptTitle);
                    }
                  }}
                  className="group flex w-full items-start justify-between gap-3 rounded-xl border border-slate-800 bg-[#070B14] p-3.5 text-left transition-colors hover:border-sky-400/50"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-slate-100 group-hover:text-sky-200">
                      {item.conceptTitle}
                    </div>
                    <p className="mt-1 text-[12px] text-slate-400">{item.reason}</p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 group-hover:text-sky-300" />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

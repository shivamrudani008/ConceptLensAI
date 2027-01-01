import React, { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  ALL_SIMULATIONS_V2,
  FULL_INDEPENDENT_BANK,
  FULL_SIMULATION_CATALOG,
} from '../simulations/registry';
import type {
  AssessmentMode,
  LearningDashboardState,
  QuizDifficulty,
  SimulationId,
} from '../types/simulation';
import { AdaptiveQuizPanel } from './AdaptiveQuizPanel';

interface AssessmentViewProps {
  dashboard: LearningDashboardState;
  aiConfigured: boolean;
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

export const AssessmentView: React.FC<AssessmentViewProps> = ({
  dashboard,
  aiConfigured,
  onQuizCompleted,
}) => {
  const [selectedId, setSelectedId] = useState<SimulationId>('newtons_laws');
  const activeMeta = FULL_SIMULATION_CATALOG[selectedId];

  const independentAttempts = useMemo(
    () => dashboard.quizAttempts.filter((a) => a.mode === 'independent'),
    [dashboard.quizAttempts],
  );

  return (
    <div className="space-y-5" data-testid="assessment-view">
      <header className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 space-y-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Closed-Book Transfer Testing</span>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
            Independent Assessment Hub
          </h1>
          <p className="mt-1 text-[13.5px] text-slate-400 max-w-2xl">
            Verify that you can solve novel, unseen problems without hints, instant answers, or AI
            assistance. Scores feed directly into your Completion-Learning Gap indicator.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ALL_SIMULATIONS_V2.map((sim) => {
            const active = selectedId === sim.id;
            return (
              <button
                key={sim.id}
                type="button"
                onClick={() => setSelectedId(sim.id)}
                className={`rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'border-emerald-400/55 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                {sim.shortTitle}
              </button>
            );
          })}
        </div>
      </header>

      <AdaptiveQuizPanel
        key={selectedId}
        conceptKey={`sim:${selectedId}`}
        conceptTitle={activeMeta.title}
        subject={activeMeta.category}
        baseQuestions={FULL_INDEPENDENT_BANK[selectedId]}
        aiConfigured={aiConfigured}
        mode="independent"
        onQuizCompleted={onQuizCompleted}
      />

      {/* Recent Independent History */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[14px] font-bold text-slate-100">Recent Independent Attempts</h2>
          <span className="font-mono text-[11.5px] text-slate-400 tabular-nums">
            {independentAttempts.length} recorded
          </span>
        </div>

        {independentAttempts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-800 bg-[#070B14] p-4 text-[13px] text-slate-400">
            No independent tests completed yet. Select any concept above and submit an assessment to
            measure true independent recall.
          </p>
        ) : (
          <div className="space-y-2">
            {independentAttempts.slice(0, 8).map((qa) => {
              const pct = qa.total > 0 ? Math.round((qa.score / qa.total) * 100) : 0;
              return (
                <div
                  key={qa.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070B14] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-slate-100">
                      {qa.conceptTitle}
                    </p>
                    <p className="text-[11.5px] text-slate-400">
                      {qa.subject} · {new Date(qa.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="font-mono text-[12.5px] font-bold tabular-nums text-emerald-300">
                    {qa.score}/{qa.total} ({pct}%)
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

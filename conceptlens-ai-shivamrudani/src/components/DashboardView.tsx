import React, { useMemo } from 'react';
import {
  Activity,
  ArrowRight,
  Bookmark,
  Clock,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import type {
  DynamicConcept,
  LearningDashboardState,
  SimulationId,
} from '../types/simulation';
import { computeLearningAnalytics, getSuggestedTopics } from '../utils/storage';

interface DashboardViewProps {
  dashboard: LearningDashboardState;
  onSelectSimulation: (id: SimulationId, label: string) => void;
  onOpenDynamicConcept: (concept: DynamicConcept) => void;
  onVisualizeTopic: (topic: string) => void;
  onRemoveSaved: (key: string) => void;
  onOpenAnalytics: () => void;
  onOpenSaved: () => void;
  onOpenAssessments: () => void;
  onClearHistory: () => void;
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  dashboard,
  onSelectSimulation,
  onOpenDynamicConcept,
  onVisualizeTopic,
  onRemoveSaved,
  onOpenAnalytics,
  onOpenSaved,
  onOpenAssessments,
  onClearHistory,
}) => {
  const analytics = useMemo(() => computeLearningAnalytics(dashboard), [dashboard]);
  const suggested = useMemo(() => getSuggestedTopics(dashboard), [dashboard]);

  return (
    <div className="space-y-6" data-testid="learning-dashboard">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300">
            Student Workspace · Guest Mode
          </p>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
            Welcome back, {dashboard.preferences.displayName}
          </h1>
          <p className="mt-1 text-[13px] text-slate-400">
            Saved locally in this browser. Continue learning, check your Learning Gap, or test
            yourself independently.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAnalytics}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-400/10 px-3 text-[12px] font-semibold text-sky-200 hover:bg-sky-400/20"
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Full Analytics</span>
          </button>
          <button
            type="button"
            onClick={onOpenAssessments}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3 text-[12px] font-semibold text-emerald-200 hover:bg-emerald-500/20"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Independent Test</span>
          </button>
          {(dashboard.recent.length > 0 || dashboard.quizAttempts.length > 0) && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-700/80 bg-[#070B14] px-2.5 text-[11.5px] font-semibold text-slate-400 hover:border-rose-400/40 hover:text-rose-200"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </header>

      {/* 4 Key Learning Metrics */}
      <section aria-label="Learning metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Independent Mastery</span>
          </div>
          <div
            data-testid="stat-mastery"
            className="mt-2 font-mono text-2xl font-bold text-emerald-300 tabular-nums"
          >
            {analytics.independentAveragePercent !== null
              ? `${analytics.independentAveragePercent}%`
              : '—'}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {analytics.independentCount} test{analytics.independentCount === 1 ? '' : 's'} taken
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-400">
            <Activity className="h-4 w-4 text-indigo-400" aria-hidden="true" />
            <span>Learning Gap</span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-indigo-300 tabular-nums">
            {analytics.completionLearningGap !== null
              ? `${analytics.completionLearningGap > 0 ? '+' : ''}${analytics.completionLearningGap} pts`
              : '—'}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">Assisted − Independent</p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-400">
            <Target className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>Prediction Accuracy</span>
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-sky-300 tabular-nums">
            {analytics.predictionAccuracyPercent !== null
              ? `${analytics.predictionAccuracyPercent}%`
              : '—'}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {analytics.totalPredictions} logged
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-400">
            <Bookmark className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>Saved / Explored</span>
          </div>
          <div
            data-testid="stat-explored"
            className="mt-2 font-mono text-2xl font-bold text-slate-100 tabular-nums"
          >
            {analytics.totalSaved} / {analytics.totalExplored}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {analytics.simulationsTriedCount} of 13 labs tried
          </p>
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Saved Concepts */}
        <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 lg:col-span-6">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-[14px] font-bold text-slate-100">Saved Concepts</h2>
            <button
              type="button"
              onClick={onOpenSaved}
              className="text-[11.5px] font-semibold text-sky-300 hover:underline"
            >
              Open Library ({dashboard.saved.length}) →
            </button>
          </div>

          {dashboard.saved.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#070B14] p-5 text-center text-[13px] text-slate-400">
              No saved concepts yet. Tap Save on any simulation or AI guide to pin it here.
            </div>
          ) : (
            <div className="space-y-2" data-testid="saved-concepts-list">
              {dashboard.saved.slice(0, 5).map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#070B14] p-3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (item.kind === 'predefined' && item.simId) {
                        onSelectSimulation(item.simId, item.title);
                      } else if (item.dynamicConcept) {
                        onOpenDynamicConcept(item.dynamicConcept);
                      } else {
                        onVisualizeTopic(item.title);
                      }
                    }}
                    className="min-w-0 flex-1 text-left group"
                  >
                    <p className="truncate text-[13.5px] font-semibold text-slate-100 group-hover:text-sky-300">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-slate-400">
                      {item.subject} · {item.kind === 'predefined' ? 'Interactive Lab' : 'AI Guide'}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSaved(item.key)}
                    aria-label={`Remove ${item.title}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Continue / Recently Explored */}
        <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 lg:col-span-6">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-[14px] font-bold text-slate-100">Recently Explored</h2>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {dashboard.recent.length} recent
            </span>
          </div>

          {dashboard.recent.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#070B14] p-5 text-center text-[13px] text-slate-400">
              Start exploring any simulation or topic to build your learning timeline.
            </div>
          ) : (
            <div className="space-y-2" data-testid="recent-concepts-list">
              {dashboard.recent.slice(0, 6).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    if (item.kind === 'predefined' && item.simId) {
                      onSelectSimulation(item.simId, item.title);
                    } else {
                      const savedMatch = dashboard.saved.find(
                        (s) => s.key === item.key && s.dynamicConcept,
                      );
                      if (savedMatch?.dynamicConcept) {
                        onOpenDynamicConcept(savedMatch.dynamicConcept);
                      } else {
                        onVisualizeTopic(item.title);
                      }
                    }
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-left transition-colors hover:border-sky-400/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-slate-100">{item.title}</p>
                    <p className="text-[11px] text-slate-400">
                      {item.subject} · {item.kind === 'predefined' ? '60fps Lab' : 'AI Concept'}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-slate-500">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatShortDate(item.visitedAt)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Revision Priorities */}
        <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 lg:col-span-6">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-[14px] font-bold text-slate-100">Topics to Revisit</h2>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {analytics.topicsToRevise.length} flagged
            </span>
          </div>

          {analytics.topicsToRevise.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-800 bg-[#070B14] p-5 text-center text-[13px] text-slate-400">
              Complete assisted practice and independent tests to generate personalized revision
              priorities.
            </div>
          ) : (
            <div className="space-y-2.5">
              {analytics.topicsToRevise.slice(0, 4).map((item) => (
                <button
                  key={item.conceptKey}
                  type="button"
                  onClick={() => {
                    if (item.conceptKey.startsWith('sim:')) {
                      onSelectSimulation(
                        item.conceptKey.replace('sim:', '') as SimulationId,
                        item.conceptTitle,
                      );
                    } else {
                      onVisualizeTopic(item.conceptTitle);
                    }
                  }}
                  className="group flex w-full items-start justify-between gap-3 rounded-xl border border-slate-800 bg-[#070B14] p-3 text-left hover:border-sky-400/50"
                >
                  <div>
                    <div className="text-[13px] font-semibold text-slate-100 group-hover:text-sky-200">
                      {item.conceptTitle}
                    </div>
                    <p className="mt-1 text-[11.5px] text-slate-400">{item.reason}</p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 group-hover:text-sky-300" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Suggested Next Topics */}
        <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 lg:col-span-6">
          <div className="flex items-center gap-2 mb-3.5">
            <Sparkles className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <h2 className="text-[14px] font-bold text-slate-100">Suggested Next Labs</h2>
          </div>

          <div className="space-y-2.5">
            {suggested.map((topic) => (
              <button
                key={topic.title}
                type="button"
                onClick={() => {
                  if (topic.kind === 'predefined' && topic.simId) {
                    onSelectSimulation(topic.simId, topic.title);
                  } else {
                    onVisualizeTopic(topic.title);
                  }
                }}
                className="group flex w-full items-start justify-between gap-3 rounded-xl border border-slate-800 bg-[#070B14] p-3 text-left transition-colors hover:border-sky-400/50"
              >
                <div>
                  <div className="text-[13px] font-semibold text-slate-100 group-hover:text-sky-200">
                    {topic.title}
                    <span className="ml-2 text-[11px] font-normal text-slate-400">
                      {topic.subject}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">
                    {topic.reason}
                  </p>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-slate-500 group-hover:text-sky-300" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Atom,
  BarChart3,
  Bookmark,
  Calculator,
  Clock,
  Cpu,
  FlaskConical,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  ALL_SIMULATIONS_V2,
  FEATURED_DEMO_IDS_V2,
  FULL_SIMULATION_CATALOG,
} from '../simulations/registry';
import type {
  DynamicConcept,
  LearningDashboardState,
  SimulationId,
  SubjectCategory,
} from '../types/simulation';
import { InputSection, type UploadedPreview } from './InputSection';

interface ExploreHomeProps {
  query: string;
  onQueryChange: (value: string) => void;
  onVisualize: (overrideText?: string) => void;
  onSelectSimulation: (id: SimulationId, label: string) => void;
  onOpenDynamicConcept: (concept: DynamicConcept) => void;
  onOpenFormulaLab: () => void;
  onOpenDashboard: () => void;
  onOpenAssessments: () => void;
  onOpenAnalytics: () => void;
  uploadedPreview: UploadedPreview | null;
  onImageSelected: (file: File) => void;
  onClearPreview: () => void;
  isGenerating: boolean;
  aiConfigured: boolean;
  dashboard: LearningDashboardState;
}

const LEARNING_STAGES = [
  { step: '01', name: 'Predict', note: 'Commit to a hypothesis' },
  { step: '02', name: 'Experiment', note: 'Manipulate live variables' },
  { step: '03', name: 'Understand', note: 'Compare outcome & theory' },
  { step: '04', name: 'Practice', note: 'Guided hints & feedback' },
  { step: '05', name: 'Test Solo', note: 'Closed-book verification' },
  { step: '06', name: 'Improve', note: 'Track your real gap' },
];

const CATEGORY_TABS: Array<{ id: 'All' | SubjectCategory; label: string }> = [
  { id: 'All', label: 'All Subjects' },
  { id: 'Physics', label: 'Physics' },
  { id: 'Mathematics', label: 'Mathematics' },
  { id: 'Chemistry', label: 'Chemistry' },
  { id: 'Computer Science', label: 'Computer Science' },
];

const CURATED_AI_TOPICS: Array<{
  title: string;
  category: SubjectCategory;
  blurb: string;
}> = [
  {
    title: 'Doppler Effect',
    category: 'Physics',
    blurb: 'Observed frequency shift for moving wave sources and observers',
  },
  {
    title: 'Fourier Transform',
    category: 'Mathematics',
    blurb: 'Decomposing time-domain signals into frequency spectrum components',
  },
  {
    title: 'Eigenvalues and Eigenvectors',
    category: 'Mathematics',
    blurb: 'Invariant directions and scaling factors under linear transformations',
  },
  {
    title: 'Chemical Bonding',
    category: 'Chemistry',
    blurb: 'Ionic, covalent, metallic bonds and electronegativity differences',
  },
  {
    title: 'Binary Search Trees',
    category: 'Computer Science',
    blurb: 'Ordered node invariants, O(log n) lookup, and tree balancing',
  },
  {
    title: 'Neural Networks',
    category: 'Computer Science',
    blurb: 'Weighted sums, activation functions, loss gradients, and backprop',
  },
];

const categoryIcon = (cat: SubjectCategory) => {
  switch (cat) {
    case 'Physics':
      return Atom;
    case 'Mathematics':
      return Calculator;
    case 'Chemistry':
      return FlaskConical;
    case 'Computer Science':
      return Cpu;
    default:
      return Layers;
  }
};

export const ExploreHome: React.FC<ExploreHomeProps> = ({
  query,
  onQueryChange,
  onVisualize,
  onSelectSimulation,
  onOpenDynamicConcept,
  onOpenFormulaLab,
  onOpenDashboard,
  onOpenAssessments,
  onOpenAnalytics,
  uploadedPreview,
  onImageSelected,
  onClearPreview,
  isGenerating,
  aiConfigured,
  dashboard,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | SubjectCategory>('All');

  const filteredSimulations = useMemo(() => {
    if (selectedCategory === 'All') return ALL_SIMULATIONS_V2;
    return ALL_SIMULATIONS_V2.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  const filteredAiTopics = useMemo(() => {
    if (selectedCategory === 'All') return CURATED_AI_TOPICS;
    return CURATED_AI_TOPICS.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <div className="space-y-8">
      {/* ConceptLensAI 2.0 Vision Hero */}
      <section className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0E1525] via-[#0E1525] to-[#0A1328] p-5 sm:p-7 shadow-[0_14px_40px_-14px_rgba(0,0,0,0.75)]">
        <div className="flex flex-col gap-5">
          <div className="max-w-3xl space-y-2.5">
            <div className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-sky-300">
              ConceptLensAI 2.0 · Virtual STEM Laboratory
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-50 leading-tight">
              Learn Beyond the Answer.{' '}
              <span className="text-sky-400">Understand why it happens.</span>
            </h1>

            <p className="text-[14px] sm:text-[15px] leading-relaxed text-slate-300">
              Don&apos;t just read solutions — predict the outcome, experiment inside 13 live 60fps
              simulations, practice with Socratic guidance, and verify mastery with locked
              independent assessments.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onSelectSimulation('newtons_laws', "Newton's Laws of Motion")}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-sky-400 px-4 text-[13px] font-bold text-[#070B14] hover:bg-sky-300 whitespace-nowrap"
              >
                <span>Try Newton&apos;s Laws Lab</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenAssessments}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-[#070B14] px-4 text-[13px] font-semibold text-slate-200 hover:border-emerald-400/55 hover:text-emerald-200 whitespace-nowrap"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Independent Tests</span>
              </button>
              <button
                type="button"
                onClick={onOpenAnalytics}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-[#070B14] px-4 text-[13px] font-semibold text-slate-200 hover:border-indigo-400/55 hover:text-indigo-200 whitespace-nowrap"
              >
                <BarChart3 className="h-4 w-4 text-indigo-400" aria-hidden="true" />
                <span>Learning Gap Analytics</span>
              </button>
            </div>
          </div>

          {/* Search, Photo Upload & Try Pills */}
          <InputSection
            query={query}
            onQueryChange={onQueryChange}
            onVisualize={onVisualize}
            onSelectSimulation={onSelectSimulation}
            uploadedPreview={uploadedPreview}
            onImageSelected={onImageSelected}
            onClearPreview={onClearPreview}
            isGenerating={isGenerating}
          />
        </div>
      </section>

      {/* Compact 6-Stage Learning Cycle Strip */}
      <section aria-label="Six-stage learning cycle" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {LEARNING_STAGES.map((stage) => (
          <div
            key={stage.step}
            className="rounded-xl border border-slate-800/80 bg-[#0E1525] px-3 py-2.5"
          >
            <div className="font-mono text-[10.5px] font-semibold text-sky-400">
              {stage.step}
            </div>
            <div className="mt-0.5 text-[13px] font-bold text-slate-100">{stage.name}</div>
            <div className="mt-0.5 text-[11px] text-slate-400">{stage.note}</div>
          </div>
        ))}
      </section>

      {/* Recently Explored & Saved Quick Strip */}
      {(dashboard.recent.length > 0 || dashboard.saved.length > 0) && (
        <section aria-label="Recent learning activity" className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {dashboard.recent.length > 0 && (
            <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4">
              <div className="flex items-center justify-between mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                  Continue Exploring
                </span>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="text-[11.5px] font-semibold text-sky-300 hover:underline"
                >
                  View Dashboard →
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {dashboard.recent.slice(0, 4).map((item) => (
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
                          onVisualize(item.title);
                        }
                      }
                    }}
                    className="rounded-lg border border-slate-700/80 bg-[#070B14] px-3 py-1.5 text-[12px] font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-sky-200"
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {dashboard.saved.length > 0 && (
            <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4">
              <div className="flex items-center justify-between mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <Bookmark className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  Saved Concepts ({dashboard.saved.length})
                </span>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="text-[11.5px] font-semibold text-sky-300 hover:underline"
                >
                  Manage Saved →
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {dashboard.saved.slice(0, 4).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      if (item.kind === 'predefined' && item.simId) {
                        onSelectSimulation(item.simId, item.title);
                      } else if (item.dynamicConcept) {
                        onOpenDynamicConcept(item.dynamicConcept);
                      } else {
                        onVisualize(item.title);
                      }
                    }}
                    className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-[12px] font-medium text-emerald-200 transition-colors hover:bg-emerald-500/20"
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Featured Interactive Demos */}
      <section aria-labelledby="featured-demos-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <h2
            id="featured-demos-heading"
            className="text-[11.5px] font-semibold tracking-[0.14em] text-slate-400 uppercase"
          >
            FEATURED INTERACTIVE LABS
          </h2>
          <button
            type="button"
            onClick={onOpenFormulaLab}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-sky-300 hover:underline"
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Formula &amp; Graph Lab</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_DEMO_IDS_V2.map((id) => {
            const sim = FULL_SIMULATION_CATALOG[id];
            return (
              <button
                key={sim.id}
                type="button"
                onClick={() => onSelectSimulation(sim.id, sim.shortTitle)}
                className="group flex flex-col justify-between gap-3 rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4 text-left transition-all duration-150 hover:border-sky-400/50 hover:bg-[#121B30] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <div>
                  <div className="text-[11px] font-medium text-slate-400">
                    <span className="font-semibold text-sky-300">{sim.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{sim.difficulty}</span>
                  </div>
                  <h3 className="mt-2 text-[15px] font-bold text-slate-100 group-hover:text-sky-200 transition-colors">
                    {sim.shortTitle}
                  </h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-slate-400 line-clamp-2">
                    {sim.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-800/80 pt-2.5 text-[12px] font-semibold text-sky-300">
                  <span>Predict &amp; Simulate</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Subject Category Explorer: All 13 Interactive Labs + Curated AI Topics */}
      <section aria-labelledby="library-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="library-heading" className="text-[16px] font-bold text-slate-100">
              Interactive Simulation Library ({ALL_SIMULATIONS_V2.length})
            </h2>
            <p className="text-[12.5px] text-slate-400">
              All 13 labs run offline at 60fps with predictions, Formula Lab curves, and locked
              independent tests.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter STEM concepts by subject"
            className="flex gap-1.5 overflow-x-auto no-scrollbar"
          >
            {CATEGORY_TABS.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`h-9 shrink-0 rounded-lg border px-3 text-[12px] font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'border-sky-400/50 bg-sky-400/15 text-sky-200'
                      : 'border-slate-800 bg-[#0E1525] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredSimulations.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {filteredSimulations.map((sim) => {
              const Icon = categoryIcon(sim.category);
              return (
                <button
                  key={sim.id}
                  type="button"
                  onClick={() => onSelectSimulation(sim.id, sim.shortTitle)}
                  data-testid={`library-sim-${sim.id}`}
                  className="group flex flex-col justify-between gap-3 rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4 text-left transition-all hover:border-sky-400/50 hover:bg-[#121B30] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-[#070B14] text-sky-300">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-[11px] font-medium text-slate-400">
                        {sim.subject} · {sim.difficulty}
                      </span>
                    </div>
                    <h4 className="mt-3 text-[14px] font-bold text-slate-100 group-hover:text-sky-200">
                      {sim.shortTitle}
                    </h4>
                    <p className="mt-1 text-[12px] leading-relaxed text-slate-400 line-clamp-2">
                      {sim.subtitle}
                    </p>
                  </div>
                  <span className="text-[11.5px] font-semibold text-sky-300/90 group-hover:text-sky-200">
                    Open Interactive Lab →
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Dynamic AI Concept Prompts */}
        {filteredAiTopics.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
              <h3 className="text-[11px] font-semibold tracking-[0.14em] text-indigo-300 uppercase">
                Explore Any Additional Topic With AI
              </h3>
              {!aiConfigured && (
                <span className="text-[11px] text-amber-300">
                  Requires server GEMINI_API_KEY
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAiTopics.map((topic) => (
                <button
                  key={topic.title}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onVisualize(topic.title)}
                  className="group flex flex-col justify-between gap-2.5 rounded-2xl border border-indigo-400/20 bg-[#0E1525] p-4 text-left transition-all hover:border-indigo-400/55 hover:bg-[#131B31] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-indigo-300">
                        {topic.category}
                      </span>
                      <Sparkles className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
                    </div>
                    <h4 className="mt-2 text-[14px] font-bold text-slate-100 group-hover:text-indigo-200">
                      {topic.title}
                    </h4>
                    <p className="mt-1 text-[12px] leading-relaxed text-slate-400">{topic.blurb}</p>
                  </div>
                  <span className="text-[11.5px] font-semibold text-indigo-300 group-hover:text-indigo-200">
                    Generate Structured Guide →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2, Sparkles, X } from 'lucide-react';
import { AiAssistantView } from './components/AiAssistantView';
import { AnalyticsView } from './components/AnalyticsView';
import { AssessmentView } from './components/AssessmentView';
import { DashboardView } from './components/DashboardView';
import { DynamicConceptView } from './components/DynamicConceptView';
import { ExploreHome } from './components/ExploreHome';
import { FormulaLabPanel } from './components/FormulaLabPanel';
import { type UploadedPreview } from './components/InputSection';
import { Navbar, type NavSection } from './components/Navbar';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { SavedConceptsView } from './components/SavedConceptsView';
import { SimulationStage } from './components/SimulationStage';
import { routeConcept } from './router/conceptRouter';
import { ALL_SIMULATIONS_V2, FULL_SIMULATION_CATALOG } from './simulations/registry';
import type {
  AssessmentMode,
  DynamicConcept,
  LearnerPreferences,
  LearningDashboardState,
  QuizDifficulty,
  SimulationId,
} from './types/simulation';
import { ConceptApiError, fetchServerHealth, generateDynamicConcept } from './utils/apiClient';
import {
  createEmptyDashboardState,
  loadDashboardState,
  markPredictionCompared,
  recordPredictionAttempt,
  recordQuizAttempt,
  recordRecentConcept,
  saveDashboardState,
  toggleSavedConcept,
  updatePreferences,
} from './utils/storage';

type ActiveView =
  | { kind: 'explore' }
  | { kind: 'dashboard' }
  | { kind: 'formula-lab' }
  | { kind: 'assistant' }
  | { kind: 'assessments' }
  | { kind: 'analytics' }
  | { kind: 'saved' }
  | { kind: 'profile' }
  | { kind: 'predefined'; simId: SimulationId }
  | { kind: 'dynamic'; concept: DynamicConcept };

interface AiNotice {
  query: string;
  code: string;
  message: string;
}

export default function App() {
  const [view, setView] = useState<ActiveView>({ kind: 'explore' });
  const [query, setQuery] = useState('');
  const [uploadedPreview, setUploadedPreview] = useState<UploadedPreview | null>(null);
  const [aiConfigured, setAiConfigured] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiNotice, setAiNotice] = useState<AiNotice | null>(null);
  const [dashboard, setDashboard] = useState<LearningDashboardState>(() => loadDashboardState());

  useEffect(() => {
    saveDashboardState(dashboard);
  }, [dashboard]);

  useEffect(() => {
    let active = true;
    fetchServerHealth().then((health) => {
      if (active) {
        setAiConfigured(health.aiConfigured);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (uploadedPreview?.url) {
        URL.revokeObjectURL(uploadedPreview.url);
      }
    };
  }, [uploadedPreview]);

  const handleNavigate = useCallback((section: NavSection) => {
    setAiNotice(null);
    setView({ kind: section });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectSimulation = useCallback((id: SimulationId, label: string) => {
    const meta = FULL_SIMULATION_CATALOG[id];
    setQuery(label);
    setAiNotice(null);
    setView({ kind: 'predefined', simId: id });
    setDashboard((prev) =>
      recordRecentConcept(prev, {
        key: `sim:${id}`,
        kind: 'predefined',
        simId: id,
        title: meta.title,
        subject: meta.category,
      }),
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenDynamicConcept = useCallback((concept: DynamicConcept) => {
    setQuery(concept.title);
    setAiNotice(null);
    setView({ kind: 'dynamic', concept });
    setDashboard((prev) =>
      recordRecentConcept(prev, {
        key: `dyn:${concept.slug}`,
        kind: 'dynamic',
        title: concept.title,
        subject: concept.subject,
      }),
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleVisualize = async (overrideText?: string) => {
    const text = (overrideText ?? query).trim();
    if (!text) {
      setAiNotice({
        query: '',
        code: 'EMPTY_INPUT',
        message: 'Enter a Physics, Mathematics, Chemistry, or Computer Science concept to explore.',
      });
      return;
    }

    setQuery(text);
    setAiNotice(null);

    // 1. Instant offline match for all 13 built-in interactive 60fps canvas simulations
    const matchedSim = routeConcept(text);
    if (matchedSim) {
      handleSelectSimulation(matchedSim, text);
      return;
    }

    // 2. Check if this dynamic concept is already saved locally
    const savedLocal = dashboard.saved.find(
      (s) =>
        s.kind === 'dynamic' &&
        s.dynamicConcept &&
        s.title.toLowerCase() === text.toLowerCase(),
    );
    if (savedLocal?.dynamicConcept) {
      handleOpenDynamicConcept(savedLocal.dynamicConcept);
      return;
    }

    // 3. Call server-side Gemini dynamic concept endpoint
    setIsGenerating(true);
    try {
      const generated = await generateDynamicConcept(text);
      setAiConfigured(true);
      handleOpenDynamicConcept(generated);
    } catch (err) {
      if (err instanceof ConceptApiError) {
        if (err.code === 'AI_NOT_CONFIGURED') {
          setAiConfigured(false);
        }
        setAiNotice({
          query: text,
          code: err.code,
          message: err.message,
        });
      } else {
        setAiNotice({
          query: text,
          code: 'NETWORK_ERROR',
          message: 'Could not reach the concept generation service. Try again in a moment.',
        });
      }
      if (view.kind !== 'explore') {
        setView({ kind: 'explore' });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleSavePredefined = (simId: SimulationId) => {
    const meta = FULL_SIMULATION_CATALOG[simId];
    setDashboard((prev) =>
      toggleSavedConcept(prev, {
        key: `sim:${simId}`,
        kind: 'predefined',
        simId,
        title: meta.title,
        subject: meta.category,
      }),
    );
  };

  const handleToggleSaveDynamic = (concept: DynamicConcept) => {
    setDashboard((prev) =>
      toggleSavedConcept(prev, {
        key: `dyn:${concept.slug}`,
        kind: 'dynamic',
        title: concept.title,
        subject: concept.subject,
        dynamicConcept: concept,
      }),
    );
  };

  const handlePredictionSubmitted = useCallback(
    (payload: {
      conceptKey: string;
      conceptTitle: string;
      subject: string;
      question: string;
      selectedOption: string;
      selectedIndex: number;
      correctIndex: number;
      isCorrect: boolean;
      reasoning: string;
    }) => {
      let createdId = '';
      setDashboard((prev) => {
        const next = recordPredictionAttempt(prev, payload);
        createdId = next.predictions[0]?.id ?? '';
        return next;
      });
      return createdId;
    },
    [],
  );

  const handlePredictionCompared = useCallback((predictionId: string) => {
    setDashboard((prev) => markPredictionCompared(prev, predictionId));
  }, []);

  const handleQuizCompleted = useCallback(
    (result: {
      conceptKey: string;
      conceptTitle: string;
      subject: string;
      difficulty: QuizDifficulty;
      mode: AssessmentMode;
      score: number;
      total: number;
    }) => {
      setDashboard((prev) => recordQuizAttempt(prev, result));
    },
    [],
  );

  const handleUpdatePreferences = useCallback((patch: Partial<LearnerPreferences>) => {
    setDashboard((prev) => updatePreferences(prev, patch));
  }, []);

  const handleRemoveSaved = (key: string) => {
    setDashboard((prev) => ({
      ...prev,
      saved: prev.saved.filter((item) => item.key !== key),
    }));
  };

  const handleClearHistory = () => {
    setDashboard(createEmptyDashboardState());
  };

  const handleImageSelected = (file: File) => {
    const objectUrl = URL.createObjectURL(file);
    setUploadedPreview({ url: objectUrl, name: file.name });
  };

  const handleClearPreview = () => {
    setUploadedPreview(null);
  };

  const activeNavSection: NavSection =
    view.kind === 'predefined' || view.kind === 'dynamic' ? 'explore' : view.kind;

  const activeDataAttr =
    view.kind === 'predefined'
      ? view.simId
      : view.kind === 'dynamic'
        ? `dynamic:${view.concept.slug}`
        : view.kind;

  return (
    <div
      data-active-sim={activeDataAttr}
      className="relative min-h-screen w-full overflow-x-hidden bg-[#070B14] text-slate-100"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.09),rgba(129,140,248,0.04)_45%,transparent_75%)]"
      />

      <Navbar
        activeSection={activeNavSection}
        savedCount={dashboard.saved.length}
        onNavigate={handleNavigate}
      />

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 sm:px-6 pt-5 pb-14">
        {isGenerating && (
          <div
            role="status"
            data-testid="ai-generating-banner"
            className="flex items-center gap-3 rounded-2xl border border-sky-400/35 bg-[#0E1525] p-4 shadow-[0_8px_28px_-10px_rgba(56,189,248,0.25)]"
          >
            <Loader2 className="h-5 w-5 shrink-0 animate-spin text-sky-400" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-[13.5px] font-semibold text-slate-100">
                Generating structured STEM concept for &ldquo;{query}&rdquo;...
              </p>
              <p className="text-[12px] text-slate-400">
                Building explanations, key formulas, worked example, smart visual, and practice
                quiz with Gemini.
              </p>
            </div>
          </div>
        )}

        {aiNotice && !isGenerating && (
          <section
            role="alert"
            data-testid="ai-notice-card"
            data-notice-code={aiNotice.code}
            className="rounded-2xl border border-amber-400/35 bg-[#0E1525] p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
                <div>
                  <h2 className="text-[14px] font-bold text-slate-100">
                    {aiNotice.code === 'AI_NOT_CONFIGURED'
                      ? 'Dynamic AI Generation Requires Server Configuration'
                      : aiNotice.code === 'QUOTA_EXHAUSTED'
                        ? 'AI Service Quota Temporarily Reached'
                        : aiNotice.code === 'EMPTY_INPUT'
                          ? 'Enter a STEM Concept'
                          : 'Could Not Generate Concept Right Now'}
                  </h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-slate-300">
                    {aiNotice.message}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAiNotice(null)}
                aria-label="Dismiss notice"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-[#070B14] text-slate-400 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {aiNotice.code !== 'EMPTY_INPUT' && (
              <div className="mt-3.5 border-t border-slate-800 pt-3">
                <p className="text-[11.5px] font-semibold text-slate-400 mb-2">
                  Explore our 13 built-in 60fps interactive simulations right now (100% offline, no
                  API key required):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SIMULATIONS_V2.map((sim) => (
                    <button
                      key={sim.id}
                      type="button"
                      onClick={() => handleSelectSimulation(sim.id, sim.shortTitle)}
                      className="rounded-lg border border-slate-700/85 bg-[#070B14] px-3 py-1.5 text-[12px] font-semibold text-slate-200 transition-colors hover:border-sky-400/60 hover:bg-sky-400/10 hover:text-sky-200"
                    >
                      {sim.shortTitle}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {view.kind === 'explore' && (
          <ExploreHome
            query={query}
            onQueryChange={setQuery}
            onVisualize={handleVisualize}
            onSelectSimulation={handleSelectSimulation}
            onOpenDynamicConcept={handleOpenDynamicConcept}
            onOpenFormulaLab={() => handleNavigate('formula-lab')}
            onOpenDashboard={() => handleNavigate('dashboard')}
            onOpenAssessments={() => handleNavigate('assessments')}
            onOpenAnalytics={() => handleNavigate('analytics')}
            uploadedPreview={uploadedPreview}
            onImageSelected={handleImageSelected}
            onClearPreview={handleClearPreview}
            isGenerating={isGenerating}
            aiConfigured={aiConfigured}
            dashboard={dashboard}
          />
        )}

        {view.kind === 'dashboard' && (
          <DashboardView
            dashboard={dashboard}
            onSelectSimulation={handleSelectSimulation}
            onOpenDynamicConcept={handleOpenDynamicConcept}
            onVisualizeTopic={(topic) => handleVisualize(topic)}
            onRemoveSaved={handleRemoveSaved}
            onOpenAnalytics={() => handleNavigate('analytics')}
            onOpenSaved={() => handleNavigate('saved')}
            onOpenAssessments={() => handleNavigate('assessments')}
            onClearHistory={handleClearHistory}
          />
        )}

        {view.kind === 'formula-lab' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Deterministic Math Engine</span>
              </div>
              <h1 className="mt-1 text-xl sm:text-2xl font-bold text-slate-100">
                Interactive Formula &amp; Graph Lab
              </h1>
              <p className="mt-1 text-[13px] text-slate-400 max-w-2xl">
                Adjust physical, chemical, and mathematical variables across all 13 labs to observe
                exact real-time curve changes and numerical substitution.
              </p>
            </div>
            <FormulaLabPanel showFormulaSelector />
          </div>
        )}

        {view.kind === 'assistant' && (
          <AiAssistantView
            aiConfigured={aiConfigured}
            defaultAiMode={dashboard.preferences.defaultAiMode}
            defaultDepth={dashboard.preferences.defaultDepth}
          />
        )}

        {view.kind === 'assessments' && (
          <AssessmentView
            dashboard={dashboard}
            aiConfigured={aiConfigured}
            onQuizCompleted={handleQuizCompleted}
          />
        )}

        {view.kind === 'analytics' && (
          <AnalyticsView
            dashboard={dashboard}
            onSelectSimulation={handleSelectSimulation}
            onVisualizeTopic={(topic) => handleVisualize(topic)}
            onOpenAssessments={() => handleNavigate('assessments')}
          />
        )}

        {view.kind === 'saved' && (
          <SavedConceptsView
            dashboard={dashboard}
            onSelectSimulation={handleSelectSimulation}
            onOpenDynamicConcept={handleOpenDynamicConcept}
            onVisualizeTopic={(topic) => handleVisualize(topic)}
            onRemoveSaved={handleRemoveSaved}
            onExplore={() => handleNavigate('explore')}
          />
        )}

        {view.kind === 'profile' && (
          <ProfileSettingsView
            dashboard={dashboard}
            aiConfigured={aiConfigured}
            onUpdatePreferences={handleUpdatePreferences}
            onResetAllData={handleClearHistory}
          />
        )}

        {view.kind === 'predefined' && (
          <SimulationStage
            simId={view.simId}
            isSaved={dashboard.saved.some((s) => s.key === `sim:${view.simId}`)}
            aiConfigured={aiConfigured}
            defaultAiMode={dashboard.preferences.defaultAiMode}
            defaultDepth={dashboard.preferences.defaultDepth}
            onToggleSave={() => handleToggleSavePredefined(view.simId)}
            onBack={() => handleNavigate('explore')}
            onPredictionSubmitted={handlePredictionSubmitted}
            onPredictionCompared={handlePredictionCompared}
            onQuizCompleted={handleQuizCompleted}
          />
        )}

        {view.kind === 'dynamic' && (
          <DynamicConceptView
            concept={view.concept}
            isSaved={dashboard.saved.some((s) => s.key === `dyn:${view.concept.slug}`)}
            aiConfigured={aiConfigured}
            defaultAiMode={dashboard.preferences.defaultAiMode}
            defaultDepth={dashboard.preferences.defaultDepth}
            onToggleSave={() => handleToggleSaveDynamic(view.concept)}
            onBack={() => handleNavigate('explore')}
            onSelectSimulation={handleSelectSimulation}
            onQuizCompleted={handleQuizCompleted}
          />
        )}

        <footer className="mt-4 border-t border-slate-800/80 pt-5 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-slate-500">
          <span>ConceptLensAI 2.0 — Learn Beyond the Answer</span>
          <span>13 Offline 60fps Simulations · Predict → Experiment → Test Solo · Gemini AI</span>
        </footer>
      </main>
    </div>
  );
}

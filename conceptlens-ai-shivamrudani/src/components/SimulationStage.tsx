import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Bot,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Gauge,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  computeBinomialStats,
  computeFusionState,
  computeInductionState,
  computeNewtonState,
  computeOhmsLaw,
  computePendulumState,
  computeProjectileMetrics,
  computeReactionRateState,
  computeRiemannSum,
  computeThinLens,
  computeWaveMetrics,
  generateSearchTrace,
  SEARCH_ARRAY,
} from '../simulations/math';
import {
  renderInduction,
  renderNewtonsLaws,
  renderOhmsLaw,
  renderProbability,
  renderReactionRates,
} from '../simulations/newRenderers';
import {
  FULL_ASSISTED_QUIZ_BANK,
  FULL_INDEPENDENT_BANK,
  FULL_SIMULATION_CATALOG,
} from '../simulations/registry';
import {
  DEFAULT_SIM_PARAMS,
  getSortingStats,
  renderNuclearFusion,
  renderPendulumEnergy,
  renderProjectile,
  renderRiemann,
  renderSearchRace,
  renderSortingRace,
  renderThinLens,
  renderWaveInterference,
  type SimParams,
} from '../simulations/renderers';
import type {
  AiLearningMode,
  AssessmentMode,
  ExplanationDepth,
  QuizDifficulty,
  SimulationId,
} from '../types/simulation';
import { AdaptiveQuizPanel } from './AdaptiveQuizPanel';
import { AiTutorPanel } from './AiTutorPanel';
import { FormulaLabPanel } from './FormulaLabPanel';
import { PredictionPanel } from './PredictionPanel';

interface SimulationStageProps {
  simId: SimulationId;
  isSaved: boolean;
  aiConfigured: boolean;
  defaultAiMode?: AiLearningMode;
  defaultDepth?: ExplanationDepth;
  initialTab?: WorkspaceTab;
  onToggleSave: () => void;
  onBack: () => void;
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

interface ReadoutItem {
  label: string;
  value: string;
  accent?: 'cyan' | 'violet' | 'emerald' | 'amber';
}

export type WorkspaceTab = 'predict' | 'lab' | 'formula' | 'quiz' | 'independent' | 'tutor';

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5, 2] as const;

export const SimulationStage: React.FC<SimulationStageProps> = ({
  simId,
  isSaved,
  aiConfigured,
  defaultAiMode = 'guided',
  defaultDepth = 'intermediate',
  initialTab = 'lab',
  onToggleSave,
  onBack,
  onPredictionSubmitted,
  onPredictionCompared,
  onQuizCompleted,
}) => {
  const meta = FULL_SIMULATION_CATALOG[simId];

  const [params, setParams] = useState<SimParams>(DEFAULT_SIM_PARAMS);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [displayElapsed, setDisplayElapsed] = useState(0);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [guidedMode, setGuidedMode] = useState(false);
  const [guidedStepIdx, setGuidedStepIdx] = useState(0);
  const [explanationDepth, setExplanationDepth] = useState<'simple' | 'detailed'>('simple');
  const [examLocked, setExamLocked] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const paramsRef = useRef<SimParams>(params);
  const isPlayingRef = useRef<boolean>(isPlaying);
  const speedRef = useRef<number>(speed);
  const simIdRef = useRef<SimulationId>(simId);
  const activeTabRef = useRef<WorkspaceTab>(activeTab);
  const elapsedRef = useRef<number>(0);

  // Sync refs without restarting the canvas RAF loop
  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  // Reset timeline & guided steps whenever switching simulation
  useEffect(() => {
    simIdRef.current = simId;
    elapsedRef.current = 0;
    setDisplayElapsed(0);
    setIsPlaying(true);
    setSpeed(1);
    setGuidedStepIdx(0);
    setExamLocked(false);
    setActiveTab(initialTab);
  }, [simId, initialTab]);

  // Single 60fps HTML5 Canvas animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTimestamp = performance.now();
    let lastUiSync = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      if (activeTabRef.current === 'lab') {
        if (isPlayingRef.current) {
          elapsedRef.current += dt * speedRef.current;
        }

        const canvas = canvasRef.current;
        if (canvas) {
        const rect = canvas.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const targetW = Math.max(1, Math.round(rect.width * dpr));
          const targetH = Math.max(1, Math.round(rect.height * dpr));

          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.save();
            ctx.scale(dpr, dpr);
            const w = rect.width;
            const h = rect.height;
            const t = elapsedRef.current;
            const p = paramsRef.current;

            switch (simIdRef.current) {
              case 'projectile':
                renderProjectile(ctx, w, h, t, p);
                break;
              case 'riemann':
                renderRiemann(ctx, w, h, t, p);
                break;
              case 'search':
                renderSearchRace(ctx, w, h, t, p);
                break;
              case 'fusion':
                renderNuclearFusion(ctx, w, h, t, p);
                break;
              case 'lens':
                renderThinLens(ctx, w, h, t, p);
                break;
              case 'wave':
                renderWaveInterference(ctx, w, h, t, p);
                break;
              case 'pendulum':
                renderPendulumEnergy(ctx, w, h, t, p);
                break;
              case 'sorting':
                renderSortingRace(ctx, w, h, t, p);
                break;
              case 'newtons_laws':
                renderNewtonsLaws(ctx, w, h, t, p);
                break;
              case 'ohms_law':
                renderOhmsLaw(ctx, w, h, t, p);
                break;
              case 'induction':
                renderInduction(ctx, w, h, t, p);
                break;
              case 'reaction_rates':
                renderReactionRates(ctx, w, h, t, p);
                break;
              case 'probability':
                renderProbability(ctx, w, h, t, p);
                break;
            }
            ctx.restore();
          }
        }
        }
      }

      // Sync time-dependent HUD readouts at ~10Hz (never 60Hz setState)
      if (activeTabRef.current === 'lab' && now - lastUiSync >= 100) {
        lastUiSync = now;
        const activeId = simIdRef.current;
        if (
          activeId === 'pendulum' ||
          activeId === 'search' ||
          activeId === 'sorting' ||
          activeId === 'newtons_laws' ||
          activeId === 'induction' ||
          activeId === 'reaction_rates'
        ) {
          setDisplayElapsed(elapsedRef.current);
        }
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleReset = () => {
    elapsedRef.current = 0;
    setDisplayElapsed(0);
    setParams(DEFAULT_SIM_PARAMS);
    setSpeed(1);
    setIsPlaying(true);
  };

  const updateParam = <K extends keyof SimParams>(key: K, value: SimParams[K]) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  // Compute live readouts per simulation
  const readouts: ReadoutItem[] = useMemo(() => {
    switch (simId) {
      case 'projectile': {
        const m = computeProjectileMetrics(params.angle, params.velocity);
        return [
          { label: 'Max Height', value: `${m.maxHeight.toFixed(1)} m`, accent: 'cyan' },
          { label: 'Range', value: `${m.range.toFixed(1)} m`, accent: 'violet' },
          { label: 'Flight Time', value: `${m.flightTime.toFixed(2)} s`, accent: 'emerald' },
        ];
      }
      case 'riemann': {
        const r = computeRiemannSum(params.rectangles);
        return [
          { label: `Approx (n=${params.rectangles})`, value: r.approxArea.toFixed(3), accent: 'cyan' },
          { label: 'Exact ∫f(x)dx', value: r.exactArea.toFixed(3), accent: 'violet' },
          { label: 'Error', value: `${r.percentError.toFixed(2)}%`, accent: 'emerald' },
        ];
      }
      case 'search': {
        const trace = generateSearchTrace(params.searchTarget);
        const stepInterval = 0.48;
        const maxSteps = Math.max(trace.linearIndices.length, trace.binarySteps.length);
        const totalDur = maxSteps * stepInterval + 1.8;
        const tick = Math.floor((displayElapsed % totalDur) / stepInterval);
        const binSteps = Math.min(tick + 1, trace.binarySteps.length);
        const linSteps = Math.min(tick + 1, trace.linearIndices.length);
        return [
          { label: 'Binary Steps', value: `${binSteps} / ${trace.binarySteps.length}`, accent: 'cyan' },
          { label: 'Linear Steps', value: `${linSteps} / ${trace.linearIndices.length}`, accent: 'violet' },
          { label: 'Target', value: `${params.searchTarget}`, accent: 'amber' },
        ];
      }
      case 'fusion': {
        const f = computeFusionState(params.plasmaTemp, params.plasmaDensity);
        return [
          {
            label: 'Threshold',
            value: f.thresholdReached ? 'IGNITED' : 'BELOW',
            accent: f.thresholdReached ? 'emerald' : 'amber',
          },
          { label: 'Output', value: `${f.energyOutputMW} MW`, accent: 'cyan' },
          { label: 'Lawson Ratio', value: `${(f.ignitionRatio * 100).toFixed(0)}%`, accent: 'violet' },
        ];
      }
      case 'lens': {
        const o = computeThinLens(params.focalLength, params.objectDistance);
        return [
          {
            label: 'Image Dist (v)',
            value: o.v === null ? '∞' : `${o.v > 0 ? '+' : ''}${o.v.toFixed(1)} cm`,
            accent: 'cyan',
          },
          {
            label: 'Magnification',
            value: o.magnification === null ? '∞' : `${o.magnification > 0 ? '+' : ''}${o.magnification.toFixed(2)}×`,
            accent: 'violet',
          },
          {
            label: 'Image Type',
            value: o.v === null ? 'Infinity' : o.v > 0 ? 'Real Inv.' : 'Virtual Up.',
            accent: o.v !== null && o.v > 0 ? 'emerald' : 'amber',
          },
        ];
      }
      case 'wave': {
        const w = computeWaveMetrics(params.phaseDeg, params.frequency);
        return [
          { label: 'Resultant Amp', value: `${w.resultantAmplitude.toFixed(2)} A`, accent: 'cyan' },
          { label: 'Phase Δφ', value: `${params.phaseDeg}°`, accent: 'violet' },
          {
            label: 'Mode',
            value: w.interferenceType,
            accent:
              w.interferenceType === 'Constructive'
                ? 'emerald'
                : w.interferenceType === 'Destructive'
                  ? 'amber'
                  : 'cyan',
          },
        ];
      }
      case 'pendulum': {
        const p = computePendulumState(params.pendulumLength, params.gravity, displayElapsed);
        return [
          { label: 'Kinetic (KE)', value: `${p.kineticEnergy.toFixed(2)} J`, accent: 'cyan' },
          { label: 'Potential (PE)', value: `${p.potentialEnergy.toFixed(2)} J`, accent: 'violet' },
          { label: 'Period (T)', value: `${p.period.toFixed(2)} s`, accent: 'emerald' },
        ];
      }
      case 'sorting': {
        const { bubbleFrame, quickFrame } = getSortingStats(displayElapsed, params.sortSpeed);
        return [
          { label: 'Bubble Cmp', value: `${bubbleFrame.comparisons}`, accent: 'violet' },
          { label: 'Quick Cmp', value: `${quickFrame.comparisons}`, accent: 'cyan' },
          {
            label: 'Status',
            value:
              quickFrame.done && bubbleFrame.done
                ? 'Both Done'
                : quickFrame.done
                  ? 'Quick Wins'
                  : 'Racing...',
            accent: 'emerald',
          },
        ];
      }
      case 'newtons_laws': {
        const ns = computeNewtonState(params.appliedForce, params.mass, params.frictionCoeff, displayElapsed);
        return [
          { label: 'Net Force', value: `${ns.netForce.toFixed(1)} N`, accent: 'cyan' },
          { label: 'Acceleration', value: `${ns.acceleration.toFixed(2)} m/s²`, accent: 'violet' },
          {
            label: 'Friction',
            value: `${ns.frictionForce.toFixed(1)} N`,
            accent: ns.moving ? 'emerald' : 'amber',
          },
        ];
      }
      case 'ohms_law': {
        const oh = computeOhmsLaw(params.voltage, params.resistance);
        return [
          { label: 'Current (I)', value: `${oh.current.toFixed(2)} A`, accent: 'cyan' },
          { label: 'Power (P)', value: `${oh.power.toFixed(1)} W`, accent: 'violet' },
          {
            label: 'Load',
            value: oh.regime,
            accent:
              oh.regime === 'Safe Load'
                ? 'emerald'
                : oh.regime === 'High Current'
                  ? 'amber'
                  : 'amber',
          },
        ];
      }
      case 'induction': {
        const ind = computeInductionState(
          params.fieldStrength,
          params.coilTurns,
          params.magnetSpeed,
          displayElapsed,
        );
        return [
          { label: 'Live EMF (ε)', value: `${ind.emfVolts.toFixed(2)} V`, accent: 'cyan' },
          { label: 'Peak EMF', value: `${ind.peakEmfVolts.toFixed(2)} V`, accent: 'violet' },
          { label: 'Flux (Φ)', value: `${(ind.fluxWb * 1000).toFixed(1)} mWb`, accent: 'emerald' },
        ];
      }
      case 'reaction_rates': {
        const rr = computeReactionRateState(
          params.reactionTemp,
          params.initialConc,
          params.catalystActive,
        );
        return [
          { label: 'Rate Const (k)', value: `${rr.rateConstant.toFixed(3)} s⁻¹`, accent: 'cyan' },
          { label: 'Half-life', value: `${rr.halfLifeSec.toFixed(1)} s`, accent: 'violet' },
          {
            label: 'Activation Eₐ',
            value: `${rr.activationEnergyKJ.toFixed(1)} kJ`,
            accent: params.catalystActive ? 'emerald' : 'amber',
          },
        ];
      }
      case 'probability': {
        const bs = computeBinomialStats(params.probN, params.probP);
        return [
          { label: 'Mean (μ)', value: `${bs.mean.toFixed(2)}`, accent: 'cyan' },
          { label: 'Std Dev (σ)', value: `${bs.stdDev.toFixed(2)}`, accent: 'violet' },
          { label: 'Variance (σ²)', value: `${bs.variance.toFixed(2)}`, accent: 'emerald' },
        ];
      }
    }
  }, [simId, params, displayElapsed]);

  // Live simulation context string passed to the Context-Aware AI Tutor
  const liveSimulationContext = useMemo(() => {
    const readoutSummary = readouts.map((r) => `${r.label}: ${r.value}`).join(', ');
    return `Simulation: ${meta.title} (${meta.category}). Speed: ${speed}x. Live readouts -> ${readoutSummary}.`;
  }, [meta.title, meta.category, speed, readouts]);

  const accentText: Record<NonNullable<ReadoutItem['accent']>, string> = {
    cyan: 'text-sky-300',
    violet: 'text-indigo-300',
    emerald: 'text-emerald-300',
    amber: 'text-amber-300',
  };

  const guidedSteps = meta.guidedSteps;
  const activeGuidedStep = guidedSteps[Math.min(guidedStepIdx, Math.max(0, guidedSteps.length - 1))];

  return (
    <div className="space-y-5">
      {/* Top Concept Banner */}
      <header className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4 sm:p-5 shadow-[0_12px_36px_-14px_rgba(0,0,0,0.75)]">
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3.5 border-b border-slate-800/80">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#070B14] px-3 text-[12px] font-semibold text-slate-300 transition-colors hover:border-sky-400/50 hover:text-sky-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Explore</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-sky-400/25 bg-sky-400/10 px-2.5 py-1 text-[11px] font-semibold text-sky-300">
              {meta.category}
            </span>
            <span className="rounded-md border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-semibold text-indigo-300">
              {meta.difficulty}
            </span>
            <button
              type="button"
              onClick={onToggleSave}
              data-testid="save-concept-btn"
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[12px] font-semibold transition-colors ${
                isSaved
                  ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-700/80 bg-[#070B14] text-slate-300 hover:border-sky-400/50 hover:text-sky-200'
              }`}
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Save</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-3.5">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-400">
            <span className="font-semibold text-sky-300">{meta.category}</span>
            <span aria-hidden="true">·</span>
            <span>{meta.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span>Predict → Simulate → Test</span>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
            {meta.title}
          </h1>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-300 max-w-3xl">
            {meta.shortIntro}
          </p>
        </div>

        {/* 6-Stage Learning Cycle Workspace Tabs */}
        <div
          role="tablist"
          aria-label="Concept learning cycle tabs"
          className="mt-4 flex gap-1 overflow-x-auto no-scrollbar rounded-xl border border-slate-800 bg-[#070B14] p-1"
        >
          {(
            [
              { id: 'predict', label: 'Predict', icon: Lightbulb },
              { id: 'lab', label: 'Simulate', icon: BookOpen },
              { id: 'formula', label: 'Formula Lab', icon: Calculator },
              { id: 'quiz', label: 'Practice', icon: GraduationCap },
              { id: 'independent', label: 'Independent Test', icon: ShieldCheck },
              { id: 'tutor', label: 'AI Modes', icon: Bot },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            const isTutorLocked = tab.id === 'tutor' && examLocked;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                disabled={isTutorLocked}
                aria-selected={active}
                data-testid={`sim-tab-${tab.id}`}
                onClick={() => {
                  if (!isTutorLocked) setActiveTab(tab.id);
                }}
                title={
                  isTutorLocked
                    ? 'AI Tutor is paused while an Independent Assessment is in progress'
                    : undefined
                }
                className={`flex h-9 shrink-0 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 sm:px-3 text-[12px] font-semibold whitespace-nowrap transition-colors disabled:opacity-45 disabled:cursor-not-allowed ${
                  active
                    ? tab.id === 'independent'
                      ? 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/40'
                      : 'bg-sky-400/15 text-sky-200 border border-sky-400/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {isTutorLocked ? (
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* TAB 0: Prediction Before Simulation */}
      {activeTab === 'predict' && meta.prediction && (
        <PredictionPanel
          conceptKey={`sim:${simId}`}
          conceptTitle={meta.title}
          subject={meta.category}
          prediction={meta.prediction}
          onJumpToSimulation={() => setActiveTab('lab')}
          onPredictionSubmitted={onPredictionSubmitted}
          onPredictionCompared={onPredictionCompared}
        />
      )}

      {/* TAB 1: Interactive 60fps Canvas Simulation + Full Study Notes */}
      <div className={activeTab === 'lab' ? 'space-y-5' : 'hidden'}>
        <section
          aria-label={`${meta.title} interactive simulation`}
          className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4 sm:p-5 shadow-[0_12px_36px_-14px_rgba(0,0,0,0.75)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-[14px] font-bold text-slate-100">
                Live 60fps Interactive Simulation
              </h2>
              <p className="text-[11.5px] text-slate-400">{meta.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => setGuidedMode((v) => !v)}
              data-testid="guided-mode-toggle"
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[12px] font-semibold transition-colors ${
                guidedMode
                  ? 'border-indigo-400/50 bg-indigo-500/15 text-indigo-200'
                  : 'border-slate-700/80 bg-[#070B14] text-slate-300 hover:border-indigo-400/45 hover:text-indigo-200'
              }`}
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{guidedMode ? 'Hide Guided Steps' : 'Step-by-Step Guided Mode'}</span>
            </button>
          </div>

          {/* Step-by-Step Guided Learning Mode Panel */}
          {guidedMode && activeGuidedStep && (
            <div
              data-testid="guided-mode-panel"
              className="mb-4 rounded-xl border border-indigo-400/35 bg-indigo-500/10 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                  Guided Step {guidedStepIdx + 1} of {guidedSteps.length} — {activeGuidedStep.title}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={guidedStepIdx === 0}
                    onClick={() => setGuidedStepIdx((i) => Math.max(0, i - 1))}
                    aria-label="Previous guided step"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-indigo-400/30 bg-[#070B14] text-indigo-200 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={guidedStepIdx >= guidedSteps.length - 1}
                    onClick={() => setGuidedStepIdx((i) => Math.min(guidedSteps.length - 1, i + 1))}
                    aria-label="Next guided step"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-indigo-400/30 bg-[#070B14] text-indigo-200 disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-100">
                {activeGuidedStep.instruction}
              </p>
              <p className="mt-1.5 text-[12px] text-indigo-200">
                <span className="font-semibold">What to observe:</span> {activeGuidedStep.highlight}
              </p>
            </div>
          )}

          {/* Responsive 2-column Simulation Stage on Desktop, Stacked on Mobile */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left: 60fps Canvas + Live Readouts */}
            <div className="space-y-3 lg:col-span-7">
              <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#060A13]">
                <canvas
                  ref={canvasRef}
                  data-testid="simulation-canvas"
                  data-simulation={simId}
                  data-playing={String(isPlaying)}
                  data-speed={String(speed)}
                  aria-label={`Interactive ${meta.title} canvas visualization`}
                  className="block h-[240px] sm:h-[280px] lg:h-[310px] w-full"
                />
              </div>

              {/* Live Numeric Readouts */}
              <div data-testid="live-readouts" className="grid grid-cols-3 gap-2">
                {readouts.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-800/90 bg-[#070B14] px-2.5 py-2.5 text-center"
                  >
                    <div className="truncate text-[10.5px] font-medium text-slate-400">
                      {item.label}
                    </div>
                    <div
                      className={`mt-0.5 truncate font-mono text-[13.5px] font-semibold tabular-nums ${
                        item.accent ? accentText[item.accent] : 'text-slate-100'
                      }`}
                    >
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Playback, Speed Control & Interactive Sliders */}
            <div className="flex flex-col justify-between gap-3.5 lg:col-span-5">
              {/* Play / Pause & Reset */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#38BDF8] text-[13px] font-bold text-[#070B14] transition-colors hover:bg-sky-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-4 w-4" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" aria-hidden="true" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#131C31] text-[13px] font-semibold text-slate-200 transition-colors hover:bg-[#19243E] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <RotateCcw className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Playback Speed Selector */}
              <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/80 p-3">
                <div className="flex items-center justify-between text-[11.5px] text-slate-400 mb-2">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
                    <Gauge className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                    Simulation Speed
                  </span>
                  <span className="font-mono text-sky-300 tabular-nums">{speed}×</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {SPEED_OPTIONS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setSpeed(sp)}
                      data-testid={`speed-${sp}`}
                      className={`h-8 rounded-lg font-mono text-[11.5px] font-semibold transition-colors ${
                        speed === sp
                          ? 'bg-sky-400/20 text-sky-200 border border-sky-400/50'
                          : 'bg-[#0E1525] text-slate-400 border border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {sp}×
                    </button>
                  ))}
                </div>
              </div>

              {/* Simulation-Specific Interactive Sliders */}
              <div className="flex-1 space-y-3.5 rounded-xl border border-slate-800/80 bg-[#070B14]/80 p-3.5">
                {simId === 'projectile' && (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-angle" className="font-medium text-slate-300">
                          Launch Angle (θ)
                        </label>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          {params.angle}°
                        </span>
                      </div>
                      <input
                        id="slider-angle"
                        type="range"
                        min={15}
                        max={80}
                        step={1}
                        value={params.angle}
                        onChange={(e) => updateParam('angle', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-velocity" className="font-medium text-slate-300">
                          Initial Velocity (v₀)
                        </label>
                        <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                          {params.velocity} m/s
                        </span>
                      </div>
                      <input
                        id="slider-velocity"
                        type="range"
                        min={12}
                        max={40}
                        step={1}
                        value={params.velocity}
                        onChange={(e) => updateParam('velocity', Number(e.target.value))}
                        className="stem-slider violet-slider"
                      />
                    </div>
                  </>
                )}

                {simId === 'riemann' && (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-[12px]">
                      <label htmlFor="slider-rectangles" className="font-medium text-slate-300">
                        Rectangles (n)
                      </label>
                      <span className="font-mono font-semibold text-sky-300 tabular-nums">
                        n = {params.rectangles}
                      </span>
                    </div>
                    <input
                      id="slider-rectangles"
                      type="range"
                      min={2}
                      max={40}
                      step={1}
                      value={params.rectangles}
                      onChange={(e) => updateParam('rectangles', Number(e.target.value))}
                      className="stem-slider"
                    />
                  </div>
                )}

                {simId === 'search' && (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-[12px]">
                      <label htmlFor="slider-search-target" className="font-medium text-slate-300">
                        Target Block Index
                      </label>
                      <span className="font-mono font-semibold text-sky-300 tabular-nums">
                        Value {params.searchTarget} (idx {SEARCH_ARRAY.indexOf(params.searchTarget)})
                      </span>
                    </div>
                    <input
                      id="slider-search-target"
                      type="range"
                      min={0}
                      max={SEARCH_ARRAY.length - 1}
                      step={1}
                      value={Math.max(0, SEARCH_ARRAY.indexOf(params.searchTarget))}
                      onChange={(e) => {
                        const idx = Number(e.target.value);
                        elapsedRef.current = 0;
                        setDisplayElapsed(0);
                        updateParam('searchTarget', SEARCH_ARRAY[idx]);
                      }}
                      className="stem-slider"
                    />
                  </div>
                )}

                {simId === 'fusion' && (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-plasma-temp" className="font-medium text-slate-300">
                          Plasma Temperature
                        </label>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          {params.plasmaTemp} MK
                        </span>
                      </div>
                      <input
                        id="slider-plasma-temp"
                        type="range"
                        min={30}
                        max={200}
                        step={5}
                        value={params.plasmaTemp}
                        onChange={(e) => updateParam('plasmaTemp', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label
                          htmlFor="slider-plasma-density"
                          className="font-medium text-slate-300"
                        >
                          Plasma Density (n)
                        </label>
                        <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                          {params.plasmaDensity.toFixed(1)} ×10²⁰ m⁻³
                        </span>
                      </div>
                      <input
                        id="slider-plasma-density"
                        type="range"
                        min={0.6}
                        max={3.0}
                        step={0.1}
                        value={params.plasmaDensity}
                        onChange={(e) => updateParam('plasmaDensity', Number(e.target.value))}
                        className="stem-slider violet-slider"
                      />
                    </div>
                  </>
                )}

                {simId === 'lens' && (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-focal" className="font-medium text-slate-300">
                          Focal Length (f)
                        </label>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          +{params.focalLength} cm
                        </span>
                      </div>
                      <input
                        id="slider-focal"
                        type="range"
                        min={6}
                        max={18}
                        step={1}
                        value={params.focalLength}
                        onChange={(e) => updateParam('focalLength', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-object-dist" className="font-medium text-slate-300">
                          Object Distance (u)
                        </label>
                        <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                          −{params.objectDistance} cm
                        </span>
                      </div>
                      <input
                        id="slider-object-dist"
                        type="range"
                        min={4}
                        max={36}
                        step={1}
                        value={params.objectDistance}
                        onChange={(e) => updateParam('objectDistance', Number(e.target.value))}
                        className="stem-slider violet-slider"
                      />
                    </div>
                  </>
                )}

                {simId === 'wave' && (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-phase" className="font-medium text-slate-300">
                          Phase Difference (Δφ)
                        </label>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          {params.phaseDeg}°
                        </span>
                      </div>
                      <input
                        id="slider-phase"
                        type="range"
                        min={0}
                        max={360}
                        step={5}
                        value={params.phaseDeg}
                        onChange={(e) => updateParam('phaseDeg', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-frequency" className="font-medium text-slate-300">
                          Wave Frequency (f)
                        </label>
                        <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                          {params.frequency.toFixed(1)} Hz
                        </span>
                      </div>
                      <input
                        id="slider-frequency"
                        type="range"
                        min={0.6}
                        max={3.4}
                        step={0.1}
                        value={params.frequency}
                        onChange={(e) => updateParam('frequency', Number(e.target.value))}
                        className="stem-slider violet-slider"
                      />
                    </div>
                  </>
                )}

                {simId === 'pendulum' && (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label
                          htmlFor="slider-pendulum-len"
                          className="font-medium text-slate-300"
                        >
                          String Length (L)
                        </label>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          {params.pendulumLength.toFixed(1)} m
                        </span>
                      </div>
                      <input
                        id="slider-pendulum-len"
                        type="range"
                        min={0.5}
                        max={2.5}
                        step={0.1}
                        value={params.pendulumLength}
                        onChange={(e) => updateParam('pendulumLength', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-gravity" className="font-medium text-slate-300">
                          Gravity (g)
                        </label>
                        <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                          {params.gravity.toFixed(2)} m/s²
                        </span>
                      </div>
                      <input
                        id="slider-gravity"
                        type="range"
                        min={1.62}
                        max={24.8}
                        step={0.1}
                        value={params.gravity}
                        onChange={(e) => updateParam('gravity', Number(e.target.value))}
                        className="stem-slider violet-slider"
                      />
                    </div>
                  </>
                )}

                {simId === 'sorting' && (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-[12px]">
                      <label htmlFor="slider-sort-speed" className="font-medium text-slate-300">
                        Race Playback Speed
                      </label>
                      <span className="font-mono font-semibold text-sky-300 tabular-nums">
                        {params.sortSpeed.toFixed(1)}×
                      </span>
                    </div>
                    <input
                      id="slider-sort-speed"
                      type="range"
                      min={0.5}
                      max={4.0}
                      step={0.5}
                      value={params.sortSpeed}
                      onChange={(e) => updateParam('sortSpeed', Number(e.target.value))}
                      className="stem-slider"
                    />
                  </div>
                )}

                {simId === 'newtons_laws' && (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-applied-force" className="font-medium text-slate-300">
                          Applied Force (F)
                        </label>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          {params.appliedForce} N
                        </span>
                      </div>
                      <input
                        id="slider-applied-force"
                        type="range"
                        min={0}
                        max={80}
                        step={1}
                        value={params.appliedForce}
                        onChange={(e) => updateParam('appliedForce', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-mass" className="font-medium text-slate-300">
                          Block Mass (m)
                        </label>
                        <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                          {params.mass} kg
                        </span>
                      </div>
                      <input
                        id="slider-mass"
                        type="range"
                        min={1}
                        max={16}
                        step={0.5}
                        value={params.mass}
                        onChange={(e) => updateParam('mass', Number(e.target.value))}
                        className="stem-slider violet-slider"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-friction" className="font-medium text-slate-300">
                          Friction Coeff. (μ)
                        </label>
                        <span className="font-mono font-semibold text-amber-300 tabular-nums">
                          {params.frictionCoeff.toFixed(2)}
                        </span>
                      </div>
                      <input
                        id="slider-friction"
                        type="range"
                        min={0}
                        max={0.6}
                        step={0.02}
                        value={params.frictionCoeff}
                        onChange={(e) => updateParam('frictionCoeff', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>
                  </>
                )}

                {simId === 'ohms_law' && (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-voltage" className="font-medium text-slate-300">
                          Source Voltage (V)
                        </label>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          {params.voltage} V
                        </span>
                      </div>
                      <input
                        id="slider-voltage"
                        type="range"
                        min={1}
                        max={30}
                        step={1}
                        value={params.voltage}
                        onChange={(e) => updateParam('voltage', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-resistance" className="font-medium text-slate-300">
                          Resistance (R)
                        </label>
                        <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                          {params.resistance} Ω
                        </span>
                      </div>
                      <input
                        id="slider-resistance"
                        type="range"
                        min={2}
                        max={40}
                        step={1}
                        value={params.resistance}
                        onChange={(e) => updateParam('resistance', Number(e.target.value))}
                        className="stem-slider violet-slider"
                      />
                    </div>
                  </>
                )}

                {simId === 'induction' && (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-field-strength" className="font-medium text-slate-300">
                          Magnetic Field (B)
                        </label>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          {params.fieldStrength.toFixed(2)} T
                        </span>
                      </div>
                      <input
                        id="slider-field-strength"
                        type="range"
                        min={0.1}
                        max={2.0}
                        step={0.05}
                        value={params.fieldStrength}
                        onChange={(e) => updateParam('fieldStrength', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-coil-turns" className="font-medium text-slate-300">
                          Coil Turns (N)
                        </label>
                        <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                          {params.coilTurns}
                        </span>
                      </div>
                      <input
                        id="slider-coil-turns"
                        type="range"
                        min={10}
                        max={140}
                        step={5}
                        value={params.coilTurns}
                        onChange={(e) => updateParam('coilTurns', Number(e.target.value))}
                        className="stem-slider violet-slider"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-magnet-speed" className="font-medium text-slate-300">
                          Motion Frequency (f)
                        </label>
                        <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                          {params.magnetSpeed.toFixed(2)} Hz
                        </span>
                      </div>
                      <input
                        id="slider-magnet-speed"
                        type="range"
                        min={0.1}
                        max={2.0}
                        step={0.05}
                        value={params.magnetSpeed}
                        onChange={(e) => updateParam('magnetSpeed', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>
                  </>
                )}

                {simId === 'reaction_rates' && (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-rxn-temp" className="font-medium text-slate-300">
                          Temperature (T)
                        </label>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          {params.reactionTemp} °C
                        </span>
                      </div>
                      <input
                        id="slider-rxn-temp"
                        type="range"
                        min={10}
                        max={90}
                        step={2}
                        value={params.reactionTemp}
                        onChange={(e) => updateParam('reactionTemp', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-conc" className="font-medium text-slate-300">
                          Initial Conc. [A]₀
                        </label>
                        <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                          {params.initialConc.toFixed(2)} M
                        </span>
                      </div>
                      <input
                        id="slider-conc"
                        type="range"
                        min={0.4}
                        max={3.0}
                        step={0.1}
                        value={params.initialConc}
                        onChange={(e) => updateParam('initialConc', Number(e.target.value))}
                        className="stem-slider violet-slider"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => updateParam('catalystActive', !params.catalystActive)}
                      data-testid="toggle-catalyst-btn"
                      className={`h-9 w-full rounded-xl border text-[12px] font-semibold transition-colors ${
                        params.catalystActive
                          ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                          : 'border-slate-700 bg-[#0E1525] text-slate-300 hover:border-sky-400/50'
                      }`}
                    >
                      {params.catalystActive
                        ? 'Catalyst Active (−28% Eₐ)'
                        : 'Activate Catalyst (Lower Eₐ)'}
                    </button>
                  </>
                )}

                {simId === 'probability' && (
                  <>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-prob-n" className="font-medium text-slate-300">
                          Trials (n)
                        </label>
                        <span className="font-mono font-semibold text-sky-300 tabular-nums">
                          n = {params.probN}
                        </span>
                      </div>
                      <input
                        id="slider-prob-n"
                        type="range"
                        min={4}
                        max={20}
                        step={1}
                        value={params.probN}
                        onChange={(e) => updateParam('probN', Number(e.target.value))}
                        className="stem-slider"
                      />
                    </div>
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-[12px]">
                        <label htmlFor="slider-prob-p" className="font-medium text-slate-300">
                          Success Probability (p)
                        </label>
                        <span className="font-mono font-semibold text-indigo-300 tabular-nums">
                          {params.probP.toFixed(2)}
                        </span>
                      </div>
                      <input
                        id="slider-prob-p"
                        type="range"
                        min={0.05}
                        max={0.95}
                        step={0.05}
                        value={params.probP}
                        onChange={(e) => updateParam('probP', Number(e.target.value))}
                        className="stem-slider violet-slider"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 3 Step-by-Step Formula Cards */}
        <section aria-labelledby="formulas-heading" className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3
              id="formulas-heading"
              className="text-[11px] font-semibold tracking-[0.14em] text-slate-400 uppercase"
            >
              STEP-BY-STEP FORMULA BREAKDOWN
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('formula')}
              className="text-[12px] font-semibold text-sky-300 hover:underline"
            >
              Open Formula & Graph Lab →
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {meta.formulas.map((card) => (
              <article
                key={card.step}
                className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-sky-400/15 font-mono text-[11px] font-bold text-sky-300">
                    {card.step}
                  </span>
                  <h4 className="text-[13.5px] font-semibold text-slate-100">{card.title}</h4>
                </div>
                <div className="mt-2.5 rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2 font-mono text-[12px] text-sky-200 overflow-x-auto no-scrollbar">
                  {card.formula}
                </div>
                <p className="mt-2.5 text-[12.5px] leading-relaxed text-slate-400">
                  {card.explanation}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Conceptual Study Guide: Intuition, Detailed Theory, Variables, Worked Example, Applications, Misconceptions */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[14px] font-bold text-slate-100">Concept Study Guide</h3>
              <div className="inline-flex rounded-lg border border-slate-800 bg-[#070B14] p-0.5 text-[11.5px]">
                <button
                  type="button"
                  onClick={() => setExplanationDepth('simple')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    explanationDepth === 'simple'
                      ? 'bg-sky-400/15 text-sky-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Intuitive
                </button>
                <button
                  type="button"
                  onClick={() => setExplanationDepth('detailed')}
                  className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                    explanationDepth === 'detailed'
                      ? 'bg-indigo-500/20 text-indigo-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Academic Depth
                </button>
              </div>
            </div>

            <p className="text-[13.5px] leading-relaxed text-slate-300">
              {explanationDepth === 'simple' ? meta.simpleExplanation : meta.detailedExplanation}
            </p>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Core Principles
              </h4>
              <ul className="space-y-1.5">
                {meta.principles.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-[13px] text-slate-300">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            {meta.variables.length > 0 && (
              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Variable Definitions
                </h4>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {meta.variables.map((v) => (
                    <div
                      key={`${v.symbol}-${v.name}`}
                      className="rounded-xl border border-slate-800 bg-[#070B14] px-3 py-2 text-[12px]"
                    >
                      <span className="font-mono font-bold text-sky-300">{v.symbol}</span>
                      <span className="mx-1.5 text-slate-500">·</span>
                      <span className="font-semibold text-slate-200">{v.name}</span>
                      <span className="ml-1.5 font-mono text-[11px] text-slate-400">({v.unit})</span>
                      <p className="mt-0.5 text-slate-400">{v.meaning}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {meta.assumptions && meta.assumptions.length > 0 && (
              <div className="border-t border-slate-800/80 pt-3.5">
                <h4 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Model Assumptions &amp; Limitations
                </h4>
                <ul className="space-y-1 text-[12.5px] text-slate-400">
                  {meta.assumptions.map((a) => (
                    <li key={a} className="flex items-start gap-2">
                      <span className="text-sky-400">·</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <div className="space-y-4 lg:col-span-5">
            {/* Worked Exam Example */}
            <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
              <div className="flex items-center gap-2 text-sky-300">
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <h3 className="text-[13.5px] font-bold text-slate-100">Worked Exam Example</h3>
              </div>
              <p className="mt-2 rounded-xl border border-slate-800 bg-[#070B14] p-3 text-[12.5px] font-medium text-slate-200">
                {meta.workedExample.problem}
              </p>
              <ol className="mt-3 space-y-1.5 text-[12.5px] text-slate-300">
                {meta.workedExample.steps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-[11px] font-bold text-sky-300 mt-0.5">
                      {i + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-3 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-[12.5px] font-semibold text-emerald-200">
                Answer: {meta.workedExample.result}
              </div>
            </section>

            {/* Real-World Applications & Common Misconceptions */}
            <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 space-y-4">
              <div>
                <div className="flex items-center gap-2 text-amber-300 mb-2">
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  <h3 className="text-[13px] font-bold text-slate-100">Real-World Applications</h3>
                </div>
                <ul className="space-y-1.5 text-[12.5px] text-slate-300">
                  {meta.applications.map((app) => (
                    <li key={app} className="flex items-start gap-2">
                      <span className="text-sky-400">•</span>
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-slate-800 pt-3.5">
                <div className="flex items-center gap-2 text-rose-300 mb-2">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  <h3 className="text-[13px] font-bold text-slate-100">Common Exam Misconceptions</h3>
                </div>
                <div className="space-y-2">
                  {meta.misconceptions.map((m) => (
                    <div
                      key={m.myth}
                      className="rounded-xl border border-slate-800 bg-[#070B14] p-2.5 text-[12px]"
                    >
                      <p className="text-rose-200 font-medium">Myth: {m.myth}</p>
                      <p className="mt-1 text-emerald-200">Reality: {m.reality}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* TAB 2: Interactive Formula & Graph Lab */}
      {activeTab === 'formula' && <FormulaLabPanel initialSimId={simId} />}

      {/* TAB 3: Assisted Practice Quiz */}
      {activeTab === 'quiz' && (
        <AdaptiveQuizPanel
          conceptKey={`sim:${simId}`}
          conceptTitle={meta.title}
          subject={meta.category}
          baseQuestions={FULL_ASSISTED_QUIZ_BANK[simId]}
          aiConfigured={aiConfigured}
          mode="assisted"
          onQuizCompleted={onQuizCompleted}
        />
      )}

      {/* TAB 4: Locked Independent Assessment */}
      {activeTab === 'independent' && (
        <AdaptiveQuizPanel
          conceptKey={`sim:${simId}`}
          conceptTitle={meta.title}
          subject={meta.category}
          baseQuestions={FULL_INDEPENDENT_BANK[simId]}
          aiConfigured={aiConfigured}
          mode="independent"
          onAttemptLockChange={setExamLocked}
          onQuizCompleted={onQuizCompleted}
        />
      )}

      {/* TAB 5: Context-Aware 3-Mode AI Tutor */}
      {activeTab === 'tutor' && !examLocked && (
        <AiTutorPanel
          conceptTitle={meta.title}
          conceptSummary={`${meta.shortIntro} ${meta.simpleExplanation}`}
          simulationContext={liveSimulationContext}
          aiConfigured={aiConfigured}
          initialMode={defaultAiMode}
          initialDepth={defaultDepth}
        />
      )}
    </div>
  );
};

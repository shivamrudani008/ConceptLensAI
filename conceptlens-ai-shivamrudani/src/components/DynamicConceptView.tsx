import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  Info,
  Layers,
  Lightbulb,
} from 'lucide-react';
import { ALL_SIMULATIONS_V2 } from '../simulations/registry';
import { AdaptiveQuizPanel } from './AdaptiveQuizPanel';
import { AiTutorPanel } from './AiTutorPanel';
import type {
  AiLearningMode,
  AssessmentMode,
  ConceptVisualization,
  DynamicConcept,
  ExplanationDepth,
  QuizDifficulty,
  SimulationId,
} from '../types/simulation';

interface DynamicConceptViewProps {
  concept: DynamicConcept;
  isSaved: boolean;
  aiConfigured: boolean;
  defaultAiMode?: AiLearningMode;
  defaultDepth?: ExplanationDepth;
  onToggleSave: () => void;
  onBack: () => void;
  onSelectSimulation: (id: SimulationId, label: string) => void;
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

const SmartVisualizer: React.FC<{ vis: ConceptVisualization }> = ({ vis }) => {
  const [activeFrame, setActiveFrame] = useState(0);

  const graphMeta = useMemo(() => {
    if (vis.kind !== 'graph' || !vis.graph || vis.graph.points.length < 2) return null;
    const pts = vis.graph.points;
    const svgW = 520;
    const svgH = 230;
    const padL = 48;
    const padR = 20;
    const padT = 22;
    const padB = 36;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const spanX = Math.max(1e-6, maxX - minX);
    const spanY = Math.max(1e-6, maxY - minY);

    const mx = (x: number) => padL + ((x - minX) / spanX) * plotW;
    const my = (y: number) => padT + plotH - ((y - minY) / spanY) * plotH;
    const path = pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${mx(p.x).toFixed(1)} ${my(p.y).toFixed(1)}`)
      .join(' ');
    return { svgW, svgH, padL, padR, padT, padB, plotW, plotH, minY, maxY, path, pts, mx, my };
  }, [vis]);

  return (
    <section className="rounded-2xl border border-sky-400/25 bg-[#0E1525] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
            Adaptive Visualisation · {vis.kind.replace('-', ' ')}
          </p>
          <h3 className="mt-0.5 text-[16px] font-bold text-slate-100">{vis.title}</h3>
        </div>
      </div>

      <p className="text-[12.5px] text-slate-400">{vis.rationale}</p>

      {vis.honestLimitationNote && (
        <div className="flex items-start gap-2 rounded-xl border border-indigo-400/25 bg-indigo-500/10 p-3 text-[12px] leading-relaxed text-indigo-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" />
          <span>{vis.honestLimitationNote}</span>
        </div>
      )}

      {/* 1. Mathematical Graph */}
      {vis.kind === 'graph' && vis.graph && graphMeta && (
        <div className="rounded-xl border border-slate-800 bg-[#060A13] p-3.5">
          <div className="mb-2 font-mono text-[12px] text-sky-300">{vis.graph.equationLabel}</div>
          <svg
            viewBox={`0 0 ${graphMeta.svgW} ${graphMeta.svgH}`}
            role="img"
            aria-label={`${vis.title} graph`}
            className="h-auto w-full"
          >
            {[0, 0.25, 0.5, 0.75, 1].map((f) => {
              const gy = graphMeta.padT + f * graphMeta.plotH;
              const val = graphMeta.maxY - f * (graphMeta.maxY - graphMeta.minY);
              return (
                <g key={f}>
                  <line
                    x1={graphMeta.padL}
                    y1={gy}
                    x2={graphMeta.svgW - graphMeta.padR}
                    y2={gy}
                    stroke="rgba(148,163,184,0.12)"
                  />
                  <text
                    x={graphMeta.padL - 8}
                    y={gy + 3}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {val.toFixed(1)}
                  </text>
                </g>
              );
            })}
            <path d={graphMeta.path} fill="none" stroke="#38BDF8" strokeWidth="2.6" />
            {graphMeta.pts.map((p, idx) => (
              <circle
                key={idx}
                cx={graphMeta.mx(p.x)}
                cy={graphMeta.my(p.y)}
                r="3.2"
                fill="#818CF8"
              />
            ))}
            <text
              x={graphMeta.padL + graphMeta.plotW / 2}
              y={graphMeta.svgH - 8}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize="10.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {vis.graph.xLabel}
            </text>
            <text
              x={graphMeta.padL + 4}
              y={13}
              textAnchor="start"
              fill="#38BDF8"
              fontSize="10.5"
              fontFamily="JetBrains Mono, monospace"
            >
              {vis.graph.yLabel}
            </text>
          </svg>
        </div>
      )}

      {/* 2. Conceptual System Diagram */}
      {vis.kind === 'diagram' && vis.diagram && (
        <div className="rounded-xl border border-slate-800 bg-[#060A13] p-4 space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {vis.diagram.nodes.map((node) => {
              const roleAccent =
                node.role === 'input'
                  ? 'border-sky-400/45 bg-sky-400/10'
                  : node.role === 'output'
                    ? 'border-emerald-400/45 bg-emerald-500/10'
                    : node.role === 'process'
                      ? 'border-indigo-400/45 bg-indigo-500/10'
                      : 'border-slate-700 bg-[#0E1525]';
              return (
                <div key={node.id} className={`rounded-xl border p-3 ${roleAccent}`}>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    {node.role}
                  </div>
                  <div className="mt-1 text-[13.5px] font-bold text-slate-100">{node.label}</div>
                  {node.sublabel && (
                    <div className="mt-1 text-[12px] text-slate-300">{node.sublabel}</div>
                  )}
                </div>
              );
            })}
          </div>
          {vis.diagram.edges.length > 0 && (
            <div className="border-t border-slate-800/80 pt-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Interactions &amp; Signal Paths
              </p>
              <ul className="space-y-1.5 text-[12.5px] text-slate-300">
                {vis.diagram.edges.map((edge, idx) => {
                  const fromNode = vis.diagram?.nodes.find((n) => n.id === edge.from);
                  const toNode = vis.diagram?.nodes.find((n) => n.id === edge.to);
                  return (
                    <li key={idx} className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-sky-300">{fromNode?.label ?? edge.from}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                      <span className="font-semibold text-indigo-300">{toNode?.label ?? edge.to}</span>
                      {edge.label && <span className="text-slate-400">({edge.label})</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* 3. Process / Algorithm Flowchart */}
      {vis.kind === 'flowchart' && vis.flowchart && (
        <div className="rounded-xl border border-slate-800 bg-[#060A13] p-4 space-y-2.5">
          {vis.flowchart.steps.map((step, idx) => (
            <div key={step.id} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/15 font-mono text-[12px] font-bold text-sky-300">
                  {idx + 1}
                </span>
                {idx < (vis.flowchart?.steps.length ?? 0) - 1 && (
                  <div className="my-1 h-6 w-px bg-slate-700" aria-hidden="true" />
                )}
              </div>
              <div className="flex-1 rounded-xl border border-slate-800 bg-[#0E1525] p-3">
                <div className="text-[13.5px] font-semibold text-slate-100">{step.title}</div>
                <p className="mt-1 text-[12.5px] leading-relaxed text-slate-300">{step.detail}</p>
                {step.branchNote && (
                  <p className="mt-1.5 font-mono text-[11px] text-indigo-300">
                    Branch: {step.branchNote}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Interactive Step-by-Step Visual Frame Stepper */}
      {vis.kind === 'step-visual' && vis.stepVisual && (
        <div className="rounded-xl border border-slate-800 bg-[#060A13] p-4 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {vis.stepVisual.frames.map((frame, idx) => (
              <button
                key={frame.step}
                type="button"
                onClick={() => setActiveFrame(idx)}
                className={`rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                  activeFrame === idx
                    ? 'border-sky-400 bg-sky-400/15 text-sky-200'
                    : 'border-slate-800 bg-[#0E1525] text-slate-400 hover:text-slate-200'
                }`}
              >
                Stage {idx + 1}
              </button>
            ))}
          </div>

          {vis.stepVisual.frames[activeFrame] && (
            <div className="rounded-xl border border-sky-400/25 bg-[#0E1525] p-4">
              <div className="font-mono text-[11px] uppercase tracking-wider text-sky-300">
                {vis.stepVisual.frames[activeFrame].stateLabel}
              </div>
              <h4 className="mt-1 text-[15px] font-bold text-slate-100">
                {vis.stepVisual.frames[activeFrame].title}
              </h4>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                {vis.stepVisual.frames[activeFrame].caption}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 5. Honest Structured Summary */}
      {vis.kind === 'structured-summary' && vis.summaryCards && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {vis.summaryCards.map((card, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-800 bg-[#070B14] p-3.5"
            >
              <h4 className="text-[13.5px] font-bold text-sky-200">{card.heading}</h4>
              <p className="mt-1 text-[12.5px] leading-relaxed text-slate-300">{card.detail}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export const DynamicConceptView: React.FC<DynamicConceptViewProps> = ({
  concept,
  isSaved,
  aiConfigured,
  defaultAiMode = 'guided',
  defaultDepth = 'intermediate',
  onToggleSave,
  onBack,
  onSelectSimulation,
  onQuizCompleted,
}) => {
  const [activeTab, setActiveTab] = useState<'learn' | 'quiz' | 'independent' | 'tutor'>('learn');
  const [examLocked, setExamLocked] = useState(false);

  // Honest fallback if Gemini determined this is outside STEM scope
  if (!concept.isSupportedStem) {
    return (
      <section
        data-testid="unsupported-stem-card"
        className="rounded-2xl border border-amber-400/30 bg-[#0E1525] p-6 space-y-4"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/10 text-amber-300">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-[17px] font-bold text-slate-100">
              Outside Supported STEM Scope
            </h2>
            <p className="mt-1 text-[13.5px] leading-relaxed text-slate-300">
              {concept.unsupportedReason}
            </p>
          </div>
        </div>

        <div className="pt-2">
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Jump into an interactive STEM lab instead
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_SIMULATIONS_V2.map((sim) => (
              <button
                key={sim.id}
                type="button"
                onClick={() => onSelectSimulation(sim.id, sim.shortTitle)}
                className="rounded-lg border border-slate-700 bg-[#070B14] px-3 py-2 text-[12.5px] font-semibold text-slate-200 hover:border-sky-400/60 hover:text-sky-200"
              >
                {sim.shortTitle}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-slate-700 bg-[#131C31] px-4 text-[13px] font-semibold text-slate-200 hover:bg-[#19243E]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Explore</span>
        </button>
      </section>
    );
  }

  const conceptKey = `ai:${concept.slug}`;

  return (
    <div data-testid="dynamic-concept-view" className="space-y-5">
      {/* Top Concept Hero Card */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#070B14] px-3 text-[12.5px] font-semibold text-slate-300 hover:border-sky-400/50 hover:text-sky-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>

          <button
            type="button"
            onClick={onToggleSave}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-semibold transition-colors ${
              isSaved
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-slate-700 bg-[#070B14] text-slate-200 hover:border-sky-400/50 hover:text-sky-200'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                <span>Save Concept</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-400">
            <span className="font-semibold text-sky-300">{concept.subject}</span>
            <span aria-hidden="true">·</span>
            <span>{concept.topicCategory}</span>
            <span aria-hidden="true">·</span>
            <span>{concept.difficulty}</span>
            {concept.cached && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300">Cached</span>
              </>
            )}
          </div>

          <h2 className="mt-1.5 text-[22px] font-bold tracking-tight text-slate-50 sm:text-[26px]">
            {concept.title}
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-slate-300">{concept.shortIntro}</p>
        </div>

        {/* Workspace Section Tabs */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-3.5">
          {(
            [
              { id: 'learn', label: 'Visual & Study Guide' },
              { id: 'quiz', label: `Practice Quiz (${concept.quiz.length})` },
              { id: 'independent', label: 'Independent Test' },
              { id: 'tutor', label: 'AI Modes' },
            ] as const
          ).map((tab) => {
            const locked = tab.id === 'tutor' && examLocked;
            return (
              <button
                key={tab.id}
                type="button"
                disabled={locked}
                onClick={() => {
                  if (!locked) setActiveTab(tab.id);
                }}
                className={`rounded-lg px-3.5 py-2 text-[12.5px] font-semibold transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                  activeTab === tab.id
                    ? tab.id === 'independent'
                      ? 'bg-emerald-400 text-[#070B14]'
                      : 'bg-sky-400 text-[#070B14]'
                    : 'border border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {activeTab === 'learn' && (
        <div className="space-y-5">
          {/* Smart Visualization */}
          <SmartVisualizer vis={concept.visualization} />

          {/* Simple vs Detailed Explanations */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
              <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-sky-300">
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
                <span>In Simple Language</span>
              </div>
              <p className="mt-2.5 text-[14px] leading-relaxed text-slate-200">
                {concept.simpleExplanation}
              </p>
            </section>

            <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
              <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-indigo-300">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Scientific &amp; Technical Depth</span>
              </div>
              <p className="mt-2.5 text-[14px] leading-relaxed text-slate-200">
                {concept.detailedExplanation}
              </p>
            </section>
          </div>

          {/* Important Principles */}
          {concept.importantPrinciples.length > 0 && (
            <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-slate-400">
                Core Principles
              </h3>
              <ul className="mt-3 space-y-2">
                {concept.importantPrinciples.map((p, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[13.5px] text-slate-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Formulas & Variables */}
          {concept.formulas.length > 0 && (
            <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 space-y-4">
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-slate-400">
                Key Equations &amp; Variables
              </h3>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {concept.formulas.map((f, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-800 bg-[#070B14] p-3.5">
                    <div className="text-[13px] font-semibold text-slate-100">{f.name}</div>
                    <div className="mt-2 overflow-x-auto font-mono text-[13px] text-sky-300">
                      {f.equation}
                    </div>
                    {f.context && (
                      <p className="mt-1.5 text-[12px] text-slate-400">{f.context}</p>
                    )}
                  </div>
                ))}
              </div>

              {concept.formulaVariables.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-[12.5px]">
                    <thead className="bg-[#070B14] text-slate-400">
                      <tr>
                        <th className="px-3 py-2 font-mono">Symbol</th>
                        <th className="px-3 py-2">Quantity</th>
                        <th className="px-3 py-2 font-mono">Unit</th>
                        <th className="px-3 py-2">Meaning</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80 text-slate-200">
                      {concept.formulaVariables.map((v, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2 font-mono font-semibold text-sky-300">{v.symbol}</td>
                          <td className="px-3 py-2 font-medium">{v.name}</td>
                          <td className="px-3 py-2 font-mono text-slate-400">{v.unit}</td>
                          <td className="px-3 py-2 text-slate-300">{v.meaning}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* Worked Examples */}
          {concept.examples.length > 0 && (
            <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 space-y-3">
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-slate-400">
                Step-by-Step Worked Examples
              </h3>
              {concept.examples.map((ex, idx) => (
                <div key={idx} className="rounded-xl border border-slate-800 bg-[#070B14] p-4 space-y-2">
                  <h4 className="text-[14px] font-bold text-slate-100">{ex.title}</h4>
                  <ol className="list-decimal space-y-1.5 pl-5 text-[13px] text-slate-300">
                    {ex.steps.map((s, sIdx) => (
                      <li key={sIdx}>{s}</li>
                    ))}
                  </ol>
                  {ex.conclusion && (
                    <p className="pt-1 font-mono text-[12.5px] font-semibold text-emerald-300">
                      Result: {ex.conclusion}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Applications & Misconceptions */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {concept.realWorldApplications.length > 0 && (
              <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
                <h3 className="text-[12px] font-semibold uppercase tracking-wider text-emerald-300">
                  Real-World Applications
                </h3>
                <ul className="mt-3 space-y-2 text-[13.5px] text-slate-300">
                  {concept.realWorldApplications.map((app, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {concept.commonMisconceptions.length > 0 && (
              <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
                <h3 className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Common Misconceptions</span>
                </h3>
                <div className="mt-3 space-y-2.5">
                  {concept.commonMisconceptions.map((m, i) => (
                    <div key={i} className="rounded-xl border border-slate-800 bg-[#070B14] p-3 text-[12.5px]">
                      <p className="font-semibold text-rose-300">Myth: {m.misconception}</p>
                      <p className="mt-1 text-slate-300">Correction: {m.correction}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      )}

      {activeTab === 'quiz' && (
        <AdaptiveQuizPanel
          conceptKey={conceptKey}
          conceptTitle={concept.title}
          subject={concept.subject}
          baseQuestions={concept.quiz}
          aiConfigured={aiConfigured}
          mode="assisted"
          onQuizCompleted={onQuizCompleted}
        />
      )}

      {activeTab === 'independent' && (
        <AdaptiveQuizPanel
          conceptKey={conceptKey}
          conceptTitle={concept.title}
          subject={concept.subject}
          baseQuestions={concept.quiz}
          aiConfigured={aiConfigured}
          mode="independent"
          onAttemptLockChange={setExamLocked}
          onQuizCompleted={onQuizCompleted}
        />
      )}

      {activeTab === 'tutor' && !examLocked && (
        <AiTutorPanel
          conceptTitle={concept.title}
          conceptSummary={concept.shortIntro}
          aiConfigured={aiConfigured}
          initialMode={defaultAiMode}
          initialDepth={defaultDepth}
        />
      )}
    </div>
  );
};

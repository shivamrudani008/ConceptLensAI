import React, { useMemo, useState } from 'react';
import { Activity, Calculator, SlidersHorizontal } from 'lucide-react';
import { FORMULA_LAB_LIST, FORMULA_LAB_SPECS } from '../utils/formulaLab';
import type { SimulationId } from '../types/simulation';

interface FormulaLabPanelProps {
  /** If provided, locks or initializes the lab to a specific simulation formula */
  initialSimId?: SimulationId;
  /** When true, displays a top selector strip to switch across all 8 STEM formulas */
  showFormulaSelector?: boolean;
}

export const FormulaLabPanel: React.FC<FormulaLabPanelProps> = ({
  initialSimId = 'projectile',
  showFormulaSelector = false,
}) => {
  const [selectedId, setSelectedId] = useState<SimulationId>(initialSimId);
  const spec = FORMULA_LAB_SPECS[showFormulaSelector ? selectedId : initialSimId];

  const [valuesBySpec, setValuesBySpec] = useState<Record<string, Record<string, number>>>(() => {
    const init: Record<string, Record<string, number>> = {};
    for (const s of FORMULA_LAB_LIST) {
      init[s.id] = {};
      for (const v of s.variables) {
        init[s.id][v.key] = v.defaultValue;
      }
    }
    return init;
  });

  const currentValues = valuesBySpec[spec.id] ?? {};
  const evaluation = useMemo(() => spec.evaluate(currentValues), [spec, currentValues]);

  const handleSliderChange = (varKey: string, val: number) => {
    setValuesBySpec((prev) => ({
      ...prev,
      [spec.id]: {
        ...(prev[spec.id] ?? {}),
        [varKey]: val,
      },
    }));
  };

  // Compute SVG chart geometry cleanly
  const chart = useMemo(() => {
    const svgW = 480;
    const svgH = 220;
    const padL = 46;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;

    const allPts = [
      ...evaluation.curve,
      evaluation.currentPoint,
      ...(evaluation.secondaryCurve?.points ?? []),
    ];
    const xs = allPts.map((p) => p.x);
    const ys = allPts.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(0, ...ys);
    const maxY = Math.max(...ys, minY + 1);

    const mapX = (x: number) =>
      padL + ((x - minX) / Math.max(1e-6, maxX - minX)) * plotW;
    const mapY = (y: number) =>
      padT + plotH - ((y - minY) / Math.max(1e-6, maxY - minY)) * plotH;

    const toPath = (pts: Array<{ x: number; y: number }>) =>
      pts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.x).toFixed(1)} ${mapY(p.y).toFixed(1)}`)
        .join(' ');

    return {
      svgW,
      svgH,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      minX,
      maxX,
      minY,
      maxY,
      primaryPath: toPath(evaluation.curve),
      secondaryPath: evaluation.secondaryCurve ? toPath(evaluation.secondaryCurve.points) : null,
      dotX: mapX(evaluation.currentPoint.x),
      dotY: mapY(evaluation.currentPoint.y),
      zeroY: mapY(0),
    };
  }, [evaluation]);

  return (
    <div className="space-y-4" data-testid="formula-lab-panel">
      {showFormulaSelector && (
        <div className="flex flex-wrap gap-2">
          {FORMULA_LAB_LIST.map((item) => {
            const active = item.id === spec.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`rounded-lg border px-3 py-1.5 text-[12.5px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? 'border-sky-400/70 bg-sky-400/15 text-sky-200'
                    : 'border-slate-800 bg-[#0E1525] text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                {item.title.split(':')[0]}
              </button>
            );
          })}
        </div>
      )}

      {/* Governing Equation Banner */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
              Deterministic Formula &amp; Graph Lab · {spec.subject}
            </p>
            <h3 className="mt-1 text-[16px] font-bold text-slate-100">{spec.title}</h3>
          </div>
        </div>

        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-[#070B14] px-4 py-3 font-mono text-[13px] font-medium text-sky-200">
          {spec.equation}
        </div>

        {/* Two-column workspace on desktop, stacked on mobile */}
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Left: Interactive Variable Controls & Live Results */}
          <div className="space-y-3.5 lg:col-span-5">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3">
                <div className="text-[11px] text-slate-400">{evaluation.primaryResultLabel}</div>
                <div
                  data-testid="formula-primary-result"
                  className="mt-1 font-mono text-[16px] font-bold text-sky-300 tabular-nums"
                >
                  {evaluation.primaryResultValue}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3">
                <div className="text-[11px] text-slate-400">{evaluation.secondaryResultLabel}</div>
                <div className="mt-1 font-mono text-[16px] font-bold text-indigo-300 tabular-nums">
                  {evaluation.secondaryResultValue}
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-[#070B14]/80 p-3.5 space-y-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                <SlidersHorizontal className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                <span>Adjust Variables</span>
              </div>

              {spec.variables.map((v, idx) => {
                const val = currentValues[v.key] ?? v.defaultValue;
                return (
                  <div key={v.key}>
                    <div className="mb-1 flex items-center justify-between gap-2 text-[12px]">
                      <label htmlFor={`flab-${spec.id}-${v.key}`} className="font-medium text-slate-200">
                        <span className="font-mono text-sky-300">{v.symbol}</span> — {v.name}
                      </label>
                      <span className="font-mono font-semibold text-slate-100 tabular-nums">
                        {Number.isInteger(v.step) ? val : val.toFixed(2)} {v.unit}
                      </span>
                    </div>
                    <input
                      id={`flab-${spec.id}-${v.key}`}
                      type="range"
                      min={v.min}
                      max={v.max}
                      step={v.step}
                      value={val}
                      onChange={(e) => handleSliderChange(v.key, Number(e.target.value))}
                      className={`stem-slider ${idx % 2 === 1 ? 'violet-slider' : ''}`}
                    />
                    <p className="mt-1 text-[11px] text-slate-400">{v.meaning}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Live Plotted Mathematical Graph */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#060A13] p-3.5 lg:col-span-7">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-300">
                <Activity className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                <span>Live Relationship Graph</span>
              </div>
              {evaluation.secondaryCurve && (
                <div className="flex items-center gap-3 text-[11px] font-mono">
                  <span className="text-sky-300">━ Primary</span>
                  <span className="text-indigo-300">┄ {evaluation.secondaryCurve.label}</span>
                </div>
              )}
            </div>

            <svg
              viewBox={`0 0 ${chart.svgW} ${chart.svgH}`}
              role="img"
              aria-label={`Plot of ${evaluation.yLabel} versus ${evaluation.xLabel}`}
              className="h-auto w-full"
            >
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const gy = chart.padT + frac * chart.plotH;
                const val = chart.maxY - frac * (chart.maxY - chart.minY);
                return (
                  <g key={frac}>
                    <line
                      x1={chart.padL}
                      y1={gy}
                      x2={chart.svgW - chart.padR}
                      y2={gy}
                      stroke="rgba(148,163,184,0.12)"
                      strokeWidth="1"
                    />
                    <text
                      x={chart.padL - 7}
                      y={gy + 3}
                      textAnchor="end"
                      fill="#94A3B8"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {val >= 100 ? Math.round(val) : val.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* Axes */}
              <line
                x1={chart.padL}
                y1={chart.padT}
                x2={chart.padL}
                y2={chart.padT + chart.plotH}
                stroke="rgba(148,163,184,0.4)"
                strokeWidth="1.2"
              />
              <line
                x1={chart.padL}
                y1={chart.padT + chart.plotH}
                x2={chart.svgW - chart.padR}
                y2={chart.padT + chart.plotH}
                stroke="rgba(148,163,184,0.4)"
                strokeWidth="1.2"
              />

              {/* Optional secondary curve */}
              {chart.secondaryPath && (
                <path
                  d={chart.secondaryPath}
                  fill="none"
                  stroke="#818CF8"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
              )}

              {/* Primary mathematical curve */}
              <path
                d={chart.primaryPath}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2.6"
                strokeLinecap="round"
              />

              {/* Live operating point guide + marker */}
              <line
                x1={chart.dotX}
                y1={chart.dotY}
                x2={chart.dotX}
                y2={chart.padT + chart.plotH}
                stroke="rgba(56,189,248,0.4)"
                strokeDasharray="3 3"
              />
              <circle
                cx={chart.dotX}
                cy={chart.dotY}
                r="6"
                fill="#070B14"
                stroke="#38BDF8"
                strokeWidth="2.5"
              />
              <circle cx={chart.dotX} cy={chart.dotY} r="2.5" fill="#E0F2FE" />

              {/* Axis labels */}
              <text
                x={chart.padL + chart.plotW / 2}
                y={chart.svgH - 7}
                textAnchor="middle"
                fill="#94A3B8"
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {evaluation.xLabel}
              </text>
              <text
                x={chart.padL + 6}
                y={13}
                textAnchor="start"
                fill="#38BDF8"
                fontSize="10.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {evaluation.yLabel}
              </text>
            </svg>

            <p className="mt-2.5 rounded-lg border border-sky-400/20 bg-sky-400/5 px-3 py-2 text-[12px] leading-relaxed text-slate-300">
              <span className="font-semibold text-sky-300">Variable Sensitivity: </span>
              {evaluation.sensitivityNote}
            </p>
          </div>
        </div>

        {/* Step-by-Step Substitution Trace */}
        <div className="mt-4 rounded-xl border border-slate-800/80 bg-[#070B14] p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-indigo-300 uppercase">
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Step-by-Step Live Calculation</span>
          </div>
          <ol className="space-y-1.5 font-mono text-[12px] text-slate-200">
            {evaluation.steps.map((step, i) => (
              <li key={i} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
};

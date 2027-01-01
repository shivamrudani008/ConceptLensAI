import React, { useMemo, useState } from 'react';
import { Bot } from 'lucide-react';
import { ALL_SIMULATIONS_V2, FULL_SIMULATION_CATALOG } from '../simulations/registry';
import type { AiLearningMode, ExplanationDepth, SimulationId } from '../types/simulation';
import { AiTutorPanel } from './AiTutorPanel';

interface AiAssistantViewProps {
  aiConfigured: boolean;
  defaultAiMode: AiLearningMode;
  defaultDepth: ExplanationDepth;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  aiConfigured,
  defaultAiMode,
  defaultDepth,
}) => {
  const [selectedId, setSelectedId] = useState<SimulationId>('newtons_laws');
  const [customTopic, setCustomTopic] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  const activeMeta = useMemo(() => {
    if (useCustom && customTopic.trim().length >= 2) {
      return {
        title: customTopic.trim(),
        summary: `Custom STEM study topic requested by the learner: ${customTopic.trim()}.`,
      };
    }
    const sim = FULL_SIMULATION_CATALOG[selectedId];
    return {
      title: sim.title,
      summary: `${sim.shortIntro} ${sim.simpleExplanation}`,
    };
  }, [selectedId, customTopic, useCustom]);

  return (
    <div className="space-y-5" data-testid="ai-assistant-view">
      <header className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300">
          <Bot className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Dedicated AI Learning Workspace</span>
        </div>
        <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
          AI Learning Assistant
        </h1>
        <p className="mt-1 text-[13.5px] text-slate-400 max-w-2xl">
          Choose any built-in simulation or enter a custom STEM topic, then switch between Direct
          Explanation, Guided Socratic Learning, and Challenge Mode.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-6 space-y-1.5">
            <label htmlFor="assistant-concept-select" className="block text-[12px] font-medium text-slate-300">
              Select a Built-In Lab Topic
            </label>
            <select
              id="assistant-concept-select"
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value as SimulationId);
                setUseCustom(false);
              }}
              className="h-11 w-full rounded-xl border border-slate-700/80 bg-[#070B14] px-3 text-[13px] text-slate-100 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
            >
              {ALL_SIMULATIONS_V2.map((sim) => (
                <option key={sim.id} value={sim.id}>
                  {sim.title} ({sim.category})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-6 space-y-1.5">
            <label htmlFor="assistant-custom-topic" className="block text-[12px] font-medium text-slate-300">
              Or Type Any Custom STEM Topic
            </label>
            <input
              id="assistant-custom-topic"
              type="text"
              value={customTopic}
              onChange={(e) => {
                setCustomTopic(e.target.value);
                setUseCustom(e.target.value.trim().length >= 2);
              }}
              placeholder="e.g. Bayes Theorem, Thermodynamics, Recursion..."
              className="h-11 w-full rounded-xl border border-slate-700/80 bg-[#070B14] px-3.5 text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
            />
          </div>
        </div>
      </header>

      <AiTutorPanel
        conceptTitle={activeMeta.title}
        conceptSummary={activeMeta.summary}
        aiConfigured={aiConfigured}
        initialMode={defaultAiMode}
        initialDepth={defaultDepth}
      />
    </div>
  );
};

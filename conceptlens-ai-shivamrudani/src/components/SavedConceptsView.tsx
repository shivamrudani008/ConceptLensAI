import React, { useMemo, useState } from 'react';
import { Bookmark, Search, Trash2 } from 'lucide-react';
import type {
  DynamicConcept,
  LearningDashboardState,
  SimulationId,
} from '../types/simulation';

interface SavedConceptsViewProps {
  dashboard: LearningDashboardState;
  onSelectSimulation: (id: SimulationId, label: string) => void;
  onOpenDynamicConcept: (concept: DynamicConcept) => void;
  onVisualizeTopic: (topic: string) => void;
  onRemoveSaved: (key: string) => void;
  onExplore: () => void;
}

export const SavedConceptsView: React.FC<SavedConceptsViewProps> = ({
  dashboard,
  onSelectSimulation,
  onOpenDynamicConcept,
  onVisualizeTopic,
  onRemoveSaved,
  onExplore,
}) => {
  const [filter, setFilter] = useState('');

  const items = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return dashboard.saved;
    return dashboard.saved.filter(
      (s) => s.title.toLowerCase().includes(q) || s.subject.toLowerCase().includes(q),
    );
  }, [dashboard.saved, filter]);

  return (
    <div className="space-y-5" data-testid="saved-concepts-view">
      <header className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Personal Study Library</span>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
            Saved Concepts
          </h1>
          <p className="mt-1 text-[13.5px] text-slate-400">
            Bookmark interactive simulations or generated AI guides to revisit them anytime from
            this browser.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter saved concepts..."
            aria-label="Filter saved concepts"
            className="h-10 w-full rounded-xl border border-slate-700/80 bg-[#070B14] pl-9 pr-3 text-[13px] text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
          />
        </div>
      </header>

      {dashboard.saved.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-800 bg-[#0E1525] p-8 text-center space-y-3">
          <p className="text-[14px] text-slate-300">You have not saved any concepts yet.</p>
          <p className="text-[12.5px] text-slate-500">
            Open any interactive lab or AI guide and click Save to pin it here.
          </p>
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex h-10 items-center rounded-xl bg-sky-400 px-4 text-[13px] font-bold text-[#070B14] hover:bg-sky-300"
          >
            Explore Concepts
          </button>
        </section>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border border-slate-800 bg-[#0E1525] p-5 text-[13px] text-slate-400">
          No saved concepts match &ldquo;{filter}&rdquo;.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.key}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4"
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
                className="text-left group space-y-1.5"
              >
                <div className="text-[11.5px] text-slate-400">
                  <span className="font-semibold text-sky-300">{item.subject}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{item.kind === 'predefined' ? 'Interactive Lab' : 'AI Guide'}</span>
                </div>
                <h2 className="text-[15px] font-bold text-slate-100 group-hover:text-sky-200">
                  {item.title}
                </h2>
                <p className="text-[11.5px] text-slate-500">
                  Saved {new Date(item.savedAt).toLocaleDateString()}
                </p>
              </button>

              <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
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
                  className="text-[12px] font-semibold text-sky-300 hover:underline"
                >
                  Open Concept →
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveSaved(item.key)}
                  aria-label={`Remove ${item.title}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

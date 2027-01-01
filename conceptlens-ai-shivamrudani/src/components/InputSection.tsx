import React, { useRef } from 'react';
import { Camera, Image as ImageIcon, Loader2, Search, Sparkles, X } from 'lucide-react';
import { SUGGESTION_PILLS } from '../simulations/catalog';
import type { SimulationId } from '../types/simulation';

export interface UploadedPreview {
  url: string;
  name: string;
}

interface InputSectionProps {
  query: string;
  onQueryChange: (value: string) => void;
  onVisualize: (overrideText?: string) => void;
  onSelectSimulation: (id: SimulationId, label: string) => void;
  uploadedPreview: UploadedPreview | null;
  onImageSelected: (file: File) => void;
  onClearPreview: () => void;
  isGenerating?: boolean;
}

const PHOTO_TOPIC_MATCHES: Array<{ label: string; id: SimulationId }> = [
  { label: 'Lens Formula', id: 'lens' },
  { label: 'Projectile Motion', id: 'projectile' },
  { label: 'Nuclear Fusion', id: 'fusion' },
  { label: 'Wave Interference', id: 'wave' },
];

export const InputSection: React.FC<InputSectionProps> = ({
  query,
  onQueryChange,
  onVisualize,
  onSelectSimulation,
  uploadedPreview,
  onImageSelected,
  onClearPreview,
  isGenerating = false,
}) => {
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGenerating) {
      onVisualize();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelected(file);
    }
    e.target.value = '';
  };

  return (
    <section
      aria-label="Concept search and camera capture"
      className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4 sm:p-5 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.65)]"
    >
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="concept-query-input" className="sr-only">
          Type any Physics, Calculus, Chemistry, or Computer Science concept
        </label>

        {/* Responsive row on desktop, stacked on mobile */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              id="concept-query-input"
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              disabled={isGenerating}
              placeholder="Type any STEM topic (e.g. Doppler, Fourier, Projectile)..."
              autoComplete="off"
              className={`h-12 w-full rounded-xl border border-slate-700/80 bg-[#070B14] pl-10 text-[13.5px] text-slate-100 placeholder:text-slate-500 transition-colors focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25 disabled:opacity-60 ${
                query.length > 0 ? 'pr-10' : 'pr-3.5'
              }`}
            />
            {query.length > 0 && !isGenerating && (
              <button
                type="button"
                onClick={() => onQueryChange('')}
                aria-label="Clear concept input"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Three action buttons */}
          <div className="grid grid-cols-[1fr_1fr_1.45fr] gap-2 sm:flex sm:shrink-0">
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              disabled={isGenerating}
              className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#131C31] px-3 text-[13px] font-semibold text-slate-200 transition-colors duration-150 hover:border-slate-600 hover:bg-[#19243E] active:scale-[0.98] whitespace-nowrap disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <ImageIcon className="h-4 w-4 text-indigo-300 shrink-0" aria-hidden="true" />
              <span>Gallery</span>
            </button>

            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              disabled={isGenerating}
              className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#131C31] px-3 text-[13px] font-semibold text-slate-200 transition-colors duration-150 hover:border-slate-600 hover:bg-[#19243E] active:scale-[0.98] whitespace-nowrap disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Camera className="h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
              <span>Snap</span>
            </button>

            <button
              type="submit"
              disabled={isGenerating}
              data-testid="visualize-submit-btn"
              className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#38BDF8] px-4 text-[13px] font-bold text-[#070B14] shadow-[0_0_20px_rgba(56,189,248,0.32)] transition-all duration-150 hover:bg-sky-300 active:scale-[0.98] whitespace-nowrap disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Visualize</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Scrollable suggestion pills row (instant offline sims + AI examples) */}
        <div className="relative mt-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-5 pb-0.5">
            <span className="shrink-0 text-[12px] font-medium text-slate-400 pr-0.5">Try:</span>
            {(
              [
                { id: 'newtons_laws', label: "Newton's Laws" },
                { id: 'ohms_law', label: "Ohm's Law" },
                { id: 'induction', label: 'EM Induction' },
                { id: 'reaction_rates', label: 'Reaction Rates' },
                { id: 'probability', label: 'Probability' },
              ] as Array<{ id: SimulationId; label: string }>
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                disabled={isGenerating}
                onClick={() => onSelectSimulation(pill.id, pill.label)}
                className="shrink-0 whitespace-nowrap rounded-lg border border-sky-400/30 bg-[#070B14]/90 px-3 py-1.5 text-[12px] font-medium text-sky-200 transition-all duration-150 hover:border-sky-400/70 hover:bg-sky-400/10 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {pill.label}
              </button>
            ))}
            {SUGGESTION_PILLS.map((pill) => (
              <button
                key={pill.id}
                type="button"
                disabled={isGenerating}
                onClick={() => onSelectSimulation(pill.id, pill.label)}
                className="shrink-0 whitespace-nowrap rounded-lg border border-slate-700/80 bg-[#070B14]/90 px-3 py-1.5 text-[12px] font-medium text-slate-300 transition-all duration-150 hover:border-sky-400/60 hover:bg-sky-400/10 hover:text-sky-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {pill.label}
              </button>
            ))}
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => onVisualize('Fourier Transform')}
              className="shrink-0 whitespace-nowrap rounded-lg border border-indigo-400/35 bg-indigo-500/10 px-3 py-1.5 text-[12px] font-medium text-indigo-200 transition-all duration-150 hover:border-indigo-400/65 hover:bg-indigo-500/20 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              Fourier Transform (AI)
            </button>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#0E1525] to-transparent"
          />
        </div>

        {/* Hidden file inputs for Gallery & Mobile Rear Camera */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          aria-label="Upload diagram from photo gallery"
          data-testid="gallery-file-input"
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          aria-label="Snap photo with rear camera"
          data-testid="snap-file-input"
          className="hidden"
        />
      </form>

      {/* Sleek thumbnail preview card when an image is uploaded or snapped */}
      {uploadedPreview && (
        <div
          data-testid="image-preview-card"
          className="mt-3.5 rounded-xl border border-sky-400/30 bg-[#070B14] p-3"
        >
          <div className="flex items-start gap-3">
            <img
              src={uploadedPreview.url}
              alt={`Uploaded diagram preview: ${uploadedPreview.name}`}
              className="h-16 w-16 shrink-0 rounded-lg border border-slate-700 object-cover bg-slate-900"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[12px] font-semibold text-sky-300">
                    Detecting diagram...
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-400">
                    Confirm topic to launch live simulation:
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClearPreview}
                  aria-label="Remove uploaded image"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {PHOTO_TOPIC_MATCHES.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => {
                  onSelectSimulation(topic.id, topic.label);
                  onClearPreview();
                }}
                className="rounded-lg border border-sky-400/35 bg-sky-400/10 px-2.5 py-1.5 text-[12px] font-medium text-sky-200 transition-colors hover:bg-sky-400/20 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {topic.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

import React, { useState } from 'react';
import { CloudOff, RotateCcw, Save, Settings, Shield, User } from 'lucide-react';
import type {
  AiLearningMode,
  ExplanationDepth,
  LearnerPreferences,
  LearningDashboardState,
} from '../types/simulation';

interface ProfileSettingsViewProps {
  dashboard: LearningDashboardState;
  aiConfigured: boolean;
  onUpdatePreferences: (patch: Partial<LearnerPreferences>) => void;
  onResetAllData: () => void;
}

export const ProfileSettingsView: React.FC<ProfileSettingsViewProps> = ({
  dashboard,
  aiConfigured,
  onUpdatePreferences,
  onResetAllData,
}) => {
  const { preferences } = dashboard;
  const [name, setName] = useState(preferences.displayName);
  const [savedToast, setSavedToast] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const firebaseConfigured = Boolean(import.meta.env.VITE_FIREBASE_API_KEY);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim() || 'Guest Learner';
    onUpdatePreferences({ displayName: trimmed.slice(0, 40) });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-5" data-testid="profile-settings-view">
      <header className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-300">
          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Learner Preferences &amp; Privacy</span>
        </div>
        <h1 className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
          Profile &amp; Settings
        </h1>
        <p className="mt-1 text-[13.5px] text-slate-400">
          Personalize your default AI tutoring mode, explanation depth, and local study data.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Profile & Learning Preferences */}
        <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 lg:col-span-7 space-y-5">
          <form onSubmit={handleSaveName} className="space-y-2.5">
            <label htmlFor="profile-display-name" className="flex items-center gap-2 text-[13px] font-semibold text-slate-100">
              <User className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <span>Display Name (Guest Mode)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="profile-display-name"
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 flex-1 min-w-[200px] rounded-xl border border-slate-700/80 bg-[#070B14] px-3.5 text-[13.5px] text-slate-100 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
              />
              <button
                type="submit"
                className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-sky-400 px-4 text-[13px] font-bold text-[#070B14] hover:bg-sky-300"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{savedToast ? 'Saved' : 'Save Name'}</span>
              </button>
            </div>
          </form>

          <div className="space-y-2 border-t border-slate-800 pt-4">
            <div className="text-[13px] font-semibold text-slate-100">Default AI Learning Mode</div>
            <p className="text-[12px] text-slate-400">
              Controls which mode opens automatically when you launch AI Modes inside a concept.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: 'guided', label: 'Guided Socratic', desc: 'Questions & hints first' },
                  { id: 'direct', label: 'Direct Explanation', desc: 'Structured walkthrough' },
                  { id: 'challenge', label: 'Challenge Mode', desc: 'Problem before answer' },
                ] as Array<{ id: AiLearningMode; label: string; desc: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdatePreferences({ defaultAiMode: opt.id })}
                  className={`rounded-xl border p-3 text-left transition-colors ${
                    preferences.defaultAiMode === opt.id
                      ? 'border-sky-400/60 bg-sky-400/15 text-sky-100'
                      : 'border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="text-[12.5px] font-semibold">{opt.label}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-4">
            <div className="text-[13px] font-semibold text-slate-100">
              Default Explanation Depth
            </div>
            <div className="flex flex-wrap gap-2">
              {(['beginner', 'intermediate', 'advanced'] as ExplanationDepth[]).map((depth) => (
                <button
                  key={depth}
                  type="button"
                  onClick={() => onUpdatePreferences({ defaultDepth: depth })}
                  className={`rounded-lg border px-3.5 py-2 text-[12.5px] font-semibold capitalize transition-colors ${
                    preferences.defaultDepth === depth
                      ? 'border-indigo-400/60 bg-indigo-500/20 text-indigo-200'
                      : 'border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {depth}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-4">
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="weekly-goal-slider" className="font-semibold text-slate-100">
                Weekly Independent Assessment Goal
              </label>
              <span className="font-mono text-sky-300 tabular-nums">
                {preferences.studyGoalPerWeek} / week
              </span>
            </div>
            <input
              id="weekly-goal-slider"
              type="range"
              min={1}
              max={14}
              step={1}
              value={preferences.studyGoalPerWeek}
              onChange={(e) => onUpdatePreferences({ studyGoalPerWeek: Number(e.target.value) })}
              className="stem-slider"
            />
          </div>
        </section>

        {/* Storage, AI & Reset Controls */}
        <div className="space-y-4 lg:col-span-5">
          <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 space-y-3">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-100">
              <CloudOff className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <span>Account &amp; Sync Mode</span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-slate-300">
              {firebaseConfigured
                ? 'Firebase configuration detected. Connect authentication in your deployment settings to enable cloud sync.'
                : 'Currently running in Guest Mode with browser-local storage. No sign-in is faked and your study records stay private on this device.'}
            </p>
            {!firebaseConfigured && (
              <p className="text-[11.5px] leading-relaxed text-slate-500">
                To enable optional cross-device sync later, provide{' '}
                <code>VITE_FIREBASE_API_KEY</code> and project variables listed in{' '}
                <code>.env.example</code>.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-slate-100">
              <Shield className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Server AI Configuration</span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-slate-300">
              {aiConfigured
                ? 'Live AI tutoring and dynamic concept generation are enabled via your server-side Gemini key. Keys are never exposed to the browser.'
                : 'Server-side GEMINI_API_KEY is not currently active. All 13 simulations, predictions, Formula Lab, and independent tests work offline.'}
            </p>
          </section>

          <section className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-5 space-y-3">
            <h2 className="text-[13px] font-semibold text-slate-100">Clear Local Study Data</h2>
            <p className="text-[12px] text-slate-400">
              Removes saved concepts, prediction logs, quiz history, and custom preferences stored
              in this browser.
            </p>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 text-[12.5px] font-semibold text-rose-200 hover:bg-rose-500/20"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset All Local Data</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setName('Guest Learner');
                    setConfirmReset(false);
                  }}
                  className="h-9 rounded-lg bg-rose-500 px-3.5 text-[12px] font-bold text-white hover:bg-rose-400"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="h-9 rounded-lg border border-slate-700 px-3 text-[12px] text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

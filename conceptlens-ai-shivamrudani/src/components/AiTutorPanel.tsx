import React, { useEffect, useState } from 'react';
import { Bot, Loader2, Send, Trash2, User } from 'lucide-react';
import { ConceptApiError, sendTutorMessage } from '../utils/apiClient';
import type { AiLearningMode, ExplanationDepth, TutorMessage } from '../types/simulation';

interface AiTutorPanelProps {
  conceptTitle: string;
  conceptSummary: string;
  simulationContext?: string;
  aiConfigured: boolean;
  initialMode?: AiLearningMode;
  initialDepth?: ExplanationDepth;
}

const MODE_OPTIONS: Array<{
  id: AiLearningMode;
  label: string;
  description: string;
}> = [
  {
    id: 'direct',
    label: 'Direct Explanation',
    description: 'Clear structured explanations matched to your depth level.',
  },
  {
    id: 'guided',
    label: 'Guided Learning',
    description: 'Socratic tutoring: one question and hint at a time without giving away the answer.',
  },
  {
    id: 'challenge',
    label: 'Challenge Mode',
    description: 'Gives you an unseen problem to solve first, then evaluates your reasoning.',
  },
];

const DEPTH_OPTIONS: Array<{ id: ExplanationDepth; label: string }> = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

const STARTERS_BY_MODE: Record<AiLearningMode, string[]> = {
  direct: [
    'Explain this concept clearly from first principles',
    'Walk through the key formula step by step',
    'Give me a real-world engineering example',
    'What happens when I double a key variable?',
  ],
  guided: [
    'Walk me through this with guiding questions',
    'Help me spot the misconception I might have',
    'Quiz my intuition without giving the answer',
    'Guide me through deriving the main equation',
  ],
  challenge: [
    'Give me a real-world challenge problem',
    'Give me an exam-style transfer question',
    'Test me with a tricky edge case',
    'Give me a two-step numerical problem',
  ],
};

export const AiTutorPanel: React.FC<AiTutorPanelProps> = ({
  conceptTitle,
  conceptSummary,
  simulationContext,
  aiConfigured,
  initialMode = 'guided',
  initialDepth = 'intermediate',
}) => {
  const [mode, setMode] = useState<AiLearningMode>(initialMode);
  const [depth, setDepth] = useState<ExplanationDepth>(initialDepth);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setDepth(initialDepth);
  }, [initialDepth]);

  const activeModeMeta = MODE_OPTIONS.find((m) => m.id === mode) ?? MODE_OPTIONS[1];
  const starters = STARTERS_BY_MODE[mode];

  const handleAsk = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      mode,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const conciseHistory = messages
        .filter((m) => !m.isError)
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const reply = await sendTutorMessage({
        conceptTitle,
        conceptSummary,
        simulationContext,
        mode,
        complexity: depth,
        question: trimmed,
        history: conciseHistory,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply,
          mode,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      const errorText =
        err instanceof ConceptApiError
          ? err.message
          : 'Could not reach the AI Tutor right now. Please try again shortly.';

      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: errorText,
          mode,
          timestamp: new Date().toISOString(),
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleAsk(input);
  };

  return (
    <section
      data-testid="ai-tutor-panel"
      aria-label={`AI Learning Assistant for ${conceptTitle}`}
      className="rounded-2xl border border-slate-800/90 bg-[#0E1525] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-400/10 text-sky-300">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-[15px] font-bold text-slate-100">AI Learning Modes</h3>
            <p className="text-[12px] text-slate-400">
              {conceptTitle}
              {simulationContext ? ' · reads live simulation parameters' : ''}
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => setMessages([])}
            aria-label="Clear tutor conversation"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-800 px-2.5 text-[11.5px] font-medium text-slate-400 hover:border-slate-600 hover:text-slate-200"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* 3-Mode Segmented Control */}
      <div className="space-y-2.5">
        <div
          role="tablist"
          aria-label="AI Tutor teaching mode"
          className="grid grid-cols-1 gap-1.5 rounded-xl border border-slate-800 bg-[#070B14] p-1 sm:grid-cols-3"
        >
          {MODE_OPTIONS.map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`tutor-mode-${opt.id}`}
                onClick={() => setMode(opt.id)}
                className={`h-9 rounded-lg px-3 text-[12.5px] font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-sky-400/20 text-sky-200 border border-sky-400/45'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <p className="text-slate-400">{activeModeMeta.description}</p>
          {mode === 'direct' && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#070B14] p-0.5">
              {DEPTH_OPTIONS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  data-testid={`tutor-depth-${d.id}`}
                  onClick={() => setDepth(d.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    depth === d.id
                      ? 'bg-indigo-500/25 text-indigo-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {!aiConfigured && (
        <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-[12.5px] leading-relaxed text-amber-100">
          AI tutoring is currently offline because the server has not configured{' '}
          <code>GEMINI_API_KEY</code>. All 13 interactive simulations, predictions, Formula Lab, and
          independent assessments remain fully functional.
        </div>
      )}

      {/* Starter Prompt Buttons */}
      <div className="flex flex-wrap gap-1.5">
        {starters.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => void handleAsk(prompt)}
            className="rounded-lg border border-slate-700/80 bg-[#070B14] px-2.5 py-1.5 text-[12px] font-medium text-slate-300 transition-colors hover:border-sky-400/55 hover:bg-sky-400/10 hover:text-sky-200 disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <div className="max-h-[360px] space-y-3 overflow-y-auto rounded-xl border border-slate-800/90 bg-[#070B14] p-3.5">
        {messages.length === 0 ? (
          <p className="py-6 text-center text-[13px] text-slate-400">
            {mode === 'guided'
              ? 'Ask a question or pick a prompt to begin a step-by-step Socratic session.'
              : mode === 'challenge'
                ? 'Request a challenge problem to test your reasoning before seeing the solution.'
                : 'Ask for a clear explanation, derivation, or real-world example.'}
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${
                msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
              }`}
            >
              <span
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                  msg.role === 'user'
                    ? 'border-sky-400/30 bg-sky-400/15 text-sky-200'
                    : msg.isError
                      ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                      : 'border-indigo-400/30 bg-indigo-500/15 text-indigo-200'
                }`}
              >
                {msg.role === 'user' ? (
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>

              <div
                className={`max-w-[85%] rounded-xl border px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'border-sky-400/30 bg-sky-400/10 text-slate-100'
                    : msg.isError
                      ? 'border-amber-400/35 bg-amber-500/10 text-amber-100'
                      : 'border-slate-800 bg-[#0E1525] text-slate-200'
                }`}
              >
                {msg.mode && msg.role === 'assistant' && !msg.isError && (
                  <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-wider text-indigo-300">
                    {msg.mode === 'guided'
                      ? 'Guided Socratic'
                      : msg.mode === 'challenge'
                        ? 'Challenge Evaluation'
                        : 'Direct Explanation'}
                  </div>
                )}
                {msg.content}
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-2 text-[12.5px] text-sky-300">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Preparing response for {conceptTitle}...</span>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <label htmlFor="tutor-question-input" className="sr-only">
          Ask the AI Tutor a question
        </label>
        <input
          id="tutor-question-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            mode === 'challenge'
              ? 'Type your solution or request a new challenge...'
              : mode === 'guided'
                ? 'Share your guess or ask for a guiding step...'
                : 'Ask about derivations, variables, or exam problems...'
          }
          maxLength={500}
          className="h-11 flex-1 rounded-xl border border-slate-700/80 bg-[#070B14] px-3.5 text-[13.5px] text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
        />
        <button
          type="submit"
          disabled={loading || input.trim().length < 2}
          aria-label="Send message to AI Tutor"
          className="flex h-11 items-center gap-1.5 rounded-xl bg-sky-400 px-4 text-[13px] font-bold text-[#070B14] transition-colors hover:bg-sky-300 disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>Send</span>
        </button>
      </form>
    </section>
  );
};

# ConceptLensAI 2.0 — Learn Beyond the Answer

> **"Don't just see the answer. Understand why it happens."**

ConceptLensAI 2.0 is an interactive STEM virtual laboratory built to close the **Completion-Learning Gap** — the gap between finishing a problem with hints or AI assistance and truly understanding it well enough to solve a new problem independently.

---

## What It Does

- **13 Built-In 60fps Interactive Canvas Simulations** (100% offline, deterministic physics/math engines):
  1. **Newton's Laws of Motion** (force, mass, static/kinetic friction, acceleration)
  2. **Projectile Motion & Launch Angle**
  3. **Ohm's Law & Electrical Circuits** (`V = IR`, power, animated electron drift)
  4. **Electromagnetic Induction** (Faraday's Law live EMF spikes & flux)
  5. **Pendulum Energy** (SHM kinetic vs potential energy conservation)
  6. **Nuclear Fusion** (Lawson ignition criterion)
  7. **Thin Lens Formula** (ray tracing, real vs virtual images)
  8. **Wave Interference** (phase difference, constructive/destructive superposition)
  9. **Chemical Reaction Rates** (first-order Arrhenius kinetics, temperature & catalyst effects)
  10. **Probability & Statistics** (Binomial distribution, mean, variance, std dev)
  11. **Riemann Sums & Definite Integrals**
  12. **Binary Search vs. Linear Search**
  13. **Sorting Race** (Bubble Sort vs Quick Sort)
- **Dynamic AI Concept Generator**: Type any additional STEM concept to generate a structured study guide, equations, worked example, smart visual, and practice quiz via server-side Gemini.
- **Interactive Formula & Graph Lab**: Real-time deterministic equation plotting and parameter sensitivity across all 13 labs.

## The Completion-Learning Gap

Completing an exercise with hints or an AI tutor can feel like mastery without building independent recall. ConceptLensAI explicitly separates **Assisted Practice** (hints, instant feedback, AI Tutor) from **Independent Assessment** (locked exam environment with zero hints, zero instant answers, and paused AI Tutor until submission) and displays the real percentage-point difference in **Learning Analytics**.

> Note: The Completion-Learning Gap Indicator is a rough numeric difference between two quiz formats stored in this browser. It is not a measure of intelligence, aptitude, or any medical/learning condition.

## 6-Stage Learning Cycle

Every built-in lab follows the complete learning cycle:

`PREDICT → EXPERIMENT → UNDERSTAND → PRACTICE → TEST INDEPENDENTLY → IMPROVE`

1. **Predict**: Lock in a hypothesis and optional short reasoning before opening the controls.
2. **Experiment**: Adjust real-time simulation sliders and playback speed on a 60fps HTML5 Canvas.
3. **Understand**: Compare your prediction against the actual outcome, inspect core principles, worked examples, misconceptions, and model assumptions.
4. **Practice**: Work through Easy / Medium / Hard assisted questions with optional hints and instant feedback.
5. **Test Independently**: Attempt unseen transfer questions with hints and AI Tutor locked until submission.
6. **Improve**: Track real mastery, prediction accuracy, subject performance, and recommended revision topics.

## 3 Distinct AI Learning Modes

Powered strictly server-side through `POST /api/tutor/chat`:

- **Direct Explanation** — Structured walkthrough adapted to Beginner, Intermediate, or Advanced depth.
- **Guided Learning (Socratic)** — Asks one focused question at a time with progressive hints without revealing the final answer.
- **Challenge Mode** — Presents an unseen problem to attempt first, then evaluates your reasoning.

## Analytics Formulas

All analytics are computed purely from recorded browser attempts (`src/utils/storage.ts`):

- **Assisted Average %**: Mean percentage across attempts with `mode === 'assisted'`.
- **Independent Average %**: Mean percentage across attempts with `mode === 'independent'`.
- **Completion-Learning Gap**: `assistedAveragePercent - independentAveragePercent` (positive means assisted > independent).
- **Prediction Accuracy %**: `(correctPredictions / totalPredictions) * 100`.
- **Attempt Improvement**: Average change in score percentage from first to latest attempt across retaken concepts.

No scores, metrics, or streaks are fabricated.

## Local Development Setup

```bash
npm install
cp .env.example .env
# Add your GEMINI_API_KEY in .env (optional; all 13 labs work offline without it)
npm run dev
```

Run tests:

```bash
npx tsx --test src/router/conceptRouter.test.ts src/simulations/math.test.ts src/utils/conceptValidator.test.ts src/utils/formulaLab.test.ts src/utils/storage.test.ts server/aiCore.test.ts
```

## Gemini API Setup

Set `GEMINI_API_KEY` on the server (in `.env` locally or your host's environment variables). Keys are **never** exposed to client bundles and there is no browser API-key input UI. When `GEMINI_API_KEY` is missing or invalid, all 13 simulations, predictions, Formula Lab, independent assessments, and analytics remain fully functional.

## Optional Firebase Setup

By default, ConceptLensAI runs cleanly in **Guest Mode** with browser-local `localStorage` persistence. No fake login is shown. To wire optional Firebase Authentication and Firestore sync later, populate the `VITE_FIREBASE_*` placeholder variables listed in `.env.example` and configure your Firebase project rules.

## Deployment (Embarko / Node.js)

```bash
npm run build
NODE_ENV=production node server.ts
```

The Express server (`server.ts`) serves the built Vite SPA from `dist/`, exposes `/api/health`, and keeps all Gemini API routes strictly server-side.

import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  classifyGeminiError,
  isApiKeyConfigured,
  normalizeCacheKey,
  SlidingWindowLimiter,
  TtlCache,
} from './server/aiCore.ts';
import {
  slugifyTopic,
  validateAdaptiveQuestions,
  validateGeneratedConcept,
} from './src/utils/conceptValidator.ts';
import type {
  AdaptiveQuestion,
  DynamicConcept,
  QuizDifficulty,
} from './src/types/simulation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-4-hydrogen';
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const conceptCache = new TtlCache<DynamicConcept>(120, 1000 * 60 * 60 * 12);
const quizCache = new TtlCache<AdaptiveQuestion[]>(120, 1000 * 60 * 60 * 12);
const inflightConcepts = new Map<string, Promise<DynamicConcept>>();
const rateLimiter = new SlidingWindowLimiter(18, 60_000);

async function withTransientRetry<T>(fn: () => Promise<T>, maxRetries = 1): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      const classified = classifyGeminiError(err);
      const isTransient = classified.status === 502;
      if (!isTransient || attempt >= maxRetries) {
        throw err;
      }
      attempt++;
      await new Promise((r) => setTimeout(r, 450 * attempt));
    }
  }
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!isApiKeyConfigured(apiKey)) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey!.trim(),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

const CONCEPT_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isSupportedStem: {
      type: Type.BOOLEAN,
      description:
        'True if this is a legitimate STEM topic (Physics, Math, Chemistry, CS, Engineering, Biology/Applied Science). False for non-STEM topics, gossip, harmful content, or gibberish.',
    },
    unsupportedReason: {
      type: Type.STRING,
      description: 'If isSupportedStem is false, explain honestly why it is outside STEM scope.',
    },
    title: { type: Type.STRING },
    subject: {
      type: Type.STRING,
      description: 'One of: Physics, Mathematics, Chemistry, Computer Science, Engineering',
    },
    topicCategory: { type: Type.STRING },
    difficulty: {
      type: Type.STRING,
      description: 'One of: Beginner, Intermediate, Advanced',
    },
    shortIntro: { type: Type.STRING },
    simpleExplanation: { type: Type.STRING },
    detailedExplanation: { type: Type.STRING },
    importantPrinciples: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    formulas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          equation: { type: Type.STRING },
          context: { type: Type.STRING },
        },
      },
    },
    formulaVariables: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          symbol: { type: Type.STRING },
          name: { type: Type.STRING },
          unit: { type: Type.STRING },
          meaning: { type: Type.STRING },
        },
      },
    },
    examples: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          steps: { type: Type.ARRAY, items: { type: Type.STRING } },
          conclusion: { type: Type.STRING },
        },
      },
    },
    realWorldApplications: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    commonMisconceptions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          misconception: { type: Type.STRING },
          correction: { type: Type.STRING },
        },
      },
    },
    visualization: {
      type: Type.OBJECT,
      properties: {
        kind: {
          type: Type.STRING,
          description:
            'Choose the most scientifically honest visual: graph (for clear mathematical y(x) curves), diagram (for system components/interactions), flowchart (for algorithms/processes), step-visual (for sequential physical/chemical stages), or structured-summary (if a simulation or plot would be misleading).',
        },
        title: { type: Type.STRING },
        rationale: { type: Type.STRING },
        honestLimitationNote: { type: Type.STRING },
        graph: {
          type: Type.OBJECT,
          properties: {
            xLabel: { type: Type.STRING },
            yLabel: { type: Type.STRING },
            equationLabel: { type: Type.STRING },
            points: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.NUMBER },
                  y: { type: Type.NUMBER },
                },
              },
            },
          },
        },
        diagram: {
          type: Type.OBJECT,
          properties: {
            nodes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  sublabel: { type: Type.STRING },
                  role: { type: Type.STRING },
                },
              },
            },
            edges: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  from: { type: Type.STRING },
                  to: { type: Type.STRING },
                  label: { type: Type.STRING },
                },
              },
            },
          },
        },
        flowchart: {
          type: Type.OBJECT,
          properties: {
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  detail: { type: Type.STRING },
                  branchNote: { type: Type.STRING },
                },
              },
            },
          },
        },
        stepVisual: {
          type: Type.OBJECT,
          properties: {
            frames: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  caption: { type: Type.STRING },
                  stateLabel: { type: Type.STRING },
                },
              },
            },
          },
        },
        summaryCards: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              heading: { type: Type.STRING },
              detail: { type: Type.STRING },
            },
          },
        },
      },
    },
    quiz: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          difficulty: { type: Type.STRING },
          kind: { type: Type.STRING },
          prompt: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.INTEGER },
          expectedValue: { type: Type.NUMBER },
          tolerance: { type: Type.NUMBER },
          unit: { type: Type.STRING },
          hint: { type: Type.STRING },
          explanation: { type: Type.STRING },
        },
      },
    },
  },
  required: [
    'isSupportedStem',
    'title',
    'subject',
    'topicCategory',
    'difficulty',
    'shortIntro',
    'simpleExplanation',
    'detailedExplanation',
    'importantPrinciples',
    'formulas',
    'formulaVariables',
    'examples',
    'realWorldApplications',
    'commonMisconceptions',
    'visualization',
    'quiz',
  ],
};

const QUIZ_RESPONSE_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      difficulty: { type: Type.STRING },
      kind: { type: Type.STRING },
      prompt: { type: Type.STRING },
      options: { type: Type.ARRAY, items: { type: Type.STRING } },
      correctIndex: { type: Type.INTEGER },
      expectedValue: { type: Type.NUMBER },
      tolerance: { type: Type.NUMBER },
      unit: { type: Type.STRING },
      hint: { type: Type.STRING },
      explanation: { type: Type.STRING },
    },
    required: ['difficulty', 'kind', 'prompt', 'hint', 'explanation'],
  },
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // 1. Health & AI availability endpoint (never exposes secrets)
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: isApiKeyConfigured(process.env.GEMINI_API_KEY),
      model: MODEL_NAME,
      cachedConcepts: conceptCache.size(),
    });
  });

  // 2. Dynamic AI Concept Generation (14-section structured STEM engine)
  app.post('/api/concepts/generate', async (req, res) => {
    const rawTopic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
    const subjectHint =
      typeof req.body?.subjectHint === 'string' ? req.body.subjectHint.trim().slice(0, 40) : '';

    if (rawTopic.length < 2 || rawTopic.length > 140) {
      return res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'Please enter a STEM topic between 2 and 140 characters.',
      });
    }

    const cacheKey = normalizeCacheKey('concept', `${rawTopic}|${subjectHint}`);
    const cached = conceptCache.get(cacheKey);
    if (cached) {
      return res.json({ concept: { ...cached, cached: true } });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        code: 'AI_NOT_CONFIGURED',
        error:
          'Dynamic AI concept generation requires a Gemini API key configured on the server (GEMINI_API_KEY). All 8 built-in interactive simulations, Formula Lab, and adaptive quizzes work offline right now.',
      });
    }

    const limit = rateLimiter.check(getClientIp(req));
    if (!limit.allowed) {
      return res.status(429).json({
        code: 'RATE_LIMITED',
        error: `Too many AI requests in a short window. Please retry in ${limit.retryAfterSec}s.`,
        retryAfterSec: limit.retryAfterSec,
      });
    }

    try {
      let pending = inflightConcepts.get(cacheKey);
      if (!pending) {
        pending = (async () => {
          const prompt = [
            `Generate a scientifically rigorous, concise STEM study guide for: "${rawTopic}".`,
            subjectHint ? `Preferred subject context: ${subjectHint}.` : '',
            'Rules:',
            '- Never fabricate numbers or claim an interactive physics simulation exists if it does not.',
            '- Pick the single best visualization.kind: "graph" (with 8-14 mathematically accurate x,y points computed from the real formula), "diagram" (4-5 nodes and directed edges), "flowchart" (4-6 clear steps), "step-visual" (4 sequential frames), or "structured-summary" (with honestLimitationNote).',
            '- Include 3-4 importantPrinciples, 1-3 real formulas with clear Unicode math notation, matching formulaVariables with SI units, 1 worked example with step-by-step calculations, 3 realWorldApplications, and 2 commonMisconceptions.',
            '- Include 3 quiz questions: 1 easy mcq, 1 medium mcq, and 1 hard mcq (or numerical with exact expectedValue and tolerance ONLY if unambiguously calculable). Double-check every correctIndex (0-based) and calculation.',
            '- Keep copy crisp and college-exam ready.',
          ]
            .filter(Boolean)
            .join('\n');

          const response = await withTransientRetry(() =>
            ai.models.generateContent({
              model: MODEL_NAME,
              contents: prompt,
              config: {
                systemInstruction:
                  'You are ConceptLensAI, a rigorous university STEM educator. Output accurate, concise structured JSON matching the provided schema. Never invent fake physics or incorrect quiz keys.',
                responseMimeType: 'application/json',
                responseSchema: CONCEPT_RESPONSE_SCHEMA,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            }),
          );

          const rawText = (response.text ?? '').trim();
          const parsed = JSON.parse(rawText);
          const validated = validateGeneratedConcept(parsed, rawTopic);
          if (!validated) {
            throw new Error('Malformed AI concept payload');
          }
          if (validated.isSupportedStem) {
            conceptCache.set(cacheKey, validated);
          }
          return validated;
        })();
        inflightConcepts.set(cacheKey, pending);
      }

      const concept = await pending;
      return res.json({ concept: { ...concept, cached: false } });
    } catch (err) {
      const classified = classifyGeminiError(err);
      return res.status(classified.status).json(classified.payload);
    } finally {
      inflightConcepts.delete(cacheKey);
    }
  });

  // 3. Context-Aware AI Tutor with 3 Genuinely Distinct Pedagogical Modes
  app.post('/api/tutor/chat', async (req, res) => {
    const conceptTitle =
      typeof req.body?.conceptTitle === 'string' ? req.body.conceptTitle.trim().slice(0, 120) : '';
    const conceptSummary =
      typeof req.body?.conceptSummary === 'string'
        ? req.body.conceptSummary.trim().slice(0, 500)
        : '';
    const simulationContext =
      typeof req.body?.simulationContext === 'string'
        ? req.body.simulationContext.trim().slice(0, 350)
        : '';
    const question =
      typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 600) : '';

    const rawMode = typeof req.body?.mode === 'string' ? req.body.mode : 'guided';
    const mode: 'direct' | 'guided' | 'challenge' =
      rawMode === 'direct' || rawMode === 'guided' || rawMode === 'challenge' ? rawMode : 'guided';

    const rawDepth = typeof req.body?.complexity === 'string' ? req.body.complexity : 'intermediate';
    const complexity: 'beginner' | 'intermediate' | 'advanced' =
      rawDepth === 'beginner' || rawDepth === 'intermediate' || rawDepth === 'advanced'
        ? rawDepth
        : 'intermediate';

    if (!conceptTitle || question.length < 2) {
      return res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'Please enter a message for the AI Learning Assistant.',
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        code: 'AI_NOT_CONFIGURED',
        error:
          'The AI Learning Assistant requires GEMINI_API_KEY configured on the server. Meanwhile, all simulations, Formula Lab, predictions, and offline assessments remain fully functional.',
      });
    }

    const limit = rateLimiter.check(getClientIp(req));
    if (!limit.allowed) {
      return res.status(429).json({
        code: 'RATE_LIMITED',
        error: `Tutor rate limit reached. Please wait ${limit.retryAfterSec}s before sending another message.`,
        retryAfterSec: limit.retryAfterSec,
      });
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
    const formattedHistory = rawHistory
      .filter(
        (m: unknown): m is { role: string; content: string } =>
          Boolean(m && typeof m === 'object' && typeof (m as { content?: unknown }).content === 'string'),
      )
      .map((m: { role: string; content: string }) => {
        const speaker = m.role === 'user' ? 'Student' : 'Tutor';
        return `${speaker}: ${m.content.trim().slice(0, 400)}`;
      })
      .join('\n');

    const modeInstructions: Record<typeof mode, string> = {
      direct: `MODE A — DIRECT EXPLANATION (${complexity} level):
Give a clear, well-structured explanation in plain language calibrated to a ${complexity} student. Show the key equation(s), provide one crisp worked calculation step by step, and connect to one real-world application. Reference live simulation values if provided. Keep under 220 words.`,
      guided: `MODE B — GUIDED LEARNING (STRICT SOCRATIC TUTOR):
NEVER give the full answer or solve the problem immediately. Address the student's reasoning first, detect any subtle misconception, optionally offer ONE tiny progressive hint if they are stuck, and end with EXACTLY ONE focused guiding question that pushes them to discover the next step themselves. Keep under 110 words.`,
      challenge: `MODE C — CHALLENGE MODE (PROBLEM & EVALUATION):
If the student asks for a challenge or starts a topic, pose ONE concrete exam-style problem or scenario WITHOUT revealing the answer, steps, or hint. If the student submits an attempt or explanation, grade their reasoning honestly: state what is right, pinpoint any flaw or misconception, give constructive feedback, and recommend one targeted follow-up practice task. Keep under 170 words.`,
    };

    const promptParts = [
      `Concept: ${conceptTitle}`,
      conceptSummary ? `Overview: ${conceptSummary}` : '',
      simulationContext ? `Current live simulation parameters: ${simulationContext}` : '',
      formattedHistory ? `Recent conversation:\n${formattedHistory}` : '',
      `Student message: ${question}`,
    ].filter(Boolean);

    try {
      const response = await withTransientRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: promptParts.join('\n\n'),
          config: {
            systemInstruction: `You are ConceptLensAI 2.0, an expert STEM educator focused on closing the Completion-Learning Gap.\n${modeInstructions[mode]}`,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
      );

      const reply = (response.text ?? '').trim();
      if (!reply) {
        throw new Error('Empty tutor reply');
      }

      return res.json({ reply, mode });
    } catch (err) {
      const classified = classifyGeminiError(err);
      return res.status(classified.status).json(classified.payload);
    }
  });

  // 3b. Subjective Reasoning Feedback (used strictly AFTER independent assessment submission)
  app.post('/api/assessment/feedback', async (req, res) => {
    const conceptTitle =
      typeof req.body?.conceptTitle === 'string' ? req.body.conceptTitle.trim().slice(0, 120) : '';
    const reasoning =
      typeof req.body?.reasoning === 'string' ? req.body.reasoning.trim().slice(0, 600) : '';
    const scoreText =
      typeof req.body?.scoreSummary === 'string' ? req.body.scoreSummary.trim().slice(0, 80) : '';

    if (!conceptTitle || reasoning.length < 4) {
      return res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'Provide a short reasoning explanation to receive feedback.',
      });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        code: 'AI_NOT_CONFIGURED',
        error: 'AI feedback requires GEMINI_API_KEY configured on the server.',
      });
    }

    const limit = rateLimiter.check(getClientIp(req));
    if (!limit.allowed) {
      return res.status(429).json({
        code: 'RATE_LIMITED',
        error: `Please wait ${limit.retryAfterSec}s before requesting feedback.`,
        retryAfterSec: limit.retryAfterSec,
      });
    }

    try {
      const response = await withTransientRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Concept: ${conceptTitle}\nPost-submission objective result: ${scoreText}\nStudent written reflection/reasoning: "${reasoning}"\n\nEvaluate their conceptual reasoning concisely (max 120 words): highlight what is scientifically sound, flag any misconception, and give one concrete revision recommendation.`,
          config: {
            systemInstruction:
              'You are a university STEM grader giving constructive post-assessment feedback after submission. Be encouraging, rigorous, and concise.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        }),
      );
      return res.json({ feedback: (response.text ?? '').trim() });
    } catch (err) {
      const classified = classifyGeminiError(err);
      return res.status(classified.status).json(classified.payload);
    }
  });

  // 4. Adaptive AI Quiz Generator (cached by topic + difficulty)
  app.post('/api/quiz/generate', async (req, res) => {
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 120) : '';
    const subject =
      typeof req.body?.subject === 'string' ? req.body.subject.trim().slice(0, 40) : 'STEM';
    const rawDiff = typeof req.body?.difficulty === 'string' ? req.body.difficulty.toLowerCase() : 'medium';
    const difficulty: QuizDifficulty =
      rawDiff === 'easy' || rawDiff === 'medium' || rawDiff === 'hard' ? rawDiff : 'medium';

    if (topic.length < 2) {
      return res.status(400).json({
        code: 'INVALID_INPUT',
        error: 'A valid concept topic is required to generate quiz questions.',
      });
    }

    const cacheKey = normalizeCacheKey('quiz', `${topic}|${difficulty}`);
    const cached = quizCache.get(cacheKey);
    if (cached) {
      return res.json({ questions: cached, cached: true });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        code: 'AI_NOT_CONFIGURED',
        error:
          'Generating additional AI quiz questions requires GEMINI_API_KEY on the server. Built-in adaptive questions are available offline.',
      });
    }

    const limit = rateLimiter.check(getClientIp(req));
    if (!limit.allowed) {
      return res.status(429).json({
        code: 'RATE_LIMITED',
        error: `Please wait ${limit.retryAfterSec}s before requesting more AI questions.`,
        retryAfterSec: limit.retryAfterSec,
      });
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate 3 ${difficulty}-level STEM exam questions on "${topic}" (${subject}). Include 2 conceptual MCQs (4 distinct options, 0-based correctIndex) and 1 numerical question (with exact numeric expectedValue, tolerance, and unit) if numerical problems fit the topic, otherwise 3 MCQs. Verify every answer key carefully before outputting.`,
        config: {
          systemInstruction:
            'You are a university STEM exam author. Return strictly valid JSON matching the schema. Double-check every calculation and answer index so zero answer keys are wrong.',
          responseMimeType: 'application/json',
          responseSchema: QUIZ_RESPONSE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const parsed = JSON.parse((response.text ?? '[]').trim());
      const questions = validateAdaptiveQuestions(parsed, `${slugifyTopic(topic)}-${difficulty}`);
      if (questions.length === 0) {
        throw new Error('No valid questions generated');
      }
      quizCache.set(cacheKey, questions);
      return res.json({ questions, cached: false });
    } catch (err) {
      const classified = classifyGeminiError(err);
      return res.status(classified.status).json(classified.payload);
    }
  });

  // 5. Frontend serving: Vite middleware in dev, dist/ static in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        return res.sendFile(indexFile);
      }
      return res.status(404).send('Build output not found. Run npm run build first.');
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ConceptLens AI server listening on http://0.0.0.0:${PORT} (prod=${IS_PROD})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ConceptLens AI server:', err);
  process.exit(1);
});

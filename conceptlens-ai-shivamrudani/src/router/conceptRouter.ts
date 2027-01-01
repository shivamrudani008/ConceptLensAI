import type { SimulationId } from '../types/simulation';

interface RouteRule {
  id: SimulationId;
  exactPhrases: string[];
  keywords: string[];
  /** Keywords that are shared/ambiguous and should weigh less than primary domain keywords */
  secondaryKeywords?: string[];
}

const ROUTE_RULES: RouteRule[] = [
  {
    id: 'projectile',
    exactPhrases: ['projectile motion', 'launch angle', 'parabolic trajectory'],
    keywords: ['projectile', 'trajectory', 'launch', 'parabola', 'kinematics'],
  },
  {
    id: 'riemann',
    exactPhrases: ['riemann sum', 'riemann sums', 'definite integral', 'definite integrals', 'area under curve', 'area under a curve'],
    keywords: ['riemann', 'integral', 'integrals', 'calculus', 'area', 'curve', 'integration'],
  },
  {
    id: 'search',
    exactPhrases: ['binary search', 'linear search', 'binary vs linear', 'search algorithm'],
    keywords: ['binary', 'linear', 'search', 'algorithm', 'array', 'cs'],
  },
  {
    id: 'fusion',
    exactPhrases: ['nuclear fusion', 'deuterium tritium', 'magnetic plasma', 'plasma core'],
    keywords: ['fusion', 'nuclear', 'deuterium', 'tritium', 'plasma', 'atom', 'sun'],
    secondaryKeywords: ['energy'],
  },
  {
    id: 'lens',
    exactPhrases: ['lens formula', 'thin lens', 'thin lens formula', 'ray diagram', 'optical bench', 'focal length'],
    keywords: ['lens', 'optics', 'focal', 'convex', 'refraction', 'ray', 'image', 'mirror'],
  },
  {
    id: 'wave',
    exactPhrases: ['wave interference', 'double slit', 'phase difference', 'constructive interference', 'destructive interference'],
    keywords: ['wave', 'waves', 'interference', 'superposition', 'slit', 'frequency', 'amplitude'],
  },
  {
    id: 'pendulum',
    exactPhrases: ['pendulum energy', 'simple pendulum', 'simple harmonic', 'harmonic motion', 'kinetic potential'],
    keywords: ['pendulum', 'oscillation', 'shm', 'harmonic', 'kinetic', 'potential', 'gravity'],
  },
  {
    id: 'sorting',
    exactPhrases: ['sorting race', 'bubble sort', 'quick sort', 'quicksort', 'merge sort', 'time complexity'],
    keywords: ['sort', 'bubble', 'quick', 'merge', 'sorting', 'complexity'],
  },
  {
    id: 'newtons_laws',
    exactPhrases: ['newton law', 'newtons law', 'newtons laws', 'second law', 'free body diagram', 'force and acceleration'],
    keywords: ['newton', 'force', 'friction', 'acceleration', 'mass', 'inertia', 'fma'],
  },
  {
    id: 'ohms_law',
    exactPhrases: ['ohm law', 'ohms law', 'electrical circuit', 'electric circuit', 'voltage current'],
    keywords: ['ohm', 'voltage', 'resistance', 'current', 'circuit', 'resistor', 'watt'],
  },
  {
    id: 'induction',
    exactPhrases: ['electromagnetic induction', 'faraday law', 'faradays law', 'lenz law', 'magnetic flux'],
    keywords: ['induction', 'faraday', 'lenz', 'flux', 'emf', 'solenoid', 'coil', 'magnet'],
  },
  {
    id: 'reaction_rates',
    exactPhrases: ['reaction rate', 'reaction rates', 'chemical kinetics', 'activation energy', 'collision theory', 'arrhenius'],
    keywords: ['reaction', 'kinetics', 'catalyst', 'activation', 'rate', 'collision', 'arrhenius'],
  },
  {
    id: 'probability',
    exactPhrases: ['probability and statistics', 'binomial distribution', 'normal distribution', 'galton board', 'standard deviation'],
    keywords: ['probability', 'statistics', 'binomial', 'normal', 'histogram', 'variance', 'galton', 'distribution'],
  },
];

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasWordMatch(normalized: string, token: string): boolean {
  const pattern = new RegExp(`\\b${escapeRegExp(token)}\\b`, 'i');
  return pattern.test(normalized);
}

/**
 * Routes a user's concept query to one of the 8 offline simulations,
 * or returns null if the topic does not match any supported simulation.
 */
export function routeConcept(rawInput: string): SimulationId | null {
  const normalized = rawInput
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized) {
    return null;
  }

  let bestId: SimulationId | null = null;
  let bestScore = 0;

  for (const rule of ROUTE_RULES) {
    let score = 0;

    for (const phrase of rule.exactPhrases) {
      if (normalized.includes(phrase)) {
        score += 10;
      }
    }

    for (const kw of rule.keywords) {
      if (hasWordMatch(normalized, kw)) {
        score += 4;
      }
    }

    if (rule.secondaryKeywords) {
      for (const kw of rule.secondaryKeywords) {
        if (hasWordMatch(normalized, kw)) {
          score += 2;
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestId = rule.id;
    }
  }

  return bestScore > 0 ? bestId : null;
}

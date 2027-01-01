import { ADAPTIVE_QUIZ_BANK } from './adaptiveQuizzes';
import { SIMULATION_CATALOG } from './catalog';
import { NEW_SIMULATION_CATALOG } from './newCatalog';
import { INDEPENDENT_ASSESSMENT_BANK, NEW_ADAPTIVE_QUIZ_BANK } from './newQuizzes';
import { SIMULATION_PREDICTIONS } from './predictions';
import type { AdaptiveQuestion, SimulationId, SimulationMeta } from '../types/simulation';

/**
 * Unified ConceptLensAI 2.0 Simulation Registry combining all 8 preserved
 * original simulations with the 5 new physics/chemistry/probability simulations.
 */
export const FULL_SIMULATION_CATALOG: Record<SimulationId, SimulationMeta> = {
  projectile: { ...SIMULATION_CATALOG.projectile, prediction: SIMULATION_PREDICTIONS.projectile },
  riemann: { ...SIMULATION_CATALOG.riemann, prediction: SIMULATION_PREDICTIONS.riemann },
  search: { ...SIMULATION_CATALOG.search, prediction: SIMULATION_PREDICTIONS.search },
  fusion: { ...SIMULATION_CATALOG.fusion, prediction: SIMULATION_PREDICTIONS.fusion },
  lens: { ...SIMULATION_CATALOG.lens, prediction: SIMULATION_PREDICTIONS.lens },
  wave: { ...SIMULATION_CATALOG.wave, prediction: SIMULATION_PREDICTIONS.wave },
  pendulum: { ...SIMULATION_CATALOG.pendulum, prediction: SIMULATION_PREDICTIONS.pendulum },
  sorting: { ...SIMULATION_CATALOG.sorting, prediction: SIMULATION_PREDICTIONS.sorting },
  newtons_laws: NEW_SIMULATION_CATALOG.newtons_laws,
  ohms_law: NEW_SIMULATION_CATALOG.ohms_law,
  induction: NEW_SIMULATION_CATALOG.induction,
  reaction_rates: NEW_SIMULATION_CATALOG.reaction_rates,
  probability: NEW_SIMULATION_CATALOG.probability,
};

export const ALL_SIMULATIONS_V2: SimulationMeta[] = [
  FULL_SIMULATION_CATALOG.newtons_laws,
  FULL_SIMULATION_CATALOG.projectile,
  FULL_SIMULATION_CATALOG.ohms_law,
  FULL_SIMULATION_CATALOG.induction,
  FULL_SIMULATION_CATALOG.pendulum,
  FULL_SIMULATION_CATALOG.reaction_rates,
  FULL_SIMULATION_CATALOG.probability,
  FULL_SIMULATION_CATALOG.search,
  FULL_SIMULATION_CATALOG.riemann,
  FULL_SIMULATION_CATALOG.fusion,
  FULL_SIMULATION_CATALOG.lens,
  FULL_SIMULATION_CATALOG.wave,
  FULL_SIMULATION_CATALOG.sorting,
];

export const FULL_ASSISTED_QUIZ_BANK: Record<SimulationId, AdaptiveQuestion[]> = {
  projectile: ADAPTIVE_QUIZ_BANK.projectile,
  riemann: ADAPTIVE_QUIZ_BANK.riemann,
  search: ADAPTIVE_QUIZ_BANK.search,
  fusion: ADAPTIVE_QUIZ_BANK.fusion,
  lens: ADAPTIVE_QUIZ_BANK.lens,
  wave: ADAPTIVE_QUIZ_BANK.wave,
  pendulum: ADAPTIVE_QUIZ_BANK.pendulum,
  sorting: ADAPTIVE_QUIZ_BANK.sorting,
  newtons_laws: NEW_ADAPTIVE_QUIZ_BANK.newtons_laws,
  ohms_law: NEW_ADAPTIVE_QUIZ_BANK.ohms_law,
  induction: NEW_ADAPTIVE_QUIZ_BANK.induction,
  reaction_rates: NEW_ADAPTIVE_QUIZ_BANK.reaction_rates,
  probability: NEW_ADAPTIVE_QUIZ_BANK.probability,
};

export const FULL_INDEPENDENT_BANK: Record<SimulationId, AdaptiveQuestion[]> =
  INDEPENDENT_ASSESSMENT_BANK;

export const FEATURED_DEMO_IDS_V2: SimulationId[] = ['newtons_laws', 'projectile', 'ohms_law', 'search'];

import type { SimulationMeta } from '../types/simulation';
import { SIMULATION_PREDICTIONS } from './predictions';

export const NEW_SIMULATION_CATALOG: Record<
  'newtons_laws' | 'ohms_law' | 'induction' | 'reaction_rates' | 'probability',
  SimulationMeta
> = {
  newtons_laws: {
    id: 'newtons_laws',
    title: "Newton's Laws of Motion",
    shortTitle: "Newton's Laws",
    subtitle: 'Classical Mechanics • F_net = m · a & Friction',
    subject: 'PHYS',
    category: 'Physics',
    difficulty: 'Beginner',
    shortIntro:
      'Explore how applied force, object mass, and surface friction combine into a net force that governs acceleration and velocity.',
    simpleExplanation:
      'Objects keep doing what they are doing until an unbalanced force acts on them. Push harder to accelerate faster; add mass to make acceleration harder; add friction to fight the push.',
    detailedExplanation:
      'By Newton’s Second Law, vector net force ΣF = ma. On a horizontal plane, vertical forces balance (N = mg). Motion starts only when |F_applied| exceeds static friction threshold μN; thereafter kinetic friction opposes motion and yields a = (F_applied − μmg) / m.',
    assumptions: [
      'Uses equal static and kinetic friction coefficient μ for clean threshold visualization.',
      'Ignores aerodynamic drag and surface incline angle (horizontal track).',
      'Gravity is fixed at Earth standard g = 9.81 m/s².',
    ],
    principles: [
      'Zero net force means zero acceleration (rest or constant velocity — Newton’s First Law).',
      'Acceleration scales directly with net force and inversely with inertial mass: a = F_net / m.',
      'Every normal contact force pairs with an equal, opposite reaction force (Newton’s Third Law).',
    ],
    variables: [
      { symbol: 'F', name: 'Applied Force', unit: 'N', meaning: 'Horizontal push exerted on the crate.' },
      { symbol: 'm', name: 'Mass', unit: 'kg', meaning: 'Inertial resistance to acceleration.' },
      { symbol: 'μ', name: 'Friction Coeff.', unit: 'unitless', meaning: 'Roughness factor between crate and track.' },
      { symbol: 'a', name: 'Acceleration', unit: 'm/s²', meaning: 'Rate of change of velocity (F_net / m).' },
    ],
    workedExample: {
      problem: 'A 4 kg crate experiences F = 32 N across a track with μ = 0.20 (g = 9.81 m/s²). Find acceleration.',
      steps: [
        'Normal force N = m·g = 4 × 9.81 = 39.24 N',
        'Friction f = μ·N = 0.20 × 39.24 = 7.85 N',
        'Net force F_net = 32 − 7.85 = 24.15 N  ⇒  a = 24.15 / 4 = 6.04 m/s²',
      ],
      result: 'a = 6.04 m/s²',
    },
    applications: [
      'Vehicle braking distance & anti-lock traction engineering',
      'Rocket thrust-to-weight calculations at liftoff',
      'Elevator cable tension & structural load balancing',
    ],
    misconceptions: [
      {
        myth: 'A constant net force is required to keep an object moving at constant speed.',
        reality: 'Constant velocity requires F_net = 0; net force always causes acceleration (speed or direction change).',
      },
      {
        myth: 'Action-reaction force pairs cancel each other out on the same object.',
        reality: 'They act on two different interacting objects, so they never cancel inside one free-body diagram.',
      },
    ],
    guidedSteps: [
      {
        title: 'Find the Static Equilibrium Threshold',
        instruction: 'Set Applied Force to 5 N while Friction μ = 0.30 and Mass = 4 kg.',
        highlight: 'Notice F_net = 0 N because static friction balances your push exactly.',
      },
      {
        title: 'Double Force at Fixed Mass',
        instruction: 'Set μ = 0, Mass = 4 kg, and compare F = 20 N against F = 40 N.',
        highlight: 'Acceleration doubles cleanly from 5.0 m/s² to 10.0 m/s².',
      },
      {
        title: 'Double Mass at Fixed Force',
        instruction: 'Keep F = 40 N and μ = 0, then double Mass from 4 kg to 8 kg.',
        highlight: 'Acceleration halves to 5.0 m/s² because inertia doubled.',
      },
    ],
    prediction: SIMULATION_PREDICTIONS.newtons_laws,
    keywords: ['newton', 'force', 'friction', 'acceleration', 'mass', 'fma'],
    formulas: [
      { step: 1, title: 'Normal & Friction Force', formula: 'N = m · g   |   f = μ · N', explanation: 'Friction opposes applied horizontal motion and grows with surface roughness μ and weight mg.' },
      { step: 2, title: 'Net Horizontal Force', formula: 'F_net = F_applied − f', explanation: 'Only the unbalanced portion of applied force contributes to acceleration.' },
      { step: 3, title: "Newton's Second Law", formula: 'a = F_net / m', explanation: 'Net force divided by mass produces instantaneous linear acceleration.' },
    ],
    quiz: {
      question: 'If net force doubles while mass stays constant, acceleration:',
      options: ['Halves', 'Stays constant', 'Doubles', 'Quadruples'],
      correctIndex: 2,
      explanation: 'From a = F_net / m, acceleration scales directly with net force when mass is fixed.',
    },
  },

  ohms_law: {
    id: 'ohms_law',
    title: "Ohm's Law & Electrical Circuits",
    shortTitle: "Ohm's Law",
    subtitle: 'Electrodynamics • V = I · R & Power P = V · I',
    subject: 'ENG',
    category: 'Physics',
    difficulty: 'Beginner',
    shortIntro:
      'Manipulate DC supply voltage and resistor load to observe how current, charge drift speed, and thermal power dissipation respond.',
    simpleExplanation:
      'Think of voltage as electrical pressure pushing charge through a wire, resistance as a narrow pipe slowing flow down, and current as how many charges actually get through every second.',
    detailedExplanation:
      'In an ohmic linear resistor at constant temperature, current I is directly proportional to potential difference V and inversely proportional to resistance R (I = V/R). Energy dissipated per second as heat equals P = V·I = I²R = V²/R.',
    assumptions: [
      'Models an ideal DC voltage source with zero internal resistance.',
      'Resistor is strictly ohmic (constant R independent of temperature rise).',
      'Connecting wires are treated as zero-resistance conductors.',
    ],
    principles: [
      'Doubling voltage across a constant resistor doubles current and quadruples power (P = V²/R).',
      'Doubling resistance at constant voltage cuts current and power in half.',
      'High current generates rapid Joule heating (P = I²R), driving thermal limits in electronics.',
    ],
    variables: [
      { symbol: 'V', name: 'Voltage', unit: 'V', meaning: 'Electrical potential difference across the load.' },
      { symbol: 'R', name: 'Resistance', unit: 'Ω', meaning: 'Opposition to charge flow through the component.' },
      { symbol: 'I', name: 'Current', unit: 'A', meaning: 'Rate of electric charge flow (1 A = 1 C/s).' },
      { symbol: 'P', name: 'Power', unit: 'W', meaning: 'Electrical energy converted to heat/light per second.' },
    ],
    workedExample: {
      problem: 'A 12 V battery drives an 8 Ω heating resistor. Calculate current I and power P.',
      steps: [
        'I = V / R = 12 / 8 = 1.50 A',
        'P = V · I = 12 × 1.50 = 18.0 W',
        'Cross-check: I²·R = (1.50)² × 8 = 2.25 × 8 = 18.0 W',
      ],
      result: 'I = 1.50 A, P = 18.0 W',
    },
    applications: [
      'LED current-limiting resistor sizing on microcontrollers',
      'Household circuit breaker current & thermal safety ratings',
      'EV battery pack fast-charging cable gauge design',
    ],
    misconceptions: [
      {
        myth: 'Voltage is "used up" while current disappears after passing through a resistor.',
        reality: 'Current is identical everywhere in a single series loop; electrical potential energy per charge drops across the resistor.',
      },
      {
        myth: 'Higher resistance always produces more heat at fixed voltage.',
        reality: 'At fixed voltage, P = V²/R — lowering resistance raises current and heat dramatically.',
      },
    ],
    guidedSteps: [
      {
        title: 'Observe Safe Baseline Load',
        instruction: 'Start at V = 12 V and R = 10 Ω.',
        highlight: 'Current is 1.20 A and power is 14.4 W — steady drift speed.',
      },
      {
        title: 'Double Resistance at Constant Voltage',
        instruction: 'Slide Resistance from 10 Ω to 20 Ω while keeping V = 12 V.',
        highlight: 'Current drops cleanly to 0.60 A and particle speed halves.',
      },
      {
        title: 'Trigger High-Power Regime',
        instruction: 'Lower Resistance to 4 Ω and watch the thermal glow warning.',
        highlight: 'Because P = V²/R, cutting R increases dissipated heat steeply.',
      },
    ],
    prediction: SIMULATION_PREDICTIONS.ohms_law,
    keywords: ['ohm', 'voltage', 'resistance', 'current', 'circuit', 'resistor', 'watt'],
    formulas: [
      { step: 1, title: "Ohm's Law", formula: 'V = I · R   ⇔   I = V / R', explanation: 'Relates voltage pressure, current flow, and electrical opposition.' },
      { step: 2, title: 'Electrical Power', formula: 'P = V · I', explanation: 'Energy delivered per second in Watts (Joules per second).' },
      { step: 3, title: 'Joule Heating Forms', formula: 'P = I² · R = V² / R', explanation: 'Shows why power scales quadratically with current or voltage.' },
    ],
    quiz: {
      question: 'A 24 V supply across a 6 Ω resistor produces what current?',
      options: ['0.25 A', '4.0 A', '18 A', '144 A'],
      correctIndex: 1,
      explanation: 'I = V / R = 24 V / 6 Ω = 4.0 A.',
    },
  },

  induction: {
    id: 'induction',
    title: 'Electromagnetic Induction',
    shortTitle: 'EM Induction',
    subtitle: "Faraday's Law • ε = −N · dΦ/dt & Lenz's Law",
    subject: 'PHYS',
    category: 'Physics',
    difficulty: 'Intermediate',
    shortIntro:
      'Move a bar magnet through a copper solenoid to see why changing magnetic flux—not static field strength—generates induced EMF and AC current.',
    simpleExplanation:
      'Electricity appears in a coil whenever the magnetic field passing through it changes. Move the magnet faster or wrap more loops of wire to generate bigger voltage spikes.',
    detailedExplanation:
      'Faraday’s Law quantifies induced electromotive force as ε = −N·(dΦ/dt), where magnetic flux Φ = B·A·cos(θ). The negative sign expresses Lenz’s Law: induced current produces a magnetic field opposing the change in flux that created it, conserving energy.',
    assumptions: [
      'Uses a smooth Gaussian magnetic coupling profile through coil center (A = 0.04 m²).',
      'Coil self-inductance lag is omitted so EMF strictly matches −N·dΦ/dt.',
      'Closed-loop coil load resistance is fixed at 10 Ω.',
    ],
    principles: [
      'A stationary magnet produces zero EMF even if its field B is extremely strong.',
      'Induced EMF scales linearly with coil turns N, field strength B, and magnet speed.',
      'As the magnet enters then exits, dΦ/dt flips sign — creating alternating voltage.',
    ],
    variables: [
      { symbol: 'B', name: 'Magnetic Field', unit: 'T', meaning: 'Peak magnetic flux density of the bar magnet.' },
      { symbol: 'N', name: 'Coil Turns', unit: 'turns', meaning: 'Number of wire loops linking the changing flux.' },
      { symbol: 'Φ', name: 'Magnetic Flux', unit: 'Wb', meaning: 'Total magnetic field passing through one loop.' },
      { symbol: 'ε', name: 'Induced EMF', unit: 'V', meaning: 'Voltage generated across the coil ends.' },
    ],
    workedExample: {
      problem: 'A 50-turn coil experiences a magnetic flux change from 0.02 Wb to 0.06 Wb in 0.10 s. Find |ε|.',
      steps: [
        'ΔΦ = 0.06 − 0.02 = 0.04 Wb',
        'Rate of flux change ΔΦ/Δt = 0.04 / 0.10 = 0.40 Wb/s',
        '|ε| = N · |ΔΦ/Δt| = 50 × 0.40 = 20.0 V',
      ],
      result: '|ε| = 20.0 V',
    },
    applications: [
      'AC power plant generators & wind turbine alternators',
      'Wireless Qi phone charging pads & induction cooktops',
      'Electrical power transformers & guitar magnetic pickups',
    ],
    misconceptions: [
      {
        myth: 'Holding a stronger magnet still inside a coil produces continuous voltage.',
        reality: 'Only a changing flux (dΦ/dt ≠ 0) induces EMF; zero motion means 0 V.',
      },
      {
        myth: 'Lenz’s Law always stops the magnet immediately.',
        reality: 'Lenz’s Law only opposes the change in flux — mechanical work keeps pushing the magnet to generate energy.',
      },
    ],
    guidedSteps: [
      {
        title: 'Watch Zero-EMF Turning Points',
        instruction: 'Pause when the magnet reaches either extreme edge or exact coil center.',
        highlight: 'At exact center and endpoints, dΦ/dt crosses zero so induced EMF briefly hits 0 V.',
      },
      {
        title: 'Double Coil Turns (N)',
        instruction: 'Drag Coil Turns from 40 to 80 while keeping speed fixed.',
        highlight: 'Peak EMF doubles because every loop adds its induced voltage in series.',
      },
      {
        title: 'Increase Motion Speed',
        instruction: 'Slide Oscillation Speed from 0.5 Hz to 1.4 Hz.',
        highlight: 'Faster motion compresses Δt, spiking dΦ/dt and generating stronger AC peaks.',
      },
    ],
    prediction: SIMULATION_PREDICTIONS.induction,
    keywords: ['induction', 'faraday', 'lenz', 'flux', 'emf', 'solenoid', 'coil', 'magnet'],
    formulas: [
      { step: 1, title: 'Magnetic Flux', formula: 'Φ = B · A · cos(θ)', explanation: 'Measures how much magnetic field threads through the coil area A.' },
      { step: 2, title: "Faraday's Law", formula: 'ε = −N · (dΦ / dt)', explanation: 'Induced voltage equals negative turns times rate of magnetic flux change.' },
      { step: 3, title: 'Induced Loop Current', formula: 'I = ε / R_coil', explanation: 'Closed circuit current follows Ohm’s Law driven by induced EMF.' },
    ],
    quiz: {
      question: 'According to Faraday’s Law, what must occur to induce an EMF in a closed loop?',
      options: ['Strong static magnetic field', 'Changing magnetic flux through the loop', 'Warming the wire evenly', 'Zero resistance'],
      correctIndex: 1,
      explanation: 'Induced EMF depends directly on dΦ/dt, so magnetic flux must change over time.',
    },
  },

  reaction_rates: {
    id: 'reaction_rates',
    title: 'Chemical Reaction Rates',
    shortTitle: 'Reaction Rates',
    subtitle: 'Chemical Kinetics • Collision Theory & Catalysts',
    subject: 'CHEM',
    category: 'Chemistry',
    difficulty: 'Intermediate',
    shortIntro:
      'Visualize molecular collisions, temperature acceleration, and catalyst energy lowering in first-order chemical kinetics.',
    simpleExplanation:
      'Reactant molecules only turn into products when they collide hard enough to clear an energy hill called activation energy. Heat gives molecules more speed; catalysts lower the hill.',
    detailedExplanation:
      'The Arrhenius equation k = A·e^(−Eₐ/RT) governs the rate constant k. For first-order decay [A](t) = [A]₀·e^(−kt), half-life t₁/₂ = ln(2)/k depends strictly on k (not initial concentration [A]₀).',
    assumptions: [
      'First-order homogeneous reaction A → B at constant volume.',
      'Catalyst lowers effective activation energy Eₐ by 28% without being consumed.',
      'Ignores reverse reaction equilibrium to isolate forward kinetics cleanly.',
    ],
    principles: [
      'Higher temperature increases both collision frequency and fraction exceeding Eₐ.',
      'Catalysts lower Eₐ via an alternative pathway without changing net enthalpy or equilibrium.',
      'For first-order reactions, half-life t₁/₂ = 0.693 / k is independent of starting concentration [A]₀.',
    ],
    variables: [
      { symbol: 'T', name: 'Temperature', unit: '°C', meaning: 'Controls average molecular kinetic energy.' },
      { symbol: '[A]₀', name: 'Initial Conc.', unit: 'M', meaning: 'Starting molar concentration of reactant A.' },
      { symbol: 'Eₐ', name: 'Activation Energy', unit: 'kJ/mol', meaning: 'Minimum energy barrier required for reactive collision.' },
      { symbol: 'k', name: 'Rate Constant', unit: 's⁻¹', meaning: 'Proportionality factor linking concentration to reaction rate.' },
    ],
    workedExample: {
      problem: 'A first-order reaction has k = 0.10 s⁻¹ and [A]₀ = 1.6 M. Find initial rate and half-life.',
      steps: [
        'Initial rate = k · [A]₀ = 0.10 × 1.6 = 0.16 M/s',
        'Half-life t₁/₂ = ln(2) / k = 0.693 / 0.10 = 6.93 s',
      ],
      result: 'Rate = 0.16 M/s, t₁/₂ = 6.93 s',
    },
    applications: [
      'Catalytic converters breaking down car exhaust NOₓ and CO',
      'Enzyme catalysis inside human digestion and cellular metabolism',
      'Refrigeration slowing food spoilage reaction rates',
    ],
    misconceptions: [
      {
        myth: 'Adding a catalyst gets consumed and raises the final product yield.',
        reality: 'Catalysts regenerate unchanged and only speed up arrival at the same equilibrium.',
      },
      {
        myth: 'Doubling concentration doubles the half-life of a first-order reaction.',
        reality: 'First-order half-life depends only on k (t₁/₂ = ln 2 / k), never on [A]₀.',
      },
    ],
    guidedSteps: [
      {
        title: 'Observe Uncatalyzed Baseline',
        instruction: 'Start at 35°C with Catalyst OFF and watch cyan molecules convert gradually into green.',
        highlight: 'Notice how steep the initial drop is before slowing exponentially.',
      },
      {
        title: 'Toggle Catalyst ON',
        instruction: 'Click Catalyst Active ON and compare the solid green curve against the dashed baseline.',
        highlight: 'Lowering Eₐ speeds decay dramatically at the exact same temperature.',
      },
      {
        title: 'Heat the Mixture',
        instruction: 'Slide Temperature up to 70°C and observe both faster collisions and steeper exponential decay.',
        highlight: 'Arrhenius kinetics responds exponentially to temperature.',
      },
    ],
    prediction: SIMULATION_PREDICTIONS.reaction_rates,
    keywords: ['reaction', 'kinetics', 'catalyst', 'activation', 'rate', 'collision', 'arrhenius', 'chemistry'],
    formulas: [
      { step: 1, title: 'Arrhenius Equation', formula: 'k = A · e^(−Eₐ / RT)', explanation: 'Rate constant rises exponentially with T and drops with activation barrier Eₐ.' },
      { step: 2, title: 'First-Order Decay', formula: '[A](t) = [A]₀ · e^(−kt)', explanation: 'Remaining reactant decays exponentially over time.' },
      { step: 3, title: 'Constant Half-Life', formula: 't₁/₂ = ln(2) / k ≈ 0.693 / k', explanation: 'Time needed for half of remaining reactant A to convert.' },
    ],
    quiz: {
      question: 'How does a catalyst accelerate a chemical reaction?',
      options: ['Raises temperature directly', 'Lowers activation energy Eₐ', 'Increases reactant mass', 'Stops molecular collisions'],
      correctIndex: 1,
      explanation: 'Catalysts provide an alternative reaction pathway with lower activation energy Eₐ.',
    },
  },

  probability: {
    id: 'probability',
    title: 'Probability & Statistics',
    shortTitle: 'Probability & Stats',
    subtitle: 'Distributions • Binomial(n, p) & Normal Fit',
    subject: 'STAT',
    category: 'Mathematics',
    difficulty: 'Beginner',
    shortIntro:
      'Adjust independent trial count n and success probability p to explore Binomial histograms, expected mean, spread, and the Gaussian bell curve approximation.',
    simpleExplanation:
      'Repeat a yes/no random experiment many times and tally how often you succeed. The bar heights reveal where results cluster (the mean) and how widely they spread (standard deviation).',
    detailedExplanation:
      'For n independent Bernoulli trials with success probability p, X ~ Binomial(n, p) satisfies P(X = k) = C(n, k)·pᵏ·(1 − p)^(n−k), mean μ = np, and variance σ² = np(1 − p). As n grows with np ≥ 5 and n(1−p) ≥ 5, the Normal curve closely approximates the discrete histogram.',
    assumptions: [
      'Each trial is strictly independent with identical success probability p.',
      'Only two mutually exclusive outcomes exist per trial (success or failure).',
      'Continuous Normal overlay is an approximation to discrete integer bars.',
    ],
    principles: [
      'Expected value (center) shifts linearly with both n and p: μ = np.',
      'Variance peaks at p = 0.50 (maximum uncertainty) and shrinks toward 0 near p = 0 or p = 1.',
      'Increasing n makes the distribution smoother and closer to a symmetric bell curve.',
    ],
    variables: [
      { symbol: 'n', name: 'Trials', unit: 'count', meaning: 'Total independent Bernoulli trials per experiment.' },
      { symbol: 'p', name: 'Success Prob.', unit: '0–1', meaning: 'Probability of success on any single trial.' },
      { symbol: 'μ', name: 'Mean', unit: 'successes', meaning: 'Expected number of successes (n · p).' },
      { symbol: 'σ', name: 'Std. Deviation', unit: 'successes', meaning: 'Typical spread around the mean √(np(1−p)).' },
    ],
    workedExample: {
      problem: 'A fair coin (p = 0.5) is flipped n = 12 times. Compute mean μ and standard deviation σ.',
      steps: [
        'μ = n · p = 12 × 0.5 = 6.0 successes',
        'Variance σ² = n · p · (1 − p) = 12 × 0.5 × 0.5 = 3.00',
        'Std. Dev. σ = √3.00 ≈ 1.73 successes',
      ],
      result: 'μ = 6.00, σ = 1.73',
    },
    applications: [
      'Clinical trial response modeling & quality-control defect rates',
      'A/B product experiment confidence intervals',
      'Machine learning classification calibration & uncertainty bounds',
    ],
    misconceptions: [
      {
        myth: 'After 5 tails in a row, a fair coin is "due" to land heads next.',
        reality: 'Independent trials have no memory — p remains strictly 0.50 on every flip.',
      },
      {
        myth: 'Higher probability p always increases variance.',
        reality: 'Variance p(1−p) peaks at p = 0.50 and drops when outcomes become more predictable near 0 or 1.',
      },
    ],
    guidedSteps: [
      {
        title: 'Observe Maximum Symmetry',
        instruction: 'Keep n = 12 and p = 0.50.',
        highlight: 'Peak sits at k = 6 with exact bell symmetry and maximum variance σ² = 3.00.',
      },
      {
        title: 'Shift Probability to p = 0.75',
        instruction: 'Slide p up to 0.75.',
        highlight: 'The mean shifts right to 9.0 while variance narrows to 2.25.',
      },
      {
        title: 'Test Normal Approximation',
        instruction: 'Increase n from 6 to 20 at p = 0.50.',
        highlight: 'Notice how tightly the discrete blue bars hug the green Normal curve.',
      },
    ],
    prediction: SIMULATION_PREDICTIONS.probability,
    keywords: ['probability', 'statistics', 'binomial', 'normal', 'histogram', 'variance', 'distribution'],
    formulas: [
      { step: 1, title: 'Binomial Probability Mass', formula: 'P(X = k) = C(n, k) · pᵏ · (1−p)^(n−k)', explanation: 'Counts combinations yielding k successes times probability of each sequence.' },
      { step: 2, title: 'Expected Value (Mean)', formula: 'μ = n · p', explanation: 'Center of mass of the distribution.' },
      { step: 3, title: 'Variance & Spread', formula: 'σ² = n · p · (1−p)   |   σ = √σ²', explanation: 'Quantifies typical fluctuation around the mean.' },
    ],
    quiz: {
      question: 'For Binomial(n = 20, p = 0.5), what is the expected mean μ?',
      options: ['5', '10', '15', '20'],
      correctIndex: 1,
      explanation: 'μ = n · p = 20 × 0.5 = 10.',
    },
  },
};

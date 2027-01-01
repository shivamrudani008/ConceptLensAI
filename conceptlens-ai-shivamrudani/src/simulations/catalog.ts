import type { SimulationId, SimulationMeta } from '../types/simulation';

type LegacySimulationId = Extract<
  SimulationId,
  'projectile' | 'riemann' | 'search' | 'fusion' | 'lens' | 'wave' | 'pendulum' | 'sorting'
>;

export const SIMULATION_CATALOG: Record<LegacySimulationId, SimulationMeta> = {
  projectile: {
    id: 'projectile',
    title: 'Projectile Motion & Launch Angle',
    shortTitle: 'Projectile Motion',
    subtitle: '2D Kinematics • Parabolic Trajectory',
    subject: 'PHYS',
    category: 'Physics',
    difficulty: 'Beginner',
    shortIntro:
      'Analyze how launch angle and initial speed decouple horizontal constant-velocity motion from vertical free-fall acceleration.',
    simpleExplanation:
      'Throw any ball through the air and two separate motions happen at once: it glides forward at a steady sideways speed while gravity steadily pulls it downward, tracing a smooth parabola.',
    detailedExplanation:
      'Neglecting air drag, horizontal acceleration is zero (aₓ = 0) while vertical acceleration is constant (aᵧ = −g). Integrating both axes independently gives x(t) = v₀cos(θ)t and y(t) = v₀sin(θ)t − ½gt². Eliminating time t yields a quadratic trajectory y(x), proving the arc is strictly parabolic.',
    principles: [
      'Independence of perpendicular motion: horizontal speed vₓ never affects vertical fall time.',
      'Symmetry on level ground: ascent time equals descent time, and landing speed equals launch speed.',
      'Complementary angles (e.g., 30° and 60°) yield identical horizontal range; 45° achieves maximum range.',
    ],
    variables: [
      { symbol: 'v₀', name: 'Initial Speed', unit: 'm/s', meaning: 'Magnitude of velocity vector at launch.' },
      { symbol: 'θ', name: 'Launch Angle', unit: 'deg (°)', meaning: 'Angle above the horizontal ground plane.' },
      { symbol: 'g', name: 'Gravity', unit: 'm/s²', meaning: 'Downward gravitational acceleration (9.81 on Earth).' },
      { symbol: 'R', name: 'Range', unit: 'm', meaning: 'Total horizontal distance covered before landing.' },
    ],
    workedExample: {
      problem: 'A ball launches at v₀ = 26 m/s and θ = 45° on Earth (g = 9.81 m/s²). Find peak height and range.',
      steps: [
        'vₓ = 26·cos(45°) = 18.38 m/s,   vᵧ = 26·sin(45°) = 18.38 m/s',
        'Flight time T = 2vᵧ / g = 36.77 / 9.81 = 3.75 s',
        'Max height H = vᵧ² / (2g) = 338 / 19.62 = 17.23 m;  Range R = vₓ·T = 68.9 m',
      ],
      result: 'H = 17.2 m, R = 68.9 m, T = 3.75 s',
    },
    applications: [
      'Sports biomechanics (basketball free throws, soccer kicks, javelin release angles)',
      'Firefighting water-stream aiming & irrigation nozzle design',
      'Ballistic trajectory prediction in aerospace booster stage recovery',
    ],
    misconceptions: [
      {
        myth: 'Total velocity is zero at the highest point of the arc.',
        reality: 'Only vertical velocity vᵧ = 0 at the apex; horizontal velocity vₓ stays full strength.',
      },
      {
        myth: 'Heavier projectiles fall faster along the arc.',
        reality: 'In vacuum, mass cancels out of F = ma — all objects follow the exact same parabola for a given (v₀, θ).',
      },
    ],
    guidedSteps: [
      {
        title: 'Observe the 45° Sweet Spot',
        instruction: 'Start at θ = 45° and watch the cyan arc trace maximum range for v₀ = 26 m/s.',
        highlight: 'Notice sin(2 × 45°) = sin(90°) = 1 maximizes horizontal travel.',
      },
      {
        title: 'Test Complementary Angles (30° vs 60°)',
        instruction: 'Drag Launch Angle to 30°, note Range R, then drag to 60° and compare.',
        highlight: 'Both hit the exact same Range R, while 60° reaches 3× higher altitude!',
      },
      {
        title: 'Verify Quadratic Velocity Scaling',
        instruction: 'Increase Initial Velocity from 15 m/s to 30 m/s.',
        highlight: 'Doubling v₀ quadruples both Max Height and Range because both scale as v₀².',
      },
    ],
    keywords: ['projectile', 'trajectory', 'launch', 'parabola', 'kinematics'],
    formulas: [
      {
        step: 1,
        title: 'Resolve Initial Velocity',
        formula: 'vₓ = v₀ cos(θ)   |   vᵧ = v₀ sin(θ)',
        explanation: 'Horizontal motion has constant velocity; vertical motion accelerates downward at g = 9.81 m/s².',
      },
      {
        step: 2,
        title: 'Peak Height & Flight Time',
        formula: 'H = vᵧ² / (2g)   |   T = 2vᵧ / g',
        explanation: 'Maximum altitude occurs when vertical velocity momentarily hits zero at t = T / 2.',
      },
      {
        step: 3,
        title: 'Horizontal Range',
        formula: 'R = (v₀² sin 2θ) / g',
        explanation: 'On level ground without drag, 45° maximizes horizontal range because sin(90°) = 1.',
      },
    ],
    quiz: {
      question: 'Ignoring air resistance, which launch angle produces the maximum horizontal range on level ground?',
      options: ['30°', '45°', '60°', '75°'],
      correctIndex: 1,
      explanation: 'Range R = (v₀² sin 2θ)/g reaches its peak when sin(2θ) = 1, which occurs at θ = 45°.',
    },
  },

  riemann: {
    id: 'riemann',
    title: 'Riemann Sums & Definite Integrals',
    shortTitle: 'Riemann Sums',
    subtitle: 'Integral Calculus • f(x) = 0.2x² + 1',
    subject: 'CALC',
    category: 'Mathematics',
    difficulty: 'Beginner',
    shortIntro:
      'Visualize how slicing a curved area into n thin rectangles converges to the exact definite integral as n → ∞.',
    simpleExplanation:
      'To measure the area under a curved roof, pack thin vertical bars underneath it and add up their areas. The thinner and more numerous the bars, the closer their sum matches the true curved area.',
    detailedExplanation:
      'A Riemann sum partitions [a, b] into n subintervals of width Δx = (b − a)/n and sums f(xᵢ*)Δx. Using midpoint sample points xᵢ* = a + (i + ½)Δx cancels linear slope error on each bar, yielding O(1/n²) convergence to the Riemann integral ∫ₐᵇ f(x) dx.',
    principles: [
      'Partitioning turns an unknown curved area into a finite sum of simple rectangles.',
      'Taking the limit as n → ∞ (Δx → 0) defines the exact definite integral.',
      'By the Fundamental Theorem of Calculus, ∫ₐᵇ f(x)dx = F(b) − F(a) where F′ = f.',
    ],
    variables: [
      { symbol: 'n', name: 'Rectangles', unit: 'count', meaning: 'Number of equal-width vertical strips.' },
      { symbol: 'Δx', name: 'Step Width', unit: 'units', meaning: 'Width (b − a) / n of each rectangle.' },
      { symbol: 'xᵢ*', name: 'Sample Point', unit: 'units', meaning: 'Midpoint where curve height f(xᵢ*) is measured.' },
    ],
    workedExample: {
      problem: 'Find the exact area under f(x) = 0.2x² + 1 on [0, 5] and compare with n = 5 midpoint rectangles.',
      steps: [
        'Antiderivative F(x) = (0.2/3)x³ + x',
        'Exact area = F(5) − F(0) = 25/3 + 5 = 13.333',
        'With n = 5 (Δx = 1), midpoint sum evaluates at x = 0.5, 1.5, 2.5, 3.5, 4.5 giving 13.250 (0.63% error)',
      ],
      result: 'Exact = 13.333; Midpoint (n = 5) = 13.250',
    },
    applications: [
      'Computing distance traveled from discrete vehicle speedometer readings',
      'Numerical integration in physics engines, finance, and signal processing',
      'Total energy consumption calculated from sampled power-meter curves',
    ],
    misconceptions: [
      {
        myth: 'Riemann sums always underestimate the true area.',
        reality: 'Only left sums on increasing curves underestimate; right sums overestimate and midpoint sums balance both.',
      },
      {
        myth: 'You need an antiderivative to integrate numerically.',
        reality: 'Many real-world functions have no elementary antiderivative — numerical sums (Riemann/Simpson) solve them directly.',
      },
    ],
    guidedSteps: [
      {
        title: 'Inspect Coarse Approximation (n = 4)',
        instruction: 'Lower Rectangles (n) to 4 and examine the gaps and overhangs along the violet curve.',
        highlight: 'Notice how each midpoint bar cuts cleanly across the curve to balance error.',
      },
      {
        title: 'Watch Error Collapse as n Grows',
        instruction: 'Slide n from 4 up to 36 while watching the Approx vs Exact readouts.',
        highlight: 'At n = 36, error drops below 0.02% — visually indistinguishable from the smooth curve.',
      },
      {
        title: 'Compare in the Formula & Graph Lab',
        instruction: 'Open the Formula Lab tab to see the 1/n² error-decay graph and vary the upper limit b.',
        highlight: 'Observe how doubling n quarters the percent error.',
      },
    ],
    keywords: ['riemann', 'integral', 'calculus', 'area', 'curve', 'integration'],
    formulas: [
      {
        step: 1,
        title: 'Partition the Interval [0, 5]',
        formula: 'Δx = (b − a) / n = 5 / n',
        explanation: 'Split the domain into n uniform subintervals. Increasing n shrinks each rectangle width Δx.',
      },
      {
        step: 2,
        title: 'Sum Midpoint Rectangles',
        formula: 'Sₙ = Σ f(xᵢ*) · Δx',
        explanation: 'Multiply each subinterval midpoint height f(xᵢ*) by Δx to approximate the shaded area.',
      },
      {
        step: 3,
        title: 'Take the Limit as n → ∞',
        formula: '∫₀⁵ (0.2x² + 1) dx = [0.2x³/3 + x]₀⁵ = 13.33',
        explanation: 'By the Fundamental Theorem of Calculus, the Riemann sum converges to exact area 40/3 ≈ 13.33.',
      },
    ],
    quiz: {
      question: 'What happens to the approximation error of a Riemann sum as the number of rectangles n approaches infinity?',
      options: ['It approaches zero', 'It doubles every step', 'It stays constant at Δx', 'It diverges to infinity'],
      correctIndex: 0,
      explanation: 'As n → ∞, rectangle width Δx → 0 and the finite sum converges exactly to the definite integral.',
    },
  },

  search: {
    id: 'search',
    title: 'Binary Search vs. Linear Search',
    shortTitle: 'Binary vs. Linear',
    subtitle: 'Algorithms • O(log n) vs O(n)',
    subject: 'CS',
    category: 'Computer Science',
    difficulty: 'Beginner',
    shortIntro:
      'Race O(log n) Binary Search against O(n) Linear Search across 16 sorted elements and see halving outperform scanning.',
    simpleExplanation:
      'Linear search checks every single door from left to right. Binary search opens the middle door first — because the doors are numbered in order, one peek immediately rules out half the hallway.',
    detailedExplanation:
      'Binary search maintains an active interval [low, high]. Comparing target against arr[mid] eliminates half the remaining elements per iteration, yielding recurrence T(n) = T(n/2) + O(1) = O(log₂ n). Linear search inspects elements sequentially without requiring sorted order in O(n) time.',
    principles: [
      'Sorted order enables divide-and-conquer elimination of 50% of candidates per check.',
      'Logarithmic growth scales effortlessly: searching 1,000,000 items takes at most 20 steps.',
      'Linear search wins only when data is unsorted or the target sits near index 0.',
    ],
    variables: [
      { symbol: 'low, high', name: 'Search Bounds', unit: 'index', meaning: 'Active inclusive endpoints of the remaining search window.' },
      { symbol: 'mid', name: 'Midpoint', unit: 'index', meaning: 'floor((low + high) / 2), tested at every iteration.' },
      { symbol: 'N', name: 'Array Length', unit: 'items', meaning: 'Total sorted elements being searched.' },
    ],
    workedExample: {
      problem: 'Search for target = 84 inside the 16-item sorted array [4, 9, …, 84, 91, 97].',
      steps: [
        'Binary Step 1: low=0, high=15 ⇒ mid=7 (val 42 < 84) ⇒ discard indices 0..7',
        'Binary Step 2: low=8, high=15 ⇒ mid=11 (val 71 < 84) ⇒ discard indices 8..11',
        'Binary Step 3: low=12, high=15 ⇒ mid=13 (val 84 == 84) ⇒ FOUND in 3 steps vs 14 for Linear!',
      ],
      result: 'Binary: 3 steps | Linear: 14 steps',
    },
    applications: [
      'Database B-Tree index lookups & dictionary autocomplete',
      'Git bisect debugging (finding a breaking commit in O(log n) builds)',
      'Numerical root-finding (Bisection Method) in scientific computing',
    ],
    misconceptions: [
      {
        myth: 'Binary search works on any list.',
        reality: 'It strictly requires sorted order; unsorted data produces wrong answers unless sorted first.',
      },
      {
        myth: 'Binary search is always faster than linear search.',
        reality: 'If the target is at index 0 or 1, linear search finds it in 1–2 checks whereas binary checks the middle first.',
      },
    ],
    guidedSteps: [
      {
        title: 'Watch High-Index Worst Case (Target 97)',
        instruction: 'Move the Target Block slider to the far right (index 15, value 97) and watch the race.',
        highlight: 'Binary finishes in 4 checks while Linear must trudge through all 16 blocks.',
      },
      {
        title: 'Test the Rare Early-Index Case (Target 4)',
        instruction: 'Move Target Block to index 0 (value 4).',
        highlight: 'Linear wins in 1 check! Always analyze best, average, and worst cases.',
      },
      {
        title: 'Scale Up to N = 128 in Formula Lab',
        instruction: 'Switch to Formula Lab to compare log₂(N) against linear N growth.',
        highlight: 'Notice how flat the cyan O(log n) curve stays as N climbs.',
      },
    ],
    keywords: ['binary', 'linear', 'search', 'algorithm', 'array', 'cs'],
    formulas: [
      {
        step: 1,
        title: 'Linear Scan (Sequential)',
        formula: 'T_linear(n) = O(n)   |   max 16 checks',
        explanation: 'Checks indices 0, 1, 2, … one by one until the target value is reached.',
      },
      {
        step: 2,
        title: 'Binary Halving (Sorted Only)',
        formula: 'mid = ⌊(low + high) / 2⌋',
        explanation: 'Compares the midpoint and discards half of the remaining sorted search space every step.',
      },
      {
        step: 3,
        title: 'Logarithmic Speedup',
        formula: 'T_binary(n) = O(log₂ n)   |   max 4–5 checks',
        explanation: 'For 16 sorted items, binary search finishes in at most ⌈log₂(16)⌉ + 1 = 5 steps.',
      },
    ],
    quiz: {
      question: 'What prerequisite MUST hold for Binary Search to work correctly on an array?',
      options: ['All numbers must be positive', 'The array must be sorted', 'The length must be prime', 'No elements can be even'],
      correctIndex: 1,
      explanation: 'Binary search relies on sorted order to safely discard the left or right half after each midpoint comparison.',
    },
  },

  fusion: {
    id: 'fusion',
    title: 'Nuclear Fusion (D–T Plasma Core)',
    shortTitle: 'Nuclear Fusion',
    subtitle: 'Nuclear Physics • Magnetic Confinement',
    subject: 'PHYS',
    category: 'Physics',
    difficulty: 'Intermediate',
    shortIntro:
      'Explore Deuterium–Tritium fusion inside a magnetic plasma core, Coulomb repulsion barriers, and the Lawson ignition threshold.',
    simpleExplanation:
      'Inside stars and tokamak reactors, heavy hydrogen atoms slam together so violently that they fuse into Helium, converting a tiny sliver of missing mass into an enormous burst of clean energy.',
    detailedExplanation:
      'Deuterium (²H) and Tritium (³H) nuclei both carry +1e charge, creating a steep electrostatic Coulomb barrier. Heating the plasma above ~100 MK provides thermal energy (and quantum tunneling probability) so nuclei reach the ~1 fm range of the strong nuclear force, forming ⁴He (3.5 MeV) + n (14.1 MeV) via ΔE = Δmc².',
    principles: [
      'Strong nuclear force overcomes Coulomb repulsion only at femtometer separation.',
      'Mass defect Δm converts into 17.6 MeV of kinetic energy via E = Δmc².',
      'Sustained ignition requires satisfying the Lawson criterion: high temperature T, density n, and confinement time τ_E.',
    ],
    variables: [
      { symbol: 'T', name: 'Plasma Temperature', unit: 'MK', meaning: 'Core ion temperature in million Kelvin.' },
      { symbol: 'n', name: 'Ion Density', unit: '×10²⁰ m⁻³', meaning: 'Fuel particle concentration in the plasma.' },
      { symbol: 'ΔE', name: 'Reaction Q-Value', unit: 'MeV', meaning: '17.6 MeV released per D–T fusion event.' },
    ],
    workedExample: {
      problem: 'Check whether a plasma at T = 135 MK and density n = 1.9 ×10²⁰ m⁻³ achieves ignition.',
      steps: [
        'T = 135 MK exceeds the ~100 MK D–T thermal reactivity threshold',
        'Density factor (1.9 / 1.6)² = 1.41 boosts collision frequency quadratically',
        'Combined Lawson ignition ratio reaches 112% ⇒ Fusion Ignition with +17.6 MeV flashes',
      ],
      result: 'Fusion Ignition Reached (⁴He + 14.1 MeV neutron)',
    },
    applications: [
      'Magnetic-confinement tokamaks (ITER, SPARC) aiming for carbon-free baseload electricity',
      'Stellar nucleosynthesis powering the Sun and main-sequence stars',
      'High-flux neutron sources for medical isotope production and materials testing',
    ],
    misconceptions: [
      {
        myth: 'Nuclear fusion can experience a runaway meltdown like fission.',
        reality: 'Fusion requires delicate extreme conditions; any disturbance immediately cools the plasma and halts reactions within milliseconds.',
      },
      {
        myth: 'Fusion and fission are the same process.',
        reality: 'Fission splits heavy unstable nuclei (Uranium); fusion combines light nuclei (Hydrogen isotopes) into Helium.',
      },
    ],
    guidedSteps: [
      {
        title: 'Observe Sub-Threshold Coulomb Repulsion',
        instruction: 'Lower Plasma Temperature to 55 MK and watch the Deuterium and Tritium nuclei approach.',
        highlight: 'Like positive charges repel — nuclei bounce apart without fusing.',
      },
      {
        title: 'Cross the Ignition Threshold',
        instruction: 'Raise Temperature above 120 MK and Density to 2.0 ×10²⁰ m⁻³.',
        highlight: 'Nuclei fuse with a +17.6 MeV flash, emitting Helium-4 and a high-speed 14.1 MeV neutron.',
      },
      {
        title: 'Inspect the Reactivity Curve',
        instruction: 'Open Formula Lab to see how temperature and quadratic density n² drive Lawson ratio.',
        highlight: 'Note why tokamaks target ~150 MK where D–T cross-section peaks.',
      },
    ],
    keywords: ['fusion', 'nuclear', 'deuterium', 'tritium', 'plasma', 'atom', 'energy', 'sun'],
    formulas: [
      {
        step: 1,
        title: 'Overcome Coulomb Repulsion',
        formula: 'E_k = (3/2) k_B T  ≳  100 MK',
        explanation: 'Positively charged Deuterium (²H) and Tritium (³H) nuclei need extreme thermal speed to fuse.',
      },
      {
        step: 2,
        title: 'D–T Fusion Reaction',
        formula: '²H + ³H → ⁴He (3.5 MeV) + n (14.1 MeV)',
        explanation: 'Strong nuclear force binds nucleons into Helium-4, ejecting a fast neutron and 17.6 MeV of energy.',
      },
      {
        step: 3,
        title: 'Mass–Energy Equivalence & Lawson',
        formula: 'ΔE = Δm · c²   |   n · T · τ_E ≥ Threshold',
        explanation: 'High plasma temperature and density satisfy the Lawson criterion for sustained ignition.',
      },
    ],
    quiz: {
      question: 'In a Deuterium–Tritium (D–T) fusion reaction, what particles are produced alongside 17.6 MeV of energy?',
      options: ['Two protons and an electron', 'A Helium-4 nucleus and a high-energy neutron', 'Uranium-235 and gamma rays', 'Carbon-12 and a positron'],
      correctIndex: 1,
      explanation: '²H + ³H yields one ⁴He alpha particle (3.5 MeV) plus one fast neutron (14.1 MeV).',
    },
  },

  lens: {
    id: 'lens',
    title: 'Thin Lens Formula & Ray Optics',
    shortTitle: 'Lens Formula',
    subtitle: 'Geometric Optics • 1/f = 1/v − 1/u',
    subject: 'PHYS',
    category: 'Physics',
    difficulty: 'Intermediate',
    shortIntro:
      'Trace the three principal light rays through a convex lens and watch real inverted images flip into virtual magnified images.',
    simpleExplanation:
      'A curved convex lens bends incoming rays inward toward a focal point. Where those bent rays meet determines whether you see an upside-down projection on a screen or an upright magnifying-glass view.',
    detailedExplanation:
      'Using the Cartesian sign convention (light travels left-to-right, object at u < 0, convex focal length f > 0), the thin lens equation 1/f = 1/v − 1/u yields image distance v and lateral magnification m = v/u. For |u| > f, v > 0 (real, inverted); for |u| < f, v < 0 (virtual, upright, magnified).',
    principles: [
      'Parallel rays refract through F₂; rays through optical center continue straight; rays through F₁ emerge parallel.',
      'Real images (v > 0) can be projected onto a screen; virtual images (v < 0) form behind dashed ray extensions.',
      'At |u| = 2f, image forms symmetrically at v = +2f with magnification m = −1.',
    ],
    variables: [
      { symbol: 'f', name: 'Focal Length', unit: 'cm', meaning: 'Distance from lens center to focal points F₁, F₂.' },
      { symbol: 'u', name: 'Object Distance', unit: 'cm', meaning: 'Negative Cartesian coordinate of object on left side.' },
      { symbol: 'v', name: 'Image Distance', unit: 'cm', meaning: 'Positive for real images on right; negative for virtual.' },
      { symbol: 'm', name: 'Magnification', unit: '×', meaning: 'Ratio hᵢ/h₀ = v/u (sign indicates upright vs inverted).' },
    ],
    workedExample: {
      problem: 'A convex lens has f = +10 cm and an object sits 22 cm to its left (u = −22 cm). Locate the image.',
      steps: [
        '1/v = 1/f + 1/u = 1/10 − 1/22 = 12/220 = 0.0545 cm⁻¹',
        'v = 220 / 12 = +18.33 cm (real image on the right side)',
        'm = v / u = 18.33 / (−22) = −0.83× (inverted and slightly reduced)',
      ],
      result: 'v = +18.3 cm, m = −0.83× (Real & Inverted)',
    },
    applications: [
      'Smartphone & DSLR camera autofocus lenses adjusting v to hit the CMOS sensor',
      'Corrective eyeglasses for hyperopia (farsightedness)',
      'Compound microscopes, refracting telescopes, and cinema projectors',
    ],
    misconceptions: [
      {
        myth: 'Covering half of a lens cuts half of the image away.',
        reality: 'Every point of the object sends rays through the entire lens — covering half only dims the image, the full image still forms.',
      },
      {
        myth: 'Convex lenses only produce inverted images.',
        reality: 'Place an object closer than F₁ (|u| < f) and a convex lens forms an upright, magnified virtual image.',
      },
    ],
    guidedSteps: [
      {
        title: 'Explore a Real Inverted Image (|u| > 2f)',
        instruction: 'Set f = 10 cm and u = −25 cm; follow the cyan, violet, and amber rays.',
        highlight: 'All three refracted rays converge at a single inverted image tip on the right.',
      },
      {
        title: 'Hit the Focal Singularity (|u| = f)',
        instruction: 'Drag Object Distance to −10 cm (matching f = 10 cm).',
        highlight: 'Refracted rays become strictly parallel — image distance approaches ∞.',
      },
      {
        title: 'Switch Into Magnifying Glass Mode (|u| < f)',
        instruction: 'Slide Object Distance to −6 cm.',
        highlight: 'Dashed backward extensions intersect on the left to form a large upright virtual image!',
      },
    ],
    keywords: ['lens', 'optics', 'focal', 'convex', 'refraction', 'ray', 'image', 'mirror'],
    formulas: [
      {
        step: 1,
        title: 'Cartesian Thin Lens Equation',
        formula: '1 / f = 1 / v − 1 / u   (u < 0)',
        explanation: 'With object on the left (u < 0) and convex lens (f > 0), solve 1/v = 1/f + 1/u for image distance v.',
      },
      {
        step: 2,
        title: 'Three Principal Rays',
        formula: 'Parallel → F₂  |  Center → Straight  |  F₁ → Parallel',
        explanation: 'Where the refracted rays (or their backward extensions) intersect locates the image tip.',
      },
      {
        step: 3,
        title: 'Linear Magnification',
        formula: 'm = hᵢ / h₀ = v / u',
        explanation: 'Negative m means an inverted real image (u < −f); positive m means an upright virtual image (|u| < f).',
      },
    ],
    quiz: {
      question: 'For a converging convex lens (f > 0), what kind of image forms when an object is placed INSIDE the focal length (|u| < f)?',
      options: ['Real and inverted', 'Virtual, upright, and magnified', 'Real and reduced', 'No light passes through the lens'],
      correctIndex: 1,
      explanation: 'When |u| < f, refracted rays diverge on the right and trace back to form an upright, magnified virtual image (v < 0).',
    },
  },

  wave: {
    id: 'wave',
    title: 'Wave Interference & Superposition',
    shortTitle: 'Wave Interference',
    subtitle: 'Waves & Optics • Dual-Wave Sum',
    subject: 'PHYS',
    category: 'Physics',
    difficulty: 'Beginner',
    shortIntro:
      'Combine two coherent sine waves with adjustable phase difference and frequency to see constructive reinforcement and total destructive cancellation.',
    simpleExplanation:
      'When two ripples cross in a pond, their heights simply add up. Line up crest with crest and you get a double-tall wave; line up crest with trough and the water goes completely flat.',
    detailedExplanation:
      'For two coherent harmonic waves y₁ = A sin(kx − ωt) and y₂ = A sin(kx − ωt + Δφ), the trigonometric sum-to-product identity gives y₁ + y₂ = 2A cos(Δφ/2) sin(kx − ωt + Δφ/2). Thus resultant amplitude depends solely on phase shift Δφ.',
    principles: [
      'Superposition: linear waves pass through each other and add algebraically without altering each other afterward.',
      'Constructive interference occurs at Δφ = 0°, 360°, … (amplitude = 2A).',
      'Destructive interference occurs at Δφ = 180° (amplitude = 0).',
    ],
    variables: [
      { symbol: 'Δφ', name: 'Phase Difference', unit: 'deg (°)', meaning: 'Relative angular offset between wave 1 and wave 2.' },
      { symbol: 'f', name: 'Frequency', unit: 'Hz', meaning: 'Number of wave oscillations per second.' },
      { symbol: 'A_res', name: 'Resultant Amp', unit: 'A', meaning: 'Net peak height 2A|cos(Δφ/2)|.' },
    ],
    workedExample: {
      problem: 'Two coherent waves of amplitude A = 1.0 overlap at phase difference Δφ = 60°. Find the resultant amplitude.',
      steps: [
        'Half-phase angle: Δφ / 2 = 60° / 2 = 30°',
        'cos(30°) = 0.866',
        'A_res = 2 × 1.0 × 0.866 = 1.73 A (strong partial/constructive reinforcement)',
      ],
      result: 'A_res = 1.73 A',
    },
    applications: [
      'Active noise-canceling headphones generating 180° anti-phase sound waves',
      'LIGO gravitational-wave laser interferometers measuring sub-proton shifts',
      'Anti-reflective optical coatings on glasses and solar panels',
    ],
    misconceptions: [
      {
        myth: 'Destructive interference destroys energy permanently.',
        reality: 'Energy is conserved — destructive dark zones are always paired with brighter constructive zones elsewhere in space.',
      },
      {
        myth: 'Waves bounce off each other when they collide.',
        reality: 'Linear waves pass right through one another unchanged after temporarily summing in the overlap region.',
      },
    ],
    guidedSteps: [
      {
        title: 'Lock In Constructive Interference (0°)',
        instruction: 'Drag Phase Difference to 0° so Wave 1 and Wave 2 align perfectly.',
        highlight: 'Resultant amplitude doubles to 2.00 A in glowing cyan.',
      },
      {
        title: 'Achieve Total Cancellation (180°)',
        instruction: 'Slide Phase Difference to 180°.',
        highlight: 'Crests meet troughs — the resultant red line flattens completely to 0.00 A!',
      },
      {
        title: 'Explore Frequency & Wavelength',
        instruction: 'Increase Wave Frequency from 1.0 Hz to 3.0 Hz.',
        highlight: 'Higher frequency packs more wave crests into the same frame while preserving phase ratio.',
      },
    ],
    keywords: ['wave', 'interference', 'superposition', 'slit', 'frequency', 'amplitude'],
    formulas: [
      {
        step: 1,
        title: 'Principle of Superposition',
        formula: 'y(x, t) = y₁(x, t) + y₂(x, t)',
        explanation: 'At every point in space, the net displacement is the algebraic sum of the individual waves.',
      },
      {
        step: 2,
        title: 'Resultant Amplitude',
        formula: 'A_res = 2A · |cos(Δφ / 2)|',
        explanation: 'Phase difference Δφ controls whether crests reinforce or cancel each other.',
      },
      {
        step: 3,
        title: 'Constructive vs. Destructive',
        formula: 'Δφ = 0° → 2A (Max)   |   Δφ = 180° → 0 (Cancel)',
        explanation: 'In-phase waves double amplitude; half-cycle out-of-phase waves cancel completely.',
      },
    ],
    quiz: {
      question: 'Two identical waves of amplitude A overlap with a phase difference of Δφ = 180° (π radians). What is the resultant amplitude?',
      options: ['0 (complete destructive interference)', 'A / 2', 'A', '2A (constructive interference)'],
      correctIndex: 0,
      explanation: 'Since cos(180° / 2) = cos(90°) = 0, crests align with troughs and the resultant wave cancels to zero.',
    },
  },

  pendulum: {
    id: 'pendulum',
    title: 'Pendulum Energy Conservation',
    shortTitle: 'Pendulum Energy',
    subtitle: 'SHM Mechanics • KE ↔ PE Exchange',
    subject: 'PHYS',
    category: 'Physics',
    difficulty: 'Beginner',
    shortIntro:
      'Watch a swinging pendulum continuously trade Gravitational Potential Energy for Kinetic Energy while total mechanical energy stays conserved.',
    simpleExplanation:
      'At the top of each swing the bob pauses with stored height energy (PE). As it swoops through the bottom it moves fastest (all KE), then climbs back up — never losing total energy in an ideal swing.',
    detailedExplanation:
      'In small-angle simple harmonic motion, angular frequency ω = √(g/L) gives period T = 2π√(L/g). Instantaneous height h = L(1 − cos θ) fixes potential energy PE = mgh, while conservation of mechanical energy ensures KE(t) = E_total − PE(t) at every instant.',
    principles: [
      'Total mechanical energy KE + PE stays strictly constant in the absence of drag.',
      'Period T = 2π√(L/g) depends on string length L and gravity g — never on bob mass.',
      'Speed and KE peak at equilibrium (θ = 0°); height and PE peak at turning points (±θ_max).',
    ],
    variables: [
      { symbol: 'L', name: 'String Length', unit: 'm', meaning: 'Pivot-to-bob radius controlling oscillation period.' },
      { symbol: 'g', name: 'Gravity', unit: 'm/s²', meaning: 'Restoring gravitational field strength.' },
      { symbol: 'T', name: 'Period', unit: 's', meaning: 'Time for one complete back-and-forth cycle.' },
    ],
    workedExample: {
      problem: 'Find the period and total energy of a 1 kg pendulum with L = 1.4 m on Earth (g = 9.81 m/s²), released at 42°.',
      steps: [
        'T = 2π √(1.4 / 9.81) = 2π × 0.3778 = 2.37 s',
        'Max vertical rise h_max = 1.4 × (1 − cos 42°) = 0.360 m',
        'E_total = mgh_max = 1 × 9.81 × 0.360 = 3.53 J (shared continuously between KE and PE)',
      ],
      result: 'T = 2.37 s, E_total = 3.53 J',
    },
    applications: [
      'Precision mechanical grandfather clocks & metronomes',
      'Seismometers measuring ground motion via suspended inertial masses',
      'Foucault pendulums demonstrating Earth’s rotation',
    ],
    misconceptions: [
      {
        myth: 'A heavier pendulum bob swings faster.',
        reality: 'Mass cancels out of gravitational torque and rotational inertia — heavy and light bobs swing in sync.',
      },
      {
        myth: 'Acceleration is zero at the turning points because velocity is zero.',
        reality: 'Restoring tangential acceleration is actually MAXIMUM at the extreme turning points!',
      },
    ],
    guidedSteps: [
      {
        title: 'Watch the Live KE ↔ PE Bar Exchange',
        instruction: 'Use the 0.5× slow-motion speed control to track the cyan KE bar and violet PE bar.',
        highlight: 'Notice KE + PE always adds up precisely to the green E_total ceiling line.',
      },
      {
        title: 'Test Moon Gravity (1.62 m/s²)',
        instruction: 'Slide Gravity down to 1.62 m/s² (Moon).',
        highlight: 'The pendulum swings ~2.45× slower because restoring gravity is 6× weaker.',
      },
      {
        title: 'Lengthen the Rod',
        instruction: 'Increase String Length L from 0.6 m to 2.4 m.',
        highlight: 'Quadrupling L doubles the period T because T ∝ √L.',
      },
    ],
    keywords: ['pendulum', 'oscillation', 'shm', 'harmonic', 'kinetic', 'potential', 'gravity'],
    formulas: [
      {
        step: 1,
        title: 'Period of a Simple Pendulum',
        formula: 'T = 2π √(L / g)',
        explanation: 'Oscillation period depends on string length L and gravity g — not on the bob mass.',
      },
      {
        step: 2,
        title: 'Potential vs. Kinetic Energy',
        formula: 'PE = mgL(1 − cos θ)   |   KE = ½ m v²',
        explanation: 'PE peaks at the turning points; KE peaks at the lowest point where speed is greatest.',
      },
      {
        step: 3,
        title: 'Mechanical Energy Conservation',
        formula: 'E_total = KE(t) + PE(t) = Constant',
        explanation: 'Without friction, total mechanical energy stays strictly constant as KE and PE trade places.',
      },
    ],
    quiz: {
      question: 'At the exact lowest point of a frictionless pendulum swing, how is its mechanical energy distributed?',
      options: ['100% Potential Energy, 0% Kinetic Energy', '50% Potential Energy, 50% Kinetic Energy', '100% Kinetic Energy, 0% Potential Energy', 'Both energies drop to zero'],
      correctIndex: 2,
      explanation: 'At θ = 0°, height h = 0 so PE = 0, and all mechanical energy is converted into maximum kinetic energy.',
    },
  },

  sorting: {
    id: 'sorting',
    title: 'Sorting Race: Bubble vs. Quick Sort',
    shortTitle: 'Sorting Race',
    subtitle: 'Algorithms • O(n²) vs O(n log n)',
    subject: 'CS',
    category: 'Computer Science',
    difficulty: 'Intermediate',
    shortIntro:
      'Compare quadratic O(n²) Bubble Sort head-to-head against divide-and-conquer O(n log n) Quick Sort with live comparison counters.',
    simpleExplanation:
      'Bubble Sort nudges out-of-order neighbors one tiny step at a time. Quick Sort picks a pivot value, throws smaller bars left and taller bars right, and conquers both halves rapidly.',
    detailedExplanation:
      'Bubble Sort performs up to n(n−1)/2 adjacent comparisons and swaps — O(n²). Quick Sort partitions the array around a pivot in O(n) time and recurses on two smaller subarrays, achieving T(n) = 2T(n/2) + O(n) = O(n log n) average-case efficiency.',
    principles: [
      'Divide-and-conquer partitioning eliminates unnecessary long-range comparisons.',
      'Asymmetric growth: O(n log n) dominates O(n²) dramatically as dataset size n increases.',
      'Pivot selection matters: randomized or median-of-three pivots prevent Quick Sort’s O(n²) worst case.',
    ],
    variables: [
      { symbol: 'n', name: 'Array Size', unit: 'elements', meaning: 'Number of unsorted values.' },
      { symbol: 'Cmp', name: 'Comparisons', unit: 'ops', meaning: 'Total pairwise comparisons executed so far.' },
      { symbol: 'pivot', name: 'Partition Key', unit: 'value', meaning: 'Reference element dividing smaller vs larger subsets.' },
    ],
    workedExample: {
      problem: 'Compare expected comparison counts for Bubble Sort vs Quick Sort on n = 100 items.',
      steps: [
        'Bubble Sort ≈ n(n−1)/2 = 100 × 99 / 2 = 4,950 comparisons',
        'Quick Sort ≈ n·log₂(n) = 100 × 6.64 ≈ 664 comparisons',
        'Quick Sort finishes ~7.5× faster at n = 100 (and ~50× faster at n = 1,000!)',
      ],
      result: 'Bubble ≈ 4,950 ops vs Quick ≈ 664 ops',
    },
    applications: [
      'Standard library sorting engines (Timsort, Introsort, pdqsort) in C++, Java, and Python',
      'Database ORDER BY query optimization and leaderboard ranking',
      'Computer graphics depth-sorting and computational geometry sweeps',
    ],
    misconceptions: [
      {
        myth: 'Quick Sort is always O(n log n) in every input order.',
        reality: 'Poor pivot choice on already-sorted arrays degrades naive Quick Sort to O(n²); randomized pivots fix this.',
      },
      {
        myth: 'Bubble Sort is always slower even on tiny 3-item arrays.',
        reality: 'On tiny or nearly sorted arrays, simple O(n²) algorithms like Insertion Sort have lower overhead than recursion.',
      },
    ],
    guidedSteps: [
      {
        title: 'Watch Quick Sort Pull Ahead',
        instruction: 'Press Reset and observe both panels race on the exact same 14-bar dataset.',
        highlight: 'Quick Sort turns solid emerald green first with far fewer comparisons.',
      },
      {
        title: 'Slow Down to Watch Partition Swaps',
        instruction: 'Lower Race Playback Speed to 0.5× to watch amber swap highlights closely.',
        highlight: 'Notice Bubble Sort creeps neighbor-by-neighbor while Quick Sort leaps across the array.',
      },
      {
        title: 'Test Large Datasets in Formula Lab',
        instruction: 'Open Formula Lab and slide n up to 100 items.',
        highlight: 'Observe the dramatic divergence between the violet O(n²) and cyan O(n log n) curves.',
      },
    ],
    keywords: ['sort', 'bubble', 'quick', 'merge', 'sorting', 'complexity'],
    formulas: [
      {
        step: 1,
        title: 'Bubble Sort Adjacent Swaps',
        formula: 'T_bubble(n) = O(n²)   |   ~n(n−1)/2 compares',
        explanation: 'Repeatedly walks the list swapping adjacent out-of-order neighbors until sorted.',
      },
      {
        step: 2,
        title: 'Quick Sort Divide & Conquer',
        formula: 'T_quick(n) = 2T(n/2) + O(n)',
        explanation: 'Partitions elements around a pivot into smaller-left and larger-right subarrays recursively.',
      },
      {
        step: 3,
        title: 'Asymptotic Efficiency Gap',
        formula: 'Average Quick Sort = O(n log n) ≪ O(n²)',
        explanation: 'As array size grows, Quick Sort completes in a fraction of Bubble Sort’s comparisons.',
      },
    ],
    quiz: {
      question: 'What is the average-case time complexity of Quick Sort compared to Bubble Sort?',
      options: ['Quick Sort is O(n²), Bubble Sort is O(log n)', 'Quick Sort is O(n log n), Bubble Sort is O(n²)', 'Both are strictly O(n)', 'Quick Sort is O(2ⁿ), Bubble Sort is O(n log n)'],
      correctIndex: 1,
      explanation: 'Quick Sort partitions recursively in O(n log n) on average, far outpacing Bubble Sort’s quadratic O(n²) loops.',
    },
  },
};

export const ALL_SIMULATIONS: SimulationMeta[] = [
  SIMULATION_CATALOG.projectile,
  SIMULATION_CATALOG.riemann,
  SIMULATION_CATALOG.search,
  SIMULATION_CATALOG.fusion,
  SIMULATION_CATALOG.lens,
  SIMULATION_CATALOG.wave,
  SIMULATION_CATALOG.pendulum,
  SIMULATION_CATALOG.sorting,
];

export const QUICK_DEMO_IDS: SimulationId[] = ['projectile', 'riemann', 'search'];

export const SUGGESTION_PILLS: Array<{ label: string; id: SimulationId }> = [
  { label: 'Nuclear Fusion', id: 'fusion' },
  { label: 'Lens Formula', id: 'lens' },
  { label: 'Wave Interference', id: 'wave' },
  { label: 'Pendulum Energy', id: 'pendulum' },
  { label: 'Sorting Race', id: 'sorting' },
];

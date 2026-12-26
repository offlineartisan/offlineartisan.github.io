/**
 * The Zokkos article: benchmarks, film and explanation for each library.
 *
 * Times are the pinned single-core medians in `ECOSYSTEM_LEDGER.md`. Ratios
 * are not stored: the page works them out from the times it shows.
 */

export interface Kernel {
  name: string;
  /** What one unit of work is: "ns per {per}". */
  per: string;
  /** Nanoseconds. Absent when there is no C++ to compare with. */
  cpp?: number;
  rattle?: number;
  /** A pair is the fastest and slowest of repeated runs. */
  zokkos: number | readonly [number, number];
}

export interface Gift {
  id: string;
  name: string;
  /** What the library is for, in a few words. */
  what: string;
  kernels: readonly Kernel[];
  film: {youtube: string; title: string};
  /** The explanation under the film, one string per paragraph. */
  explained: readonly string[];
}

export const INTRO: readonly string[] = [
  'Kokkos is the C++ layer under a lot of national lab simulation code. Zokkos isn\'t just another x to y rewrite tho.',
];

export const SCOPE = {
  heading: 'What is proved, and what was timed',
  items: [
    {
      label: 'The proofs cover Rattle',
      text: 'They apply to the Rattle kernels on x86-64 Linux, and they use no axioms. Zokkos itself is tested, not proved. Its results are checked against reference results and, for ten of the thirteen, against the C++ and the proved Rattle kernels side by side.',
    },
    {
      label: 'We tried to break them',
      text: 'In every library we planted a bug, such as a flipped sign or an error bound made slightly too tight. The proof failed each time, as it should.',
    },
    {
      label: 'One core, one loop',
      text: 'Times are medians on one core of a Ryzen 9 7900X3D. The C++ column is GCC 16.2.1 at -O3 for that CPU, without fast-math. For the twelve libraries around Kokkos, it is their loop rebuilt in a small test program. Each × is worked out from the rounded times shown, so its last digit can differ from the film. A loop that runs 4× faster does not make a whole simulation 4× faster.',
    },
    {
      label: 'Different vector widths',
      text: 'The Rattle kernels use 256-bit AVX2. Zokkos and the C++ can both use 512-bit AVX-512.',
    },
    {
      label: 'Not upstream yet',
      text: 'None of this has been sent to the projects, and the Zokkos source is not public yet.',
    },
    {
      label: 'Made with agents',
      text: 'AI agents did the porting, the proofs and the films. The narrator is a synthetic voice.',
    },
  ],
} as const;

export const GIFTS: readonly Gift[] = [
  {
    id: 'kokkos',
    name: 'Kokkos',
    what: 'Portable parallel C++',
    kernels: [
      {name: 'exp, 32-bit', per: 'element', cpp: 2.66, rattle: 0.223, zokkos: 0.134},
      {name: 'tanh, 32-bit', per: 'element', cpp: 3.53, rattle: 0.498, zokkos: 0.136},
      {name: 'hypot, 32-bit', per: 'element', cpp: 2.7, rattle: 0.219, zokkos: 0.093},
      {name: 'log, 32-bit', per: 'element', cpp: 2.52, rattle: 0.268, zokkos: 0.135},
      {name: 'exp, 64-bit', per: 'element', cpp: 6.76, rattle: 0.817, zokkos: 0.466},
      {name: 'tanh, 64-bit', per: 'element', cpp: 11.71, rattle: 1.661, zokkos: 1.204},
      {name: 'hypot, 64-bit', per: 'element', cpp: 9.45, rattle: 0.707, zokkos: 0.4},
      {name: 'log, 64-bit', per: 'element', cpp: 5.52, rattle: 1.398, zokkos: 0.822},
      {name: 'Sum', per: 'element', cpp: 0.245, rattle: 0.055, zokkos: 0.052},
      {name: 'Exclusive scan', per: 'element', cpp: 0.427, rattle: 0.217, zokkos: 0.133},
      {name: 'Inclusive scan', per: 'element', cpp: 0.425, rattle: 0.196, zokkos: 0.12},
      {name: 'XorShift64 random', per: 'element', cpp: 1.53, rattle: 0.375, zokkos: 0.207},
    ],
    film: {
      youtube: 'oPJ8XCbZoTY',
      title: 'Zokkos & Kokkos Core: SIMD Math, Scan, Reduce & PRNG',
    },
    explained: [
      'Without Intel’s math library, Kokkos works out exp, tanh, hypot and log one number at a time. Zokkos does sixteen floats or eight doubles at once. It keeps small lookup tables in registers, and for hypot it refines a fast square-root estimate instead of waiting for the hardware square root.',
      'Speed was the easy part. A fast tanh can be accurate to the last digit and still step down when its input goes up, which breaks code that relies on the order. So we ran 32-bit exp, tanh and log on all 4.3 billion possible inputs. No result was off by more than one ULP (the gap between neighboring floats), and none stepped the wrong way. The C++ patch in the film passed the same checks on 1.2 billion 64-bit inputs.',
      'The random generator looks impossible to split up, because each number depends on the one before. But its update is linear, so a precomputed matrix can jump ahead. Zokkos starts 32 streams at the right places and produces the same sequence, bit for bit.',
    ],
  },
  {
    id: 'kokkos-kernels',
    name: 'Kokkos Kernels',
    what: 'Sparse and dense linear algebra',
    kernels: [
      {name: 'Sparse matrix × vector', per: 'nonzero', cpp: 0.309, rattle: 0.315, zokkos: [0.325, 0.37]},
      {name: 'Batched 8×8 multiply', per: 'matrix', cpp: 111.43, rattle: 26.57, zokkos: 25.02},
      {name: 'Dot product', per: 'element', cpp: 0.614, rattle: 0.132, zokkos: 0.116},
      {name: 'axpby', per: 'element', cpp: 0.15, rattle: 0.15, zokkos: 0.177},
    ],
    film: {
      youtube: 'NcVsN2ga4OU',
      title: 'Kokkos Kernels in Rattle & Zokkos: CSR SpMV, Batched GEMM & BLAS1',
    },
    explained: [
      'The small matrix multiply is the win here. The C++ splits each 8×8 matrix into 4×4 tiles. Ours holds a whole tile in registers until it is finished, so nothing spills back to memory halfway.',
      'The dot product was slow because every addition waited for the last one. Four separate running totals remove the wait. The proof shows that four totals and one total give the same answer in exact arithmetic, and Rattle’s measured rounding error is 33× smaller than the one-at-a-time version’s.',
      'The other two did not improve. GCC already handles axpby well, and sparse multiply spends its time chasing scattered indexes. The answers match the C++ bit for bit, but Zokkos is a little slower on both.',
    ],
  },
  {
    id: 'trilinos',
    name: 'Trilinos',
    what: 'Multiphysics solvers',
    kernels: [
      {name: 'Derivative multiply', per: 'element', cpp: 3.26, rattle: 2.94, zokkos: 2.76},
      {name: 'Derivative exp', per: 'element', cpp: 5.07, rattle: 2.372, zokkos: 2.03},
      {name: '3×3 Jacobian inverse', per: 'cell', cpp: 4.59, rattle: 4.06, zokkos: 3.06},
      {name: 'Four-column dot', per: 'row', cpp: 2.36, rattle: 0.54, zokkos: 0.471},
      {name: 'Four-column update', per: 'row', cpp: 0.945, rattle: 0.549, zokkos: 0.61},
    ],
    film: {
      youtube: 'CxMStFopRn8',
      title: 'Trilinos in Rattle & Zokkos: Sacado FAD, 3x3 Jacobian & Tpetra',
    },
    explained: [
      'Sacado, the automatic differentiation part of Trilinos, carries eight derivatives along with every value. Stored side by side, they scatter the reads. We group the same derivative from eight elements together, so one register holds eight useful numbers.',
      'The Jacobian inverse maps each mesh cell to a reference shape. The proof shows in exact arithmetic that the matrix times its computed inverse is the identity. The measured error was at most 6.7e-16.',
      'The four-column dot product has the biggest gain, for the same reason as in Kokkos Kernels: several running totals instead of one.',
    ],
  },
  {
    id: 'ekat',
    name: 'EKAT',
    what: 'Climate model building blocks',
    kernels: [
      {name: 'Tridiagonal solve', per: 'element', cpp: 0.711, rattle: 0.709, zokkos: 0.625},
      {name: 'Vapor pressure', per: 'element', cpp: 18.15, rattle: 5.734, zokkos: 2.895},
    ],
    film: {
      youtube: 'kQ92JJsszEM',
      title: 'EKAT & SCREAM in Rattle & Zokkos: Tridiagonal Solve & Murphy-Koop SVP',
    },
    explained: [
      'EKAT supports the atmosphere in E3SM, the US Department of Energy’s climate model. Mixing air vertically means solving a small system for each column of sky. The test has 4,096 columns of 72 layers. Neighboring columns sit next to each other in memory, so several can be solved in one sweep.',
      'Cloud physics needs the saturation vapor pressure of water, which says how much vapor the air can hold. The formula chains a log, a tanh and an exp, and the shipped code hands each one to the scalar math library. We do all three in registers without leaving the loop.',
      'Zokkos is not the fastest one here. The film also shows our C++ patch for Kokkos, which reached 2.45 ns.',
    ],
  },
  {
    id: 'arborx',
    name: 'ArborX',
    what: 'Spatial search',
    kernels: [
      {name: 'Morton code, 32-bit', per: 'point', cpp: 0.355, rattle: 0.36, zokkos: 0.296},
      {name: 'Morton code, 64-bit', per: 'point', cpp: 0.819, rattle: 0.843, zokkos: 0.62},
      {name: 'Point to box distance', per: 'point', cpp: 2.18, rattle: 0.449, zokkos: 0.444},
    ],
    film: {
      youtube: '_E2_XAtxthI',
      title: 'ArborX in Rattle & Zokkos: 3D Morton Codes & Point-Box Distance',
    },
    explained: [
      'ArborX answers questions like “what is near this point?” by building a tree of boxes. To build it, each 3D point gets a Morton code: the bits of x, y and z woven into one number, so points that are close in space tend to be close in the list.',
      'To search it, you need the distance from a point to a box. Clamp the point to the box, subtract, square, add, and take the root. None of that needs a branch, so it runs sixteen points at a time. All three versions give identical bits.',
    ],
  },
  {
    id: 'cabana',
    name: 'Cabana',
    what: 'Particle simulation',
    kernels: [
      {name: '3D cell index', per: 'particle', cpp: 1.541, rattle: 1.039, zokkos: 0.34},
      {name: 'Particle packing', per: 'particle', cpp: 0.437, rattle: 0.395, zokkos: 0.376},
      {name: 'Neighbor cutoff', per: 'pair', cpp: 0.469, rattle: 0.427, zokkos: 0.418},
    ],
    film: {
      youtube: '2JWeBaFkZGY',
      title: 'Cabana in Rattle & Zokkos: 3D Cell Hashing, AoSoA Pack & Verlet Mask',
    },
    explained: [
      'Particle codes sort everything into grid cells first, so each particle only looks at its neighbors. Turning a position into a cell number means converting a float to an integer, and that conversion can fail on bad input.',
      'The proved version never converts. It rounds down, clamps to the grid, then adds 2⁵². At that size a double has no room left for fractions, so its low bits are the integer. You just read them out.',
      'GCC already does well on packing and the neighbor test, so Zokkos gains only 16 and 12 percent there. All three match the C++ bit for bit.',
    ],
  },
  {
    id: 'parthenon',
    name: 'Parthenon',
    what: 'Adaptive mesh astrophysics',
    kernels: [
      {name: 'Van Leer slopes', per: 'cell', cpp: 0.47, rattle: 0.454, zokkos: 0.36},
      {name: '3D restriction', per: 'coarse cell', cpp: 0.709, rattle: 0.594, zokkos: 0.575},
      {name: 'HLL flux', per: 'face', cpp: 7.014, rattle: 1.682, zokkos: 1.552},
    ],
    film: {
      youtube: 'wVrYW4AAHhQ',
      title: 'Parthenon AMR in Rattle & Zokkos: Van Leer PLM, 3D Restrict & HLL Flux',
    },
    explained: [
      'Parthenon puts small cells where something is happening and big ones where nothing is. Near a shock, guessing the value at a cell’s edge can overshoot and invent a peak. The Van Leer limiter prevents that, and here it is proved: no new highs or lows, in exact arithmetic.',
      'Restriction averages eight small cells into one big one. The proof says the average stays between the smallest and largest of the eight.',
      'The flux between two cells depends on which way the waves are moving. The C++ takes a branch for each case. Ours computes every case and picks the right one, which lets several faces run at once.',
    ],
  },
  {
    id: 'mfem',
    name: 'MFEM',
    what: 'High-order finite elements',
    kernels: [
      {name: '3D mass operator', per: 'element', cpp: 83.63, rattle: 94.34, zokkos: 60.46},
      {name: '3D diffusion operator', per: 'element', cpp: 252.84, rattle: 308.59, zokkos: 169.56},
      {name: 'axpy', per: 'value', cpp: 0.184, rattle: 0.163, zokkos: 0.132},
      {name: 'Dot product', per: 'value', cpp: 0.587, rattle: 0.128, zokkos: 0.117},
    ],
    film: {
      youtube: 'OR_JO96Xuh4',
      title: 'MFEM Matrix-Free FEM in Rattle & Zokkos: Q3 Mass, Diffusion & BLAS',
    },
    explained: [
      'A finite element solver can store a giant matrix, or it can work out the matrix’s effect as it goes. MFEM does the second. Each cubic element has 64 unknowns, and the work is a sweep along x, then y, then z, a scaling step, and the same sweeps back.',
      'For diffusion, Zokkos keeps each slice in registers through the scaling step instead of writing it out. The proved Rattle versions use registers half as wide and are slower than the C++ on both operators. The film’s 2.86× for Rattle is measured against its own scalar version, not against MFEM.',
      'The proof covers all six stages, element by element: the vector code gives exactly the same floating-point result as the plain loop.',
    ],
  },
  {
    id: 'dealii',
    name: 'deal.II',
    what: 'Adaptive finite elements',
    kernels: [
      {name: '1D sweep', per: 'line', cpp: 1.223, rattle: 0.912, zokkos: 1.348},
      {name: '3D mass operator', per: 'element', cpp: 105.86, rattle: 66.59, zokkos: 56.06},
      {name: 'Update and dot', per: 'value', cpp: 0.782, rattle: 0.193, zokkos: 0.16},
    ],
    film: {
      youtube: 'kiBe2A9Q1Oo',
      title: 'deal.II Matrix-Free FEM in Rattle & Zokkos: Even-Odd Q3 Tensor Products',
    },
    explained: [
      'There is a TODO in the deal.II source: “for now only the general variant is implemented”. The even-odd variant is on the list and not written, so we wrote it.',
      'The four points of a cubic element mirror each other. Add and subtract the mirrored pairs first, and a 4×4 multiply becomes two 2×2 ones: 8 multiplications instead of 16. The proof shows both routes give the same answer in exact arithmetic.',
      'The trick pays off in 3D. On a single 1D sweep the plain version was still faster, so that is what the table shows, and there Zokkos loses to the C++. The last row merges two loops: updating a vector and then taking its dot product reads memory twice, and doing both together reads it once.',
    ],
  },
  {
    id: 'molecular-dynamics',
    name: 'Molecular dynamics',
    what: 'Atoms pushing on atoms',
    kernels: [
      {name: 'Lennard-Jones forces', per: 'pair', zokkos: 2.106},
      {name: 'Full time step', per: 'atom', zokkos: 165.4},
    ],
    film: {
      youtube: 'ZV2fOwsZZx8',
      title: 'Molecular Dynamics in Rattle & Zokkos: Lennard-Jones 12-6 & Verlet',
    },
    explained: [
      'Two atoms repel up close, attract a little farther out, and ignore each other past a cutoff. Add up that force for every nearby pair, nudge every atom, and repeat. This is the inner loop of codes like LAMMPS.',
      'Zokkos’s version is clean-room, written from the Allen and Tildesley textbook, so there is no C++ column. On a 256-atom crystal the forces cancel to within 6e-15, and total energy drifts by 6.8e-8.',
      'The Rattle proof covers Newton’s third law: the force on one atom is exactly the opposite of the force on the other. The film’s 2.14× compares the vector Rattle kernel with the scalar one. It is not a speedup over LAMMPS.',
    ],
  },
  {
    id: 'rarefied-gas',
    name: 'Rarefied gas',
    what: 'Gas too thin to act like a fluid',
    kernels: [
      {name: 'Elastic collisions', per: 'pair', zokkos: 9.84},
      {name: 'Move and bounce', per: 'particle', zokkos: 5.79},
    ],
    film: {
      youtube: '9ZzPfQZJD50',
      title: 'Rarefied Gas DSMC in Rattle & Zokkos: VHS Collisions & Ballistic Push',
    },
    explained: [
      'At the edge of the atmosphere, air is too thin for fluid equations. Codes like SPARTA follow sample molecules instead. They fly straight, bounce off walls, and sometimes hit each other and leave in a random direction.',
      'Zokkos’s version is clean-room too, written from Bird’s 1994 textbook. It conserves momentum and energy to within 1.2e-14. The speedups in the film belong to the Rattle kernels, not to Zokkos.',
      'The proofs are about the physics. In exact arithmetic, a collision conserves momentum and energy, and a bounce keeps the molecule’s speed and leaves it inside the box.',
    ],
  },
  {
    id: 'athenak',
    name: 'AthenaK',
    what: 'Magnetized plasma in space',
    kernels: [
      {name: 'WENO-Z reconstruction', per: 'cell', cpp: 1.662, rattle: 2.673, zokkos: 1.776},
      {name: 'Magnetic field update', per: 'cell', cpp: 0.67, rattle: 0.915, zokkos: 0.756},
      {name: 'Fast wave speed', per: 'cell', cpp: 4.55, rattle: 1.379, zokkos: 1.056},
    ],
    film: {
      youtube: 'V0OkULPck_Q',
      title: 'AthenaK Astrophysical MHD in Rattle & Zokkos: WENO-Z5, 2D CT & Fast Speed',
    },
    explained: [
      'Magnetic field lines never start or end, and a simulation has to respect that or it drifts into nonsense. AthenaK updates the field from the electric field at each cell’s corners. Every corner shows up twice with opposite signs, so its effect cancels. That cancellation is now a proof, and in the test run the leftover was 2.89e-14.',
      'The wave speed sets how big a time step you can take. Under strict math rules GCC leaves its square root scalar, so the vector versions win easily.',
      'GCC wins the other two. Both loops are limited by division, and it already vectorizes them well. All three versions still agree bit for bit.',
    ],
  },
  {
    id: 'sundials',
    name: 'SUNDIALS',
    what: 'Differential equation solvers',
    kernels: [
      {name: 'Weighted error norm', per: 'element', cpp: 0.585, rattle: 0.141, zokkos: 0.122},
      {name: 'Minimum quotient', per: 'element', cpp: 0.875, rattle: 0.287, zokkos: 0.229},
      {name: 'Constraint mask', per: 'element', cpp: 0.61, rattle: 0.335, zokkos: 0.24},
    ],
    film: {
      youtube: 'D2iC-MTZtik',
      title: 'SUNDIALS NVector_Kokkos in Rattle & Zokkos: WRMS, MinQuotient & ConstrMask',
    },
    explained: [
      'SUNDIALS picks its own time step. After each one it asks three questions: how big was the error, how far can the next step go, and did anything cross a limit, like a concentration going negative?',
      'The error norm did three multiplications per element where two are enough, with every addition waiting on the last. The step limit divided twice inside a branch. We swap zero divisors for one, divide once, and throw those lanes away afterwards.',
      'All three kernels beat the C++ in both Rattle and Zokkos. The last two give identical bits. The norm adds in a different order, so it differs by about 5e-15.',
    ],
  },
];

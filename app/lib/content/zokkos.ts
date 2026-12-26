/**
 * The Zokkos article: summary, benchmarks and film for each library.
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

export interface ComparisonRow {
  name: string;
  platform: string;
  unit: string;
  baseline: string;
  candidate: string;
  delta: string;
  better?: boolean;
}

export interface ComparisonTable {
  baselineLabel: string;
  candidateLabel: string;
  deltaLabel: string;
  note: string;
  rows: readonly ComparisonRow[];
}

export interface Gift {
  id: string;
  name: string;
  /** Short one-sentence description of what the library is used for. */
  what: string;
  kernels?: readonly Kernel[];
  comparison?: ComparisonTable;
  film: {youtube: string; title: string};
}

export const INTRO: readonly string[] = [
  'Kokkos is the C++ layer under a lot of national lab simulation code. The following are of zokkos and other rattle-backed hot path optimizations.',
];

export const GIFTS: readonly Gift[] = [
  {
    id: 'kokkos',
    name: 'Kokkos',
    what: 'Kokkos is a C++ performance-portability library used to run scientific simulations across CPUs and GPUs from one codebase.',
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
  },
  {
    id: 'tomopy',
    name: 'TomoPy',
    what: 'TomoPy reconstructs 3D X-ray CT scans at synchrotron beamlines like the Advanced Photon Source.',
    comparison: {
      baselineLabel: 'master',
      candidateLabel: 'PR #678',
      deltaLabel: 'vs master',
      note: 'Lower is better. Independent maintainer benchmarks (@decarlof, PR #678); Linux Xeon 6326 matches upstream at 0 ULP across all 8.86M pixels.',
      rows: [
        {name: 'Real 2976² FBP (nc=1)', platform: 'Linux Xeon 6326', unit: 's', baseline: '146.65', candidate: '53.03', delta: '2.77×', better: true},
        {name: 'Real 2976² ART 2it (nc=1)', platform: 'Linux Xeon 6326', unit: 's', baseline: '360.06', candidate: '129.57', delta: '2.78×', better: true},
        {name: 'Synth 256² FBP (nc=1)', platform: 'Linux Xeon 6326', unit: 's', baseline: '1.07', candidate: '0.15', delta: '7.13×', better: true},
        {name: 'Synth 512² FBP (nc=1)', platform: 'Linux Xeon 6326', unit: 's', baseline: '4.36', candidate: '0.65', delta: '6.71×', better: true},
        {name: 'Real 2976² FBP (nc=1)', platform: 'Apple M2 Pro', unit: 's', baseline: '96.89', candidate: '33.51', delta: '2.89×', better: true},
        {name: 'Real 2976² ART 2it (nc=1)', platform: 'Apple M2 Pro', unit: 's', baseline: '243.03', candidate: '110.87', delta: '2.19×', better: true},
        {name: 'Synth 256² FBP (nc=1)', platform: 'Apple M2 Pro', unit: 's', baseline: '0.60', candidate: '0.10', delta: '6.00×', better: true},
        {name: 'Synth 512² FBP (nc=1)', platform: 'Apple M2 Pro', unit: 's', baseline: '2.33', candidate: '0.59', delta: '3.95×', better: true},
        {name: 'Single-slice temp buffer', platform: 'APS 2-BM 2976²', unit: 'KiB', baseline: '751', candidate: '402', delta: '-46.5%', better: true},
      ],
    },
    film: {
      youtube: 'KMDsOiInlG4',
      title: 'TomoPy PR #678 in Rattle: 256x256 Cache-Tiled Siddon, 32x32 Page-Blocked ART & -46.5% Buffer Memory',
    },
  },
  {
    id: 'trilinos',
    name: 'Trilinos',
    what: 'Trilinos is a suite of multiphysics solvers used for automatic differentiation, linear algebra, and large coupled simulations.',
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
  },
  {
    id: 'ekat',
    name: 'EKAT',
    what: 'EKAT provides the atmospheric modeling building blocks used by E3SM, the US Department of Energy’s climate model.',
    kernels: [
      {name: 'Tridiagonal solve', per: 'element', cpp: 0.711, rattle: 0.709, zokkos: 0.625},
      {name: 'Vapor pressure', per: 'element', cpp: 18.15, rattle: 5.734, zokkos: 2.895},
    ],
    film: {
      youtube: 'kQ92JJsszEM',
      title: 'EKAT & SCREAM in Rattle & Zokkos: Tridiagonal Solve & Murphy-Koop SVP',
    },
  },
  {
    id: 'arborx',
    name: 'ArborX',
    what: 'ArborX performs fast 3D spatial searches and nearest-neighbor queries over points and bounding boxes.',
    kernels: [
      {name: 'Morton code, 32-bit', per: 'point', cpp: 0.355, rattle: 0.36, zokkos: 0.296},
      {name: 'Morton code, 64-bit', per: 'point', cpp: 0.819, rattle: 0.843, zokkos: 0.62},
      {name: 'Point to box distance', per: 'point', cpp: 2.18, rattle: 0.449, zokkos: 0.444},
    ],
    film: {
      youtube: '_E2_XAtxthI',
      title: 'ArborX in Rattle & Zokkos: 3D Morton Codes & Point-Box Distance',
    },
  },
  {
    id: 'cabana',
    name: 'Cabana',
    what: 'Cabana is a particle simulation library used to sort, pack, and compute neighbor interactions across large particle sets.',
    kernels: [
      {name: '3D cell index', per: 'particle', cpp: 1.541, rattle: 1.039, zokkos: 0.34},
      {name: 'Particle packing', per: 'particle', cpp: 0.437, rattle: 0.395, zokkos: 0.376},
      {name: 'Neighbor cutoff', per: 'pair', cpp: 0.469, rattle: 0.427, zokkos: 0.418},
    ],
    film: {
      youtube: '2JWeBaFkZGY',
      title: 'Cabana in Rattle & Zokkos: 3D Cell Hashing, AoSoA Pack & Verlet Mask',
    },
  },
  {
    id: 'parthenon',
    name: 'Parthenon',
    what: 'Parthenon is an adaptive mesh refinement framework used for astrophysics simulations that put fine cells around shocks.',
    kernels: [
      {name: 'Van Leer slopes', per: 'cell', cpp: 0.47, rattle: 0.454, zokkos: 0.36},
      {name: '3D restriction', per: 'coarse cell', cpp: 0.709, rattle: 0.594, zokkos: 0.575},
      {name: 'HLL flux', per: 'face', cpp: 7.014, rattle: 1.682, zokkos: 1.552},
    ],
    film: {
      youtube: 'wVrYW4AAHhQ',
      title: 'Parthenon AMR in Rattle & Zokkos: Van Leer PLM, 3D Restrict & HLL Flux',
    },
  },
  {
    id: 'mfem',
    name: 'MFEM',
    what: 'MFEM is a high-order finite element library used for matrix-free PDE simulations in physics and engineering.',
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
  },
  {
    id: 'dealii',
    name: 'deal.II',
    what: 'deal.II is an adaptive finite element library used to solve partial differential equations on complex meshes.',
    kernels: [
      {name: '1D sweep', per: 'line', cpp: 1.223, rattle: 0.912, zokkos: 1.348},
      {name: '3D mass operator', per: 'element', cpp: 105.86, rattle: 66.59, zokkos: 56.06},
      {name: 'Update and dot', per: 'value', cpp: 0.782, rattle: 0.193, zokkos: 0.16},
    ],
    film: {
      youtube: 'kiBe2A9Q1Oo',
      title: 'deal.II Matrix-Free FEM in Rattle & Zokkos: Even-Odd Q3 Tensor Products',
    },
  },
  {
    id: 'molecular-dynamics',
    name: 'Molecular dynamics',
    what: 'Molecular dynamics codes like LAMMPS simulate materials by computing forces between nearby atoms and stepping them forward in time.',
    kernels: [
      {name: 'Lennard-Jones forces', per: 'pair', zokkos: 2.106},
      {name: 'Full time step', per: 'atom', zokkos: 165.4},
    ],
    film: {
      youtube: 'ZV2fOwsZZx8',
      title: 'Molecular Dynamics in Rattle & Zokkos: Lennard-Jones 12-6 & Verlet',
    },
  },
  {
    id: 'rarefied-gas',
    name: 'Rarefied gas',
    what: 'Rarefied gas codes like SPARTA model low-density flows at the edge of the atmosphere by tracking colliding sample molecules.',
    kernels: [
      {name: 'Elastic collisions', per: 'pair', zokkos: 9.84},
      {name: 'Move and bounce', per: 'particle', zokkos: 5.79},
    ],
    film: {
      youtube: '9ZzPfQZJD50',
      title: 'Rarefied Gas DSMC in Rattle & Zokkos: VHS Collisions & Ballistic Push',
    },
  },
  {
    id: 'athenak',
    name: 'AthenaK',
    what: 'AthenaK simulates astrophysical magnetized plasmas and waves in space using magnetohydrodynamics.',
    kernels: [
      {name: 'WENO-Z reconstruction', per: 'cell', cpp: 1.662, rattle: 2.673, zokkos: 1.776},
      {name: 'Magnetic field update', per: 'cell', cpp: 0.67, rattle: 0.915, zokkos: 0.756},
      {name: 'Fast wave speed', per: 'cell', cpp: 4.55, rattle: 1.379, zokkos: 1.056},
    ],
    film: {
      youtube: 'V0OkULPck_Q',
      title: 'AthenaK Astrophysical MHD in Rattle & Zokkos: WENO-Z5, 2D CT & Fast Speed',
    },
  },
  {
    id: 'sundials',
    name: 'SUNDIALS',
    what: 'SUNDIALS solves large systems of differential equations with adaptive time-step and error control.',
    kernels: [
      {name: 'Weighted error norm', per: 'element', cpp: 0.585, rattle: 0.141, zokkos: 0.122},
      {name: 'Minimum quotient', per: 'element', cpp: 0.875, rattle: 0.287, zokkos: 0.229},
      {name: 'Constraint mask', per: 'element', cpp: 0.61, rattle: 0.335, zokkos: 0.24},
    ],
    film: {
      youtube: 'D2iC-MTZtik',
      title: 'SUNDIALS NVector_Kokkos in Rattle & Zokkos: WRMS, MinQuotient & ConstrMask',
    },
  },
];

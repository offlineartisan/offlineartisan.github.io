/**
 * Grounded announcement & benchmark datasets for `rattlecage`.
 * Every number corresponds to measured runs or maintainer-reported timings verified on 2026-12-22.
 */

export interface WavelibRow {
  readonly transform: string;
  readonly workload: string;
  readonly beforeUs: number;
  readonly afterUs: number;
  readonly speedup: string;
}

export interface MrtkM6Row {
  readonly suite: string;
  readonly internalBeforeS: number;
  readonly internalAfterS: number;
  readonly internalSpeedup: string;
  readonly accelBeforeS: number;
  readonly accelAfterS: number;
  readonly accelSpeedup: string;
}

export interface MrtkFfiRow {
  readonly arm: string;
  readonly note: string;
  readonly subtotalUs: number;
  readonly speedup: string;
  readonly accent: 'muted' | 'secondary' | 'primary';
}

export interface MrtkM4Row {
  readonly kernel: string;
  readonly internalStrictBeforeUs: number;
  readonly internalStrictAfterUs: number;
  readonly internalStrictSpeedup: string;
  readonly internalDefaultBeforeUs: number;
  readonly internalDefaultAfterUs: number;
  readonly internalDefaultSpeedup: string;
  readonly accelBeforeUs: number;
  readonly accelAfterUs: number;
  readonly accelSpeedup: string;
}

export interface PoleSample {
  readonly durUs: number;
  readonly fastExp3: number;
  readonly stdExp: number;
}

export interface SpectrumRow {
  readonly library: string;
  readonly rattleX: number;
  readonly rustX: number;
  readonly note: string;
  readonly ledgerUrl: string;
}

export interface RubatoRow {
  readonly backend: string;
  readonly host: string;
  readonly mono: string;
  readonly stereo: string;
  readonly quad: string;
}

export const REPO_URL = 'https://github.com/offlineartisan/rattlecage';
export const UPSTREAM_DOC_URL = `${REPO_URL}/blob/main/docs/announcement/UPSTREAM.md`;
export const THREAT_MODEL_URL = 'https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/THREAT_MODEL.md';
export const ANTHROPIC_RATTLE_URL = 'https://github.com/anthropics/rattle';

export const SUMMARY_STATS = [
  {
    value: '3',
    label: 'Upstream PRs merged',
    detail: 'wavelib #42 · MRTKLIB #817 · cycfi/q #110',
  },
  {
    value: '152 KB',
    label: 'Portable proof module',
    detail: '@rattle_dsp_proofs//dsp_core via Bazel',
  },
  {
    value: '4',
    label: 'Agent skills',
    detail: 'rattlecage-scout · rattlecage · rattlecage-synth · rattlecage-pr',
  },
  {
    value: 'Bash',
    label: 'First-run setup',
    detail: 'One git clone · no API key required',
  },
] as const;

export const QUICKSTART_SNIPPET = `git clone --depth 1 ${REPO_URL}.git
cd rattlecage
./start
./start install`;

export const SKILL_PROMPTS = [
  {label: 'Scout', prompt: 'Use rattlecage to scout for improvements.'},
  {label: 'Optimize', prompt: 'Put this repo in a rattlecage and speed up the resampler.'},
  {label: 'Synth', prompt: 'Create a rattlecage synth with a warm bass and a filter sweep.'},
  {label: 'Pull request', prompt: 'Open a rattlecage PR for this fix.'},
] as const;

export const WAVELIB_ROWS: readonly WavelibRow[] = [
  {transform: 'swt', workload: 'db4 per · N=1024 · J=4', beforeUs: 907.7, afterUs: 76.0, speedup: '11.95×'},
  {transform: 'modwt', workload: 'db4 per · N=1024 · J=4', beforeUs: 200.4, afterUs: 23.4, speedup: '8.56×'},
  {transform: 'imodwt', workload: 'db4 per · N=4096 · J=4', beforeUs: 688.3, afterUs: 137.1, speedup: '5.02×'},
  {transform: 'dwt', workload: 'sym4 sym · N=65536 · J=5', beforeUs: 1842.7, afterUs: 413.8, speedup: '4.45×'},
  {transform: 'idwt', workload: 'db8 sym · N=16384 · J=5', beforeUs: 449.7, afterUs: 131.2, speedup: '3.43×'},
];

export const MRTK_M6_ROWS: readonly MrtkM6Row[] = [
  {
    suite: 'MADOCA PPP-AR',
    internalBeforeS: 5.7,
    internalAfterS: 1.27,
    internalSpeedup: '4.5×',
    accelBeforeS: 0.53,
    accelAfterS: 0.55,
    accelSpeedup: '0.96×',
  },
  {
    suite: 'CLAS VRS-RTK',
    internalBeforeS: 24.5,
    internalAfterS: 7.7,
    internalSpeedup: '3.2×',
    accelBeforeS: 4.5,
    accelAfterS: 4.2,
    accelSpeedup: '1.07×',
  },
  {
    suite: 'CLAS PPP-RTK',
    internalBeforeS: 7.84,
    internalAfterS: 4.48,
    internalSpeedup: '1.75×',
    accelBeforeS: 3.91,
    accelAfterS: 3.9,
    accelSpeedup: '1.00×',
  },
  {
    suite: 'MADOCA PPP',
    internalBeforeS: 0.26,
    internalAfterS: 0.25,
    internalSpeedup: '1.04×',
    accelBeforeS: 0.25,
    accelAfterS: 0.25,
    accelSpeedup: '1.00×',
  },
];

export const MRTK_FFI_ROWS: readonly MrtkFfiRow[] = [
  {
    arm: 'pre-817 C (internal)',
    note: 'Upstream develop before PR #817 (37117f4e)',
    subtotalUs: 77.982,
    speedup: '1.00×',
    accent: 'muted',
  },
  {
    arm: 'rattle-base (C FFI)',
    note: 'Proved scalar Rattle called directly from C',
    subtotalUs: 69.641,
    speedup: '1.12×',
    accent: 'muted',
  },
  {
    arm: 'system liblapack',
    note: 'Generic Linux reference LAPACK + merged LAMBDA',
    subtotalUs: 56.219,
    speedup: '1.39×',
    accent: 'muted',
  },
  {
    arm: 'merged-817 C',
    note: 'Portable C backport (84c9c67a) — 92.9% of Rattle AVX2',
    subtotalUs: 32.884,
    speedup: '2.37×',
    accent: 'secondary',
  },
  {
    arm: 'rattle-opt AVX2 (C FFI)',
    note: 'Proved f64x4 AVX2 Rattle kernel via libmrtklib_rattle.so',
    subtotalUs: 29.459,
    speedup: '2.65×',
    accent: 'primary',
  },
];

export const MRTK_M4_ROWS: readonly MrtkM4Row[] = [
  {
    kernel: 'lambda_12',
    internalStrictBeforeUs: 7.196,
    internalStrictAfterUs: 5.139,
    internalStrictSpeedup: '1.40×',
    internalDefaultBeforeUs: 3.635,
    internalDefaultAfterUs: 3.951,
    internalDefaultSpeedup: '0.92×',
    accelBeforeUs: 4.004,
    accelAfterUs: 3.818,
    accelSpeedup: '1.05×',
  },
  {
    kernel: 'lambda_24',
    internalStrictBeforeUs: 42.682,
    internalStrictAfterUs: 24.79,
    internalStrictSpeedup: '1.72×',
    internalDefaultBeforeUs: 39.387,
    internalDefaultAfterUs: 25.561,
    internalDefaultSpeedup: '1.54×',
    accelBeforeUs: 30.303,
    accelAfterUs: 21.627,
    accelSpeedup: '1.40×',
  },
  {
    kernel: 'kf_32x16',
    internalStrictBeforeUs: 38.411,
    internalStrictAfterUs: 16.068,
    internalStrictSpeedup: '2.39×',
    internalDefaultBeforeUs: 35.085,
    internalDefaultAfterUs: 12.153,
    internalDefaultSpeedup: '2.89×',
    accelBeforeUs: 7.085,
    accelAfterUs: 7.672,
    accelSpeedup: '0.92×',
  },
  {
    kernel: 'lsq_16x48',
    internalStrictBeforeUs: 7.29,
    internalStrictAfterUs: 2.712,
    internalStrictSpeedup: '2.69×',
    internalDefaultBeforeUs: 7.623,
    internalDefaultAfterUs: 2.882,
    internalDefaultSpeedup: '2.65×',
    accelBeforeUs: 2.778,
    accelAfterUs: 2.738,
    accelSpeedup: '1.01×',
  },
];

/**
 * Exact pole coefficient a(dur) = coeff(-2 / (48000 * dur)) from cycfi/q/support/base.hpp:225:
 * fast_exp3(x) = (6 + x*(6 + x*(3 + x))) * 0.16666666f vs std::exp(x).
 * Crosses 0 at dur = 26.11 us (x = -1.596) and crosses -1 at dur = 16.58 us (x = -2.513).
 */
export const CYCFI_POLE_CURVE: readonly PoleSample[] = Array.from({length: 61}, (_, i) => {
  const durUs = 10 * (150 / 10) ** (i / 60);
  const x = -2.0 / (48000.0 * durUs * 1e-6);
  const fastExp3 = (6 + x * (6 + x * (3 + x))) * 0.16666666;
  const stdExp = Math.exp(x);
  return {durUs, fastExp3, stdExp};
});

export const CYCFI_WITNESS_ROWS = [
  {caseName: 'ar_envelope_follower(10µs, 10ms) · sample 0', before: '+3.771219 (7.54× overshoot)', after: '+0.492248'},
  {caseName: 'ar_envelope_follower(10µs, 10µs) · sample 1', before: '−20.901745 (sign inversion)', after: '+0.499880'},
  {caseName: 'peak_envelope_follower(10µs) · sample 1', before: '−6.542438 (negative envelope)', after: '+0.015504'},
  {caseName: 'ar_envelope_follower(10µs, 10µs) · sample 47', before: '−inf (binary32 overflow)', after: '+0.500000'},
] as const;

export const RUBATO_ROWS: readonly RubatoRow[] = [
  {
    backend: 'AVX',
    host: 'Core Ultra 7 356H',
    mono: '-14% to -26%',
    stereo: '-34% to -49%',
    quad: '-11% to -22%',
  },
  {
    backend: 'SSE',
    host: 'Core Ultra 7 356H',
    mono: '-20% to -29%',
    stereo: '-37% to -46%',
    quad: '-13% to -26%',
  },
  {
    backend: 'NEON',
    host: 'Snapdragon X Elite',
    mono: '-18% to -31%',
    stereo: '-40% to -55%',
    quad: '-15% to -34%',
  },
];

export const SPECTRUM_ROWS: readonly SpectrumRow[] = [
  {
    library: 'miniaudio',
    rattleX: 3.63,
    rustX: 1.52,
    note: '8-channel biquad/filter batching',
    ledgerUrl: `${REPO_URL}/blob/archive/pre-slim-2026-12/dsp_flow/miniaudio/FLOW_LEDGER.md`,
  },
  {
    library: 'fundsp',
    rattleX: 2.88,
    rustX: 1.95,
    note: 'Scalar and SIMD filter suite',
    ledgerUrl: `${REPO_URL}/blob/archive/pre-slim-2026-12/dsp_flow/fundsp/FLOW_LEDGER.md`,
  },
  {
    library: 'DaisySP',
    rattleX: 2.84,
    rustX: 2.68,
    note: '8-channel audio filter banks',
    ledgerUrl: `${REPO_URL}/blob/archive/pre-slim-2026-12/dsp_flow/daisysp/FLOW_LEDGER.md`,
  },
  {
    library: 'rnnoise (DSP only)',
    rattleX: 1.82,
    rustX: 1.52,
    note: '6-kernel frame without RNN (9.18 → 5.04 µs)',
    ledgerUrl: `${REPO_URL}/blob/archive/pre-slim-2026-12/dsp_flow/rnnoise/FLOW_LEDGER.md`,
  },
  {
    library: 'stmlib & Plaits',
    rattleX: 1.33,
    rustX: 1.34,
    note: 'Scalar DSP & oscillator helpers',
    ledgerUrl: `${REPO_URL}/blob/archive/pre-slim-2026-12/dsp_flow/stmlib_plaits/FLOW_LEDGER.md`,
  },
  {
    library: 'pffft',
    rattleX: 0.7,
    rustX: 0.66,
    note: 'Slower than hand-tuned AVX2+FMA C99 (107.6 vs 75.4 µs)',
    ledgerUrl: `${REPO_URL}/blob/archive/pre-slim-2026-12/dsp_flow/pffft/FLOW_LEDGER.md`,
  },
  {
    library: 'libblur',
    rattleX: 0.33,
    rustX: 0.08,
    note: 'Slower than upstream tuned SIMD',
    ledgerUrl: `${REPO_URL}/blob/archive/pre-slim-2026-12/dsp_flow/libblur/FLOW_LEDGER.md`,
  },
];

export const ROADMAP_STEPS = [
  {
    num: '01',
    title: 'Portable checkouts',
    detail: 'Remove remaining machine-specific paths so every check script runs cleanly from a fresh clone.',
  },
  {
    num: '02',
    title: 'Prebuilt x86-64 Linux container image',
    detail: 'Ship a headless image with Rattle already built so contributors skip the 4–6 hour first bootstrap.',
  },
  {
    num: '03',
    title: 'Remote proof target setting',
    detail: 'Let macOS, Windows, and ARM hosts edit and scout locally while routing proof builds to a container, VM, or SSH box.',
  },
  {
    num: '04',
    title: 'Remote ./start doctor checks',
    detail: 'Verify remote x86-64 Linux resources and run a compiler smoke test before launching a flow.',
  },
  {
    num: '05',
    title: 'Hardware-labeled benchmarks',
    detail: 'Tag every timing with the real CPU/compiler/flags it ran on and refuse to publish speedup numbers collected under emulation.',
  },
] as const;

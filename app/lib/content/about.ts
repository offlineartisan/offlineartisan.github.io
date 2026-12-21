/**
 * About page content: Nicholas Bowen's engineering work, technical focus areas,
 * and contact links.
 */

export interface AboutItem {
  label: string;
  text: string;
}

export const ABOUT = {
  title: 'ABOUT',

  portrait: {
    /** `null` omits the portrait slot so layout collapses to a single column. */
    src: null as string | null,
    alt: 'Nicholas Bowen',
    width: 760,
    height: 952,
  },

  legalName: 'Nicholas Bowen',

  intro: [
    'I build native desktop toolkits, audio DSP compilers, real-time shader mixers, TouchDesigner workflows, and local-first coding-agent infrastructure under the handle offlineartisan.',
    'My work focuses on tight developer feedback loops, zero-dependency local builds, hardware-verified performance gates, and software that runs fast offline.',
  ],

  focus: {
    heading: 'Focus areas',
    items: [
      {
        label: 'Native desktop UI',
        text: 'Pure-Rust interfaces (offline-kit) with flexbox and grid layout, full BiDi/IME text shaping, built-in OS screen-reader bridges, and headless cargo test verification without browser engines or C/C++ toolchains.',
      },
      {
        label: 'Audio DSP & plug-in compilers',
        text: 'Functional DSP and MIDI languages (rsfx) that compile one typed source into REAPER JSFX and native CLAP, VST3, AU, LV2, and standalone plug-ins, backed by headless benchmarking and cross-target parity suites.',
      },
      {
        label: 'Real-time graphics & TouchDesigner',
        text: 'Live GLSL fragment shader mixers (shader-library / Nethertide) with hardware controller feedback and Syphon output, perceptually uniform OKLCH color tools, and native Rust panels, CHOP engines, and TDFam operator families for TouchDesigner.',
      },
      {
        label: 'Local-first agent tooling',
        text: 'Autonomous coding workflows (Beyond the Veil) that prototype in parallel worktrees and enforce real perf-counter, memory, and allocation limits, plus deterministic technical-writing linters (untificate).',
      },
    ] satisfies readonly AboutItem[],
  },

  principles: {
    heading: 'Engineering priorities',
    items: [
      {
        label: 'Local-first & offline',
        text: 'Build, test, profile, and run tools on your own machine without cloud dependencies or remote CI wait loops.',
      },
      {
        label: 'Measured, not assumed',
        text: 'Gate frame cost, startup latency, binary size, memory, and sample parity with reproducible local benchmarks.',
      },
      {
        label: 'Accessible by default',
        text: 'Treat keyboard navigation, visible focus states, and native assistive-technology trees as core primitives.',
      },
      {
        label: 'Fast iteration',
        text: 'Hot-reloadable native modules, headless test harnesses, and typed editor diagnostics cut friction between idea and proof.',
      },
    ] satisfies readonly AboutItem[],
  },

  commissions: {
    heading: 'Work & licensing',
    lead: 'Available for custom audio and visual tools, TouchDesigner systems, native Rust UI work, and commercial licensing. Contact',
    linkLabel: 'here',
    trail: 'to start a conversation.',
  },

  instagramLabel: 'Instagram',
};

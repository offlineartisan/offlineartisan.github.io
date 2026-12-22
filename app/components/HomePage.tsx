'use client';

import styles from './HomePage.module.css';

import * as React from 'react';
import {Link} from 'react-router';

import {
  CycfiEnvelopeChart,
  MrtklibChart,
  SpeedupSpectrumChart,
  WavelibChart,
} from './RattleCharts';
import {
  ANTHROPIC_RATTLE_URL,
  QUICKSTART_SNIPPET,
  REPO_URL,
  ROADMAP_STEPS,
  RUBATO_ROWS,
  SKILL_PROMPTS,
  SPECTRUM_ROWS,
  SUMMARY_STATS,
  THREAT_MODEL_URL,
  UPSTREAM_DOC_URL,
} from '~/lib/content/rattleAnnouncement';

/**
 * Announcement home page for `rattlecage` over `LimboMosh`.
 */
type CopyKey = 'quickstart' | (typeof SKILL_PROMPTS)[number]['label'];

export function HomePage() {
  const [copiedKey, setCopiedKey] = React.useState<CopyKey | null>(null);

  function copyText(key: CopyKey, value: string) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1600);
    }
  }

  return (
    <div className={styles.root}>
      <main className={styles.main} id="content">
        {/* ── HERO ──────────────────────────────────────────────────────── */}
        <section className={`${styles.panel} ${styles.hero}`} aria-labelledby="announcement-title">
          <p className={styles.kicker}>
            Announcement · 2026-12-22 · Independent fork of Anthropic’s Rattle (unaffiliated)
          </p>
          <h1 className={styles.title} id="announcement-title">
            rattlecage
          </h1>
          <p className={styles.lead}>
            A repeatable workflow for proving, optimizing, and backporting hot digital signal processing
            kernels into each library’s own native language — C, C++, Rust, or Python — built around a
            standalone 152 KB proof module, direct C FFI verification, Target Sheets, and honest
            cross-architecture benchmarks.
          </p>
          <p className={styles.sublead}>
            Built on an independent fork of Anthropic’s Apache-2.0 research preview{' '}
            <a className={styles.inlineLink} href={ANTHROPIC_RATTLE_URL} rel="noopener noreferrer">
              anthropics/rattle
            </a>
            , whose proofs reach x86-64 machine code. Not affiliated with or endorsed by Anthropic.
          </p>

          <div className={styles.actions}>
            <a className={styles.actionPrimary} href={REPO_URL} rel="noopener noreferrer">
              View repository <span aria-hidden="true">↗</span>
            </a>
            <a className={styles.action} href="#case-studies">
              Merged case studies <span aria-hidden="true">↓</span>
            </a>
            <a className={styles.action} href="#quickstart">
              Try in Bash <span aria-hidden="true">↓</span>
            </a>
            <Link className={styles.action} to="/articles" prefetch="intent">
              Articles <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className={styles.statsGrid}>
            {SUMMARY_STATS.map((stat) => (
              <div className={styles.statCell} key={stat.label}>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
                <span className={styles.statDetail}>{stat.detail}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ── MERGED UPSTREAM CASE STUDIES ──────────────────────────────── */}
        <section className={styles.panel} aria-labelledby="case-studies">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle} id="case-studies">
              Merged upstream case studies
            </h2>
            <p className={styles.kicker}>Live on GitHub · 2026-12-22</p>
          </div>
          <p className={`${styles.prose} ${styles.proseDim}`}>
            Real merges against upstream maintainers’ own review bars are the clearest signal of whether a
            workflow produces trustworthy patches. Three PRs merged on 2026-12-22 across C99, C, and C++20,
            alongside two maintainer-adopted contributions.
          </p>

          <div className={styles.caseStack} style={{marginTop: '1.25rem'}}>
            {/* Case Study 1: wavelib */}
            <article className={styles.caseBlock}>
              <div className={styles.caseHeader}>
                <h3 className={styles.caseTitle}>
                  01 ·{' '}
                  <a
                    className={styles.inlineLink}
                    href="https://github.com/rafat/wavelib/pull/42"
                    rel="noopener noreferrer"
                  >
                    rafat/wavelib #42
                  </a>{' '}
                  — Direct-mode C99 wavelet transforms
                </h3>
                <span className={styles.badgeMerged}>Merged · 47adc9d8</span>
              </div>
              <p className={styles.prose}>
                Two portable C99 commits in <code className={styles.inlineCode}>src/wtmath.c</code> and{' '}
                <code className={styles.inlineCode}>src/wavelib.c</code> split boundary from interior loops,
                keep accumulators in registers, add 4-wide <code className={styles.inlineCode}>restrict</code>{' '}
                unit-stride fast paths with alias guards, replace while-loop wrapping with single-branch
                modulo stepping, and eliminate redundant copies and per-level heap allocations.
              </p>
              <WavelibChart />
            </article>

            {/* Case Study 2: MRTKLIB */}
            <article className={styles.caseBlock}>
              <div className={styles.caseHeader}>
                <h3 className={styles.caseTitle}>
                  02 ·{' '}
                  <a
                    className={styles.inlineLink}
                    href="https://github.com/h-shiono/MRTKLIB/pull/817"
                    rel="noopener noreferrer"
                  >
                    h-shiono/MRTKLIB #817
                  </a>{' '}
                  — Blocked GNSS matrix math &amp; LAMBDA solver
                </h3>
                <span className={styles.badgeMerged}>Merged · 84c9c67a</span>
              </div>
              <p className={styles.prose}>
                Blocked 4-wide internal matrix multiplication/LU solve and row-major LAMBDA ambiguity search
                for MRTKLIB’s internal matrix backend (used by WebAssembly and non-LAPACK builds). Switch tabs
                below to compare the maintainer’s Apple M6 regression runs, our Ryzen 9 7900X3D direct C FFI
                capture benchmark, and linked Apple M4 arm64 verification.
              </p>
              <MrtklibChart />
              <ul className={styles.bulletList}>
                <li className={styles.bulletItem}>
                  <span className={styles.bulletStrong}>Why this review reshaped the workflow:</span>{' '}
                  Maintainer testing on Apple M6 caught four real cross-platform issues our initial x86-64
                  setup missed — a LAPACK <code className={styles.inlineCode}>matinv()</code> return-code
                  assertion, Apple clang default ARM64 FMA contraction in{' '}
                  <code className={styles.inlineCode}>ecef2pos()</code>, unused 66 KB / 17 KB stack frames
                  in <code className={styles.inlineCode}>filter()</code> and{' '}
                  <code className={styles.inlineCode}>smoother()</code>, and targeting{' '}
                  <code className={styles.inlineCode}>main</code> instead of{' '}
                  <code className={styles.inlineCode}>develop</code>. Every one of those checks is now baked
                  into <code className={styles.inlineCode}>rattlecage</code>’s Target Sheet gate.
                </li>
              </ul>
            </article>

            {/* Case Study 3: cycfi/q */}
            <article className={styles.caseBlock}>
              <div className={styles.caseHeader}>
                <h3 className={styles.caseTitle}>
                  03 ·{' '}
                  <a
                    className={styles.inlineLink}
                    href="https://github.com/cycfi/q/pull/110"
                    rel="noopener noreferrer"
                  >
                    cycfi/q #110
                  </a>{' '}
                  — Formal pole bounds caught an envelope follower blow-up
                </h3>
                <span className={styles.badgeMerged}>Merged · d4902621</span>
              </div>
              <p className={styles.prose}>
                Expressing formal filter-stability preconditions (<code className={styles.inlineCode}>0 &lt;= a &lt; 1</code>)
                exposed that <code className={styles.inlineCode}>fast_exp3(-2/(sps*dur))</code> turns
                negative below 26.1 µs and crosses the unit-circle stability boundary (
                <code className={styles.inlineCode}>a &lt; −1</code>) below 16.6 µs at 48 kHz — producing a
                7.54× overshoot on sample 0 and <code className={styles.inlineCode}>−inf</code> by sample 47.
                Replacing <code className={styles.inlineCode}>fast_exp3</code> with{' '}
                <code className={styles.inlineCode}>std::exp</code> at control rate keeps the pole inside{' '}
                <code className={styles.inlineCode}>[0, 1)</code> for every duration.
              </p>
              <CycfiEnvelopeChart />
            </article>

            {/* Companion: rubato + qdft */}
            <article className={styles.caseBlock}>
              <div className={styles.caseHeader}>
                <h3 className={styles.caseTitle}>
                  Adopted &amp; fixed by maintainers —{' '}
                  <a
                    className={styles.inlineLink}
                    href="https://github.com/HEnquist/rubato/pull/156"
                    rel="noopener noreferrer"
                  >
                    HEnquist/rubato #156
                  </a>{' '}
                  &amp;{' '}
                  <a
                    className={styles.inlineLink}
                    href="https://github.com/jurihock/qdft/commit/6e53f31bccd996c477fca53fcee3874914f8acea"
                    rel="noopener noreferrer"
                  >
                    jurihock/qdft 6e53f31
                  </a>
                </h3>
                <span className={styles.badgeAdopted}>Adopted · Open PR / Fixed</span>
              </div>
              <p className={styles.prose}>
                In <code className={styles.inlineCode}>rubato</code>, our larger PR #155 was closed;
                maintainer Henrik Enquist carried the fused stereo sinc-blend-and-dot idea forward as small
                primitives (<code className={styles.inlineCode}>blended_dot_2ch</code>,{' '}
                <code className={styles.inlineCode}>dot_products_1ch</code>,{' '}
                <code className={styles.inlineCode}>make_combined_sinc</code>) in PR #156 (256 taps, time per
                chunk vs master). In <code className={styles.inlineCode}>qdft</code>, reporting non-portable{' '}
                <code className={styles.inlineCode}>std::acos&lt;double&gt;(-1)</code> led to a direct fix
                with <code className={styles.inlineCode}>std::numbers::pi</code>.
              </p>
              <div className={styles.tableFrame}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Backend</th>
                      <th>Maintainer CPU</th>
                      <th className={styles.numCell}>Mono</th>
                      <th className={styles.numCell}>Stereo</th>
                      <th className={styles.numCell}>4 channels</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RUBATO_ROWS.map((row) => (
                      <tr key={row.backend}>
                        <td>
                          <strong>{row.backend}</strong>
                        </td>
                        <td>{row.host}</td>
                        <td className={styles.numCell}>{row.mono}</td>
                        <td className={styles.numCell} style={{color: '#6cc5b2', fontWeight: 700}}>
                          {row.stereo}
                        </td>
                        <td className={styles.numCell}>{row.quad}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        </section>

        {/* ── HONEST BENCHMARKS ─────────────────────────────────────────── */}
        <section className={styles.panel} aria-labelledby="benchmarks">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle} id="benchmarks">
              Honest benchmarks — including where Rattle is slower
            </h2>
            <p className={styles.kicker}>Kernel suites vs shipped upstream · Ryzen 9 7900X3D</p>
          </div>
          <p className={styles.prose}>
            When upstream already ships hand-tuned SIMD (such as <code className={styles.inlineCode}>pffft</code>{' '}
            or <code className={styles.inlineCode}>libblur</code>) or delegates to Apple Accelerate / BLAS,
            Rattle can be slower — and the right decision is not to patch.
          </p>

          <div style={{marginTop: '1.15rem'}}>
            <SpeedupSpectrumChart />
          </div>

          <div className={styles.tableFrame} style={{marginTop: '1.15rem'}}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Library</th>
                  <th className={styles.numCell}>Rattle AVX2</th>
                  <th className={styles.numCell}>Plain Rust</th>
                  <th>Notes &amp; archived ledger</th>
                </tr>
              </thead>
              <tbody>
                {SPECTRUM_ROWS.map((row) => (
                  <tr key={row.library}>
                    <td>
                      <a className={styles.inlineLink} href={row.ledgerUrl} rel="noopener noreferrer">
                        {row.library}
                      </a>
                    </td>
                    <td
                      className={styles.numCell}
                      style={{color: row.rattleX < 1 ? '#e3a9d8' : '#6cc5b2', fontWeight: 700}}
                    >
                      {row.rattleX.toFixed(2)}×
                    </td>
                    <td className={styles.numCell}>{row.rustX.toFixed(2)}×</td>
                    <td style={{color: 'var(--tx-ink-dim)'}}>{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── QUICKSTART (BASH ONLY) ────────────────────────────────────── */}
        <section className={styles.panel} aria-labelledby="quickstart">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle} id="quickstart">
              Try it in 30 seconds (Bash only)
            </h2>
            <p className={styles.kicker}>Offline demo · no Rattle build · no API key</p>
          </div>

          <div className={styles.twoCol}>
            <div className={styles.terminal}>
              <div className={styles.terminalBar}>
                <span className={styles.terminalLabel}>Sparse clone, offline check &amp; skill install</span>
                <button
                  type="button"
                  className={styles.copyBtn}
                  onClick={() => copyText('quickstart', QUICKSTART_SNIPPET)}
                >
                  {copiedKey === 'quickstart' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className={styles.pre}>
                <code>{QUICKSTART_SNIPPET}</code>
              </pre>
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: '0.85rem'}}>
              <p className={styles.prose}>Start a fresh agent session and ask in plain language.</p>
              {SKILL_PROMPTS.map(({label, prompt}) => (
                <div key={label} className={styles.terminal}>
                  <div className={styles.terminalBar}>
                    <span className={styles.terminalLabel}>{label}</span>
                    <button
                      type="button"
                      aria-label={`Copy ${label.toLowerCase()} prompt`}
                      className={styles.copyBtn}
                      onClick={() => copyText(label, prompt)}
                    >
                      {copiedKey === label ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <blockquote className={styles.promptQuote} style={{border: 0}}>
                    {prompt}
                  </blockquote>
                </div>
              ))}
              <p className={`${styles.prose} ${styles.proseDim}`}>
                Run <code className={styles.inlineCode}>./start doctor</code> to audit local dependencies,{' '}
                <code className={styles.inlineCode}>./start uninstall</code> to remove skill links cleanly, or{' '}
                <code className={styles.inlineCode}>./demo/run.sh --quick</code> (needs a C++20 compiler) to
                compile and verify the pinned <code className={styles.inlineCode}>cycfi/q #110</code> fix from
                upstream source.
              </p>
            </div>
          </div>
        </section>

        {/* ── LIMITS, AUTHORSHIP & ROADMAP ──────────────────────────────── */}
        <section className={styles.panel} aria-labelledby="limits">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle} id="limits">
              Limits, authorship, and headless roadmap
            </h2>
            <p className={styles.kicker}>Scope &amp; transparency</p>
          </div>

          <div className={styles.limitsGrid}>
            <div className={styles.limitBox}>
              <h3 className={styles.limitTitle}>Proof boundary</h3>
              <p className={styles.prose}>
                Formal Rattle proofs cover only x86-64 Linux Rattle kernels (
                <code className={styles.inlineCode}>proofs/dsp_core/</code> and each fork’s{' '}
                <code className={styles.inlineCode}>rattle_opt/</code>). They never verify C, C++, Rust, or
                Python backports sent upstream; those rely on unit tests, sanitizers, stack checks, and
                per-target parity tests.
              </p>
            </div>

            <div className={styles.limitBox}>
              <h3 className={styles.limitTitle}>Research preview</h3>
              <p className={styles.prose}>
                Rattle is unaudited research software with{' '}
                <a className={styles.inlineLink} href={THREAT_MODEL_URL} rel="noopener noreferrer">
                  known holes
                </a>
                . Do not rely on it for production security or untrusted code. Proofs end at a formal x86-64
                Linux model, not physical silicon.
              </p>
            </div>

            <div className={styles.limitBox}>
              <h3 className={styles.limitTitle}>AI authorship &amp; upstream norms</h3>
              <p className={styles.prose}>
                Agents wrote most code, proofs, and initial PR text under human direction. The skills enforce
                reading each repo’s contributing guide, disclosing AI use, sending bug fixes before speedups,
                and asking before opening large optimization PRs. See{' '}
                <a className={styles.inlineLink} href={UPSTREAM_DOC_URL} rel="noopener noreferrer">
                  UPSTREAM.md
                </a>
                .
              </p>
            </div>

            <div className={styles.limitBox}>
              <h3 className={styles.limitTitle}>Platform requirements</h3>
              <p className={styles.prose}>
                Bootstrapping Rattle (4–6 hours on 12 cores) and executing proved kernels requires x86-64
                Linux with AVX2. The headless roadmap below drives a configured x86-64 Linux host remotely
                from macOS, Windows, or ARM — it is not a native ARM port.
              </p>
            </div>
          </div>

          <ol className={styles.roadmapList}>
            {ROADMAP_STEPS.map((step) => (
              <li className={styles.roadmapItem} key={step.num}>
                <span className={styles.roadmapNum}>{step.num}</span>
                <span className={styles.roadmapTitle}>{step.title}</span>
                <span className={styles.roadmapDetail}>{step.detail}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* ── COLOPHON ──────────────────────────────────────────────────── */}
        <aside className={styles.colophon}>
          <span>
            Built by{' '}
            <Link className={styles.inlineLink} to="/about" prefetch="intent">
              Nicholas Bowen (offlineartisan)
            </Link>{' '}
            ·{' '}
            <Link className={styles.inlineLink} to="/articles" prefetch="intent">
              Articles
            </Link>{' '}
            ·{' '}
            <Link className={styles.inlineLink} to="/contact" prefetch="intent">
              Contact
            </Link>
          </span>
          <span>Apache-2.0 · Unaffiliated with Anthropic</span>
        </aside>
      </main>
    </div>
  );
}

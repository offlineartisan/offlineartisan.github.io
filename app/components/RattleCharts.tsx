'use client';

import styles from './RattleCharts.module.css';

import * as React from 'react';

import {
  CYCFI_POLE_CURVE,
  CYCFI_WITNESS_ROWS,
  MRTK_FFI_ROWS,
  MRTK_M4_ROWS,
  MRTK_M6_ROWS,
  SPECTRUM_ROWS,
  WAVELIB_ROWS,
} from '~/lib/content/rattleAnnouncement';

/** Case Study 01: rafat/wavelib #42 (merged C99) before vs after direct-mode transforms. */
export function WavelibChart() {
  return (
    <figure className={styles.card}>
      <div className={styles.barHead}>
        <p className={styles.barTitle}>Direct-mode wavelets (µs · normalized per workload)</p>
        <p className={styles.barMeta}>Ryzen 9 7900X3D · GCC 16.2.1 -std=c99 -O3</p>
      </div>
      <div className={styles.body}>
        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchBase}`} aria-hidden="true" />
            Before PR #42 (100% baseline)
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchOpt}`} aria-hidden="true" />
            After PR #42 (merged 47adc9d8)
          </span>
        </div>

        <div className={styles.rows}>
          {WAVELIB_ROWS.map((row) => {
            const afterPct = Math.max(2, (row.afterUs / row.beforeUs) * 100);
            return (
              <div className={styles.row} key={row.transform}>
                <div className={styles.rowTop}>
                  <span>
                    <span className={styles.rowName}>{row.transform}</span>
                    <span className={styles.rowSub}>{row.workload}</span>
                  </span>
                  <span className={styles.rowBadge}>{row.speedup}</span>
                </div>
                <div className={styles.trackLine}>
                  <span className={styles.trackLabel}>Before</span>
                  <div className={styles.track}>
                    <div className={`${styles.fill} ${styles.fillBase}`} style={{width: '100%'}} />
                  </div>
                  <span className={`${styles.trackVal} ${styles.trackValDim}`}>
                    {row.beforeUs.toFixed(1)} µs
                  </span>
                </div>
                <div className={styles.trackLine}>
                  <span className={`${styles.trackLabel} ${styles.trackLabelStrong}`}>After</span>
                  <div className={styles.track}>
                    <div
                      className={`${styles.fill} ${styles.fillOpt}`}
                      style={{width: `${afterPct.toFixed(1)}%`}}
                    />
                  </div>
                  <span className={styles.trackVal}>{row.afterUs.toFixed(1)} µs</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <figcaption className={styles.foot}>
        CPU 0 pinned (taskset -c 0), 15-round interleaved ABAB. 4,887/4,887 checks at 0 ULP vs HEAD on x86-64
        Linux; 1,959 ASan+UBSan transforms clean; ctest 65.08 s → 51.08 s. FFT mode and CWT untouched.
      </figcaption>
    </figure>
  );
}

type MrtkTab = 'm6' | 'ffi' | 'm4';

/** Case Study 02: h-shiono/MRTKLIB #817 interactive multi-hardware & backend view. */
export function MrtklibChart() {
  const [tab, setTab] = React.useState<MrtkTab>('m6');

  return (
    <figure className={styles.card}>
      <div className={styles.barHead}>
        <p className={styles.barTitle}>
          {tab === 'm6'
            ? 'mrtk post CPU time (seconds · shared scale per suite)'
            : tab === 'ffi'
              ? '4-kernel direct C FFI subtotal (µs · lower is better)'
              : 'Apple M4 batched kernel timings (µs/call · CLOCK_UPTIME_RAW)'}
        </p>
        <p className={styles.barMeta}>
          {tab === 'm6'
            ? 'Apple M6 · Apple clang 21 (maintainer)'
            : tab === 'ffi'
              ? 'Ryzen 9 7900X3D · GCC 16.2.1 -O3 -ffp-contract=off'
              : 'Apple M4 MacBook Air · Apple clang 17.0'}
        </p>
      </div>

      <div className={styles.tabs} role="tablist" aria-label="MRTKLIB benchmark views">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'm6'}
          className={tab === 'm6' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setTab('m6')}
        >
          Apple M6 (mrtk post)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'ffi'}
          className={tab === 'ffi' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setTab('ffi')}
        >
          x86-64 Direct C FFI
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'm4'}
          className={tab === 'm4' ? `${styles.tab} ${styles.tabActive}` : styles.tab}
          onClick={() => setTab('m4')}
        >
          Apple M4 (arm64)
        </button>
      </div>

      {tab === 'm6' ? (
        <div className={styles.body}>
          <div className={styles.legend}>
            <span className={styles.legendItem}>
              <span className={`${styles.swatch} ${styles.swatchBase}`} aria-hidden="true" />
              Before PR #817
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.swatch} ${styles.swatchOpt}`} aria-hidden="true" />
              After (Internal C — WASM / no-LAPACK)
            </span>
            <span className={styles.legendItem}>
              <span className={`${styles.swatch} ${styles.swatchAlt}`} aria-hidden="true" />
              After (Apple Accelerate default)
            </span>
          </div>

          <div className={styles.rows}>
            {MRTK_M6_ROWS.map((row) => {
              const scaleMax = Math.max(row.internalBeforeS, row.accelBeforeS, row.accelAfterS);
              const pct = (v: number) => `${Math.max(2, (v / scaleMax) * 100).toFixed(1)}%`;
              return (
                <div className={styles.row} key={row.suite}>
                  <div className={styles.rowTop}>
                    <span className={styles.rowName}>{row.suite}</span>
                    <span className={styles.rowBadge}>
                      Internal {row.internalSpeedup}{' '}
                      <span className={styles.rowSub}>· Accelerate {row.accelSpeedup}</span>
                    </span>
                  </div>
                  <div className={styles.trackLine}>
                    <span className={styles.trackLabel}>Int. before</span>
                    <div className={styles.track}>
                      <div
                        className={`${styles.fill} ${styles.fillBase}`}
                        style={{width: pct(row.internalBeforeS)}}
                      />
                    </div>
                    <span className={`${styles.trackVal} ${styles.trackValDim}`}>
                      {row.internalBeforeS.toFixed(2)} s
                    </span>
                  </div>
                  <div className={styles.trackLine}>
                    <span className={`${styles.trackLabel} ${styles.trackLabelStrong}`}>Int. after</span>
                    <div className={styles.track}>
                      <div
                        className={`${styles.fill} ${styles.fillOpt}`}
                        style={{width: pct(row.internalAfterS)}}
                      />
                    </div>
                    <span className={styles.trackVal}>{row.internalAfterS.toFixed(2)} s</span>
                  </div>
                  <div className={styles.trackLine}>
                    <span className={styles.trackLabel}>Accelerate</span>
                    <div className={styles.track}>
                      <div
                        className={`${styles.fill} ${styles.fillAlt}`}
                        style={{width: pct(row.accelAfterS)}}
                      />
                    </div>
                    <span className={`${styles.trackVal} ${styles.trackValDim}`}>
                      {row.accelBeforeS.toFixed(2)} → {row.accelAfterS.toFixed(2)} s
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {tab === 'ffi' ? (
        <div className={styles.body}>
          <div className={styles.rows}>
            {MRTK_FFI_ROWS.map((row) => {
              const pct = (row.subtotalUs / 80) * 100;
              const fillClass =
                row.accent === 'primary'
                  ? styles.fillOpt
                  : row.accent === 'secondary'
                    ? styles.fillAlt
                    : styles.fillBase;
              return (
                <div className={styles.row} key={row.arm}>
                  <div className={styles.rowTop}>
                    <span>
                      <span className={styles.rowName}>{row.arm}</span>
                      <span className={styles.rowSub}>{row.note}</span>
                    </span>
                    <span
                      className={
                        row.accent === 'secondary'
                          ? `${styles.rowBadge} ${styles.rowBadgeAlt}`
                          : styles.rowBadge
                      }
                    >
                      {row.speedup}
                    </span>
                  </div>
                  <div className={styles.trackLineWide}>
                    <span className={styles.trackLabel}>4-kernel subtotal</span>
                    <div className={styles.track}>
                      <div className={`${styles.fill} ${fillClass}`} style={{width: `${pct.toFixed(1)}%`}} />
                    </div>
                    <span className={styles.trackVal}>{row.subtotalUs.toFixed(2)} µs</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {tab === 'm4' ? (
        <div className={styles.body}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Kernel</th>
                  <th className={styles.num}>Internal (-ffp-contract=off)</th>
                  <th className={styles.num}>Internal (Clang default)</th>
                  <th className={styles.num}>Accelerate (default)</th>
                </tr>
              </thead>
              <tbody>
                {MRTK_M4_ROWS.map((row) => (
                  <tr key={row.kernel}>
                    <td>
                      <code>{row.kernel}</code>
                    </td>
                    <td className={styles.num}>
                      {row.internalStrictBeforeUs.toFixed(2)} → {row.internalStrictAfterUs.toFixed(2)} µs (
                      <span className={styles.optText}>{row.internalStrictSpeedup}</span>)
                    </td>
                    <td className={styles.num}>
                      {row.internalDefaultBeforeUs.toFixed(2)} → {row.internalDefaultAfterUs.toFixed(2)} µs (
                      <span
                        className={
                          row.internalDefaultSpeedup.startsWith('0.') ? styles.warnText : styles.optText
                        }
                      >
                        {row.internalDefaultSpeedup}
                      </span>
                      )
                    </td>
                    <td className={styles.num}>
                      {row.accelBeforeUs.toFixed(2)} → {row.accelAfterUs.toFixed(2)} µs (
                      <span className={row.accelSpeedup.startsWith('0.') ? styles.warnText : styles.optText}>
                        {row.accelSpeedup}
                      </span>
                      )
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <figcaption className={styles.foot}>
        {tab === 'm6'
          ? 'Independent timings by maintainer h-shiono (CLAS VRS-RTK re-verified at 3.1× on final 93940301). Gains apply to the internal backend used in WebAssembly / non-LAPACK builds; default Apple Accelerate builds show no clear gain.'
          : tab === 'ffi'
            ? 'Subtotal of lambda_12 + lambda_24 + kf_32x16 + lsq_16x48 (pinned CPU 0, 20 rounds, 0 ULP across all 6 suites). Portable C backport captures 92.9% of the proved AVX2 Rattle kernel.'
            : '50 reps/round × 20 rounds on Apple M4 MacBook Air (37117f4e vs 84c9c67a). 0 bit diffs under -ffp-contract=off and Accelerate; under default Clang internal, only kf_32x16 (matmul TN) differs (≤ 3.33e-16) due to ARM64 FMA contraction.'}
      </figcaption>
    </figure>
  );
}

/**
 * Case Study 03: cycfi/q #110 pole stability curve a(dur) = coeff(-2 / (48000 * dur)).
 * Plots fast_exp3 vs std::exp over attack/release duration (10 us -> 150 us, log x-axis)
 * against the formal stability band 0 <= a < 1 and unit-circle boundary a = -1.
 */
export function CycfiEnvelopeChart() {
  const vw = 880;
  const vh = 320;
  const padL = 64;
  const padR = 24;
  const padT = 22;
  const padB = 42;
  const pw = vw - padL - padR;
  const ph = vh - padT - padB;

  const minDur = 10;
  const maxDur = 150;
  const minA = -7.0;
  const maxA = 1.2;

  const xOf = (durUs: number) => padL + (pw * Math.log(durUs / minDur)) / Math.log(maxDur / minDur);
  const yOf = (a: number) => padT + ph * (1 - (a - minA) / (maxA - minA));

  const fastPoints = CYCFI_POLE_CURVE.map(
    (pt) => `${xOf(pt.durUs).toFixed(1)},${yOf(pt.fastExp3).toFixed(1)}`,
  ).join(' ');
  const expPoints = CYCFI_POLE_CURVE.map(
    (pt) => `${xOf(pt.durUs).toFixed(1)},${yOf(pt.stdExp).toFixed(1)}`,
  ).join(' ');

  const xZero = xOf(26.106);
  const xUnstable = xOf(16.582);
  const yOne = yOf(1);
  const yZero = yOf(0);
  const yNegOne = yOf(-1);

  return (
    <figure className={styles.card}>
      <div className={styles.barHead}>
        <p className={styles.barTitle}>Filter pole a(dur) vs attack/release duration at 48 kHz</p>
        <p className={styles.barMeta}>fast_exp3 vs std::exp · log duration axis (10–150 µs)</p>
      </div>
      <div className={styles.body}>
        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchOpt}`} aria-hidden="true" />
            std::exp (stays inside 0 ≤ a &lt; 1)
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchWarn}`} aria-hidden="true" />
            fast_exp3 (crosses 0 at 26.1 µs, −1 at 16.6 µs, reaches −6.54 at 10 µs)
          </span>
        </div>

        <div className={styles.plotBox}>
          <svg
            className={styles.svg}
            viewBox={`0 0 ${vw} ${vh}`}
            role="img"
            aria-label="Filter pole coefficient versus attack or release duration at 48 kHz: std::exp stays inside 0 to 1 across 10 to 150 microseconds, while fast_exp3 crosses 0 at 26.1 microseconds, crosses minus 1 at 16.6 microseconds, and plunges to minus 6.54 at 10 microseconds"
          >
            {/* Stability zones */}
            <rect x={padL} y={yOne} width={pw} height={yZero - yOne} fill="rgba(108, 197, 178, 0.11)" />
            <rect x={padL} y={yZero} width={pw} height={yNegOne - yZero} fill="rgba(228, 201, 141, 0.08)" />
            <rect x={padL} y={yNegOne} width={pw} height={yOf(minA) - yNegOne} fill="rgba(227, 169, 216, 0.07)" />

            {/* Horizontal grid & y labels */}
            {[1, 0, -1, -3, -5, -7].map((val) => {
              const y = yOf(val);
              const isBoundary = val === 0 || val === -1;
              return (
                <g key={val}>
                  <line
                    x1={padL}
                    x2={vw - padR}
                    y1={y}
                    y2={y}
                    stroke={val === -1 ? '#e3a9d8' : val === 0 ? '#e4c98d' : '#232625'}
                    strokeWidth={isBoundary ? 1.5 : 1}
                    strokeDasharray={isBoundary ? '5 4' : undefined}
                  />
                  <text
                    x={padL - 10}
                    y={y + 4}
                    textAnchor="end"
                    fill={val === -1 ? '#e3a9d8' : val === 0 ? '#e4c98d' : '#a9aaa2'}
                    fontSize="12"
                    fontFamily="inherit"
                  >
                    {val > 0 ? `+${val}` : String(val)}
                  </text>
                </g>
              );
            })}

            {/* Vertical duration ticks (log axis) */}
            {[10, 16.6, 26.1, 50, 100, 150].map((dur) => {
              const x = xOf(dur);
              const isCrit = dur === 16.6 || dur === 26.1;
              return (
                <g key={dur}>
                  <line
                    x1={x}
                    x2={x}
                    y1={padT}
                    y2={padT + ph}
                    stroke={dur === 16.6 ? '#e3a9d8' : dur === 26.1 ? '#e4c98d' : '#232625'}
                    strokeWidth={isCrit ? 1.25 : 1}
                    strokeDasharray={isCrit ? '3 3' : undefined}
                  />
                  <text
                    x={x}
                    y={vh - 14}
                    textAnchor="middle"
                    fill={dur === 16.6 ? '#e3a9d8' : dur === 26.1 ? '#e4c98d' : '#a9aaa2'}
                    fontSize="12"
                    fontWeight={isCrit ? '700' : '400'}
                    fontFamily="inherit"
                  >
                    {dur}µs
                  </text>
                </g>
              );
            })}

            {/* Right-edge band tags */}
            <text x={vw - padR - 8} y={yOne + 19} textAnchor="end" fill="#6cc5b2" fontSize="11" fontWeight="700" fontFamily="inherit">
              VALID POLE: 0 ≤ a &lt; 1
            </text>
            <text x={vw - padR - 8} y={yZero + 20} textAnchor="end" fill="#e4c98d" fontSize="11" fontFamily="inherit">
              NEGATIVE ENVELOPE (−1 ≤ a &lt; 0)
            </text>
            <text x={vw - padR - 8} y={yNegOne + 22} textAnchor="end" fill="#e3a9d8" fontSize="11" fontWeight="700" fontFamily="inherit">
              UNSTABLE POLE (|a| &gt; 1 · BLOW-UP)
            </text>

            {/* Curves */}
            <polyline fill="none" stroke="#6cc5b2" strokeWidth="3" points={expPoints} />
            <polyline fill="none" stroke="#e3a9d8" strokeWidth="3" points={fastPoints} />

            {/* Threshold markers */}
            <circle cx={xZero} cy={yZero} r="4.5" fill="#e4c98d" />
            <circle cx={xUnstable} cy={yNegOne} r="4.5" fill="#e3a9d8" />
            <circle cx={xOf(10)} cy={yOf(-6.5424)} r="4.5" fill="#ecebe4" />
            <text x={xOf(10) + 12} y={yOf(-6.5424) + 4} fill="#ecebe4" fontSize="12" fontWeight="700" fontFamily="inherit">
              10 µs: a = −6.54 vs +0.0155
            </text>
          </svg>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Pinned C++20 witness (48 kHz · 0.5 step / 1.0 peak)</th>
                <th>Before (fast_exp3)</th>
                <th className={styles.num}>After (std::exp)</th>
              </tr>
            </thead>
            <tbody>
              {CYCFI_WITNESS_ROWS.map((row) => (
                <tr key={row.caseName}>
                  <td>
                    <code>{row.caseName}</code>
                  </td>
                  <td className={styles.warnText}>{row.before}</td>
                  <td className={`${styles.num} ${styles.optText}`}>{row.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <figcaption className={styles.foot}>
        Above ~60 µs the cubic matches std::exp closely, so typical millisecond tests pass. Reproducible
        offline with ./start or against pinned C++20 source with ./demo/run.sh --quick.
      </figcaption>
    </figure>
  );
}

/** Honest speedup spectrum across 7 library kernel suites vs shipped upstream on Ryzen 9 7900X3D. */
export function SpeedupSpectrumChart() {
  const maxX = 4.0;
  return (
    <figure className={styles.card}>
      <div className={styles.barHead}>
        <p className={styles.barTitle}>Kernel suite speedups vs shipped upstream (higher is faster)</p>
        <p className={styles.barMeta}>AMD Ryzen 9 7900X3D · 1.0× reference line</p>
      </div>
      <div className={styles.body}>
        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchOpt}`} aria-hidden="true" />
            Proved Rattle AVX2 (faster than upstream)
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchWarn}`} aria-hidden="true" />
            Proved Rattle AVX2 (slower than upstream)
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchAlt}`} aria-hidden="true" />
            Plain Rust backport
          </span>
          <span className={styles.legendItem}>
            <span className={`${styles.swatch} ${styles.swatchNote}`} aria-hidden="true" />
            1.0× shipped upstream
          </span>
        </div>

        <div className={styles.spectrumWrap}>
          <div className={styles.spectrumAxis} aria-hidden="true">
            <span />
            <div className={styles.axisScale}>
              {[0, 1, 2, 3, 4].map((tick) => (
                <span
                  key={tick}
                  className={tick === 1 ? `${styles.axisTick} ${styles.axisTickOne}` : styles.axisTick}
                  style={{left: `${(tick / maxX) * 100}%`}}
                >
                  {tick}.0×
                </span>
              ))}
            </div>
            <span />
          </div>

          {SPECTRUM_ROWS.map((row) => {
            const slow = row.rattleX < 1.0;
            return (
              <div className={styles.spectrumRow} key={row.library}>
                <span className={slow ? styles.warnText : styles.rowName}>{row.library}</span>
                <div className={styles.spectrumTrack}>
                  <span className={styles.refLine} aria-hidden="true" />
                  <div className={styles.barStack}>
                    <div
                      className={`${styles.subFill} ${slow ? styles.fillWarn : styles.fillOpt}`}
                      style={{width: `${Math.min(100, (row.rattleX / maxX) * 100).toFixed(1)}%`}}
                    />
                    <div
                      className={`${styles.subFillThin} ${styles.fillAlt}`}
                      style={{width: `${Math.min(100, (row.rustX / maxX) * 100).toFixed(1)}%`}}
                    />
                  </div>
                </div>
                <span className={styles.trackVal}>
                  <span className={slow ? styles.warnText : styles.optText}>{row.rattleX.toFixed(2)}×</span>
                  <span className={styles.trackValDim}> / {row.rustX.toFixed(2)}×</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <figcaption className={styles.foot}>
        Total kernel-suite time compared against upstream builds compiled with their own flags (not whole-app
        timings). Several wins use 8-channel batching; pffft and libblur are slower than tuned upstream SIMD.
      </figcaption>
    </figure>
  );
}

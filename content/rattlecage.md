# rattlecage

toolkit and optimizer utilizing rattle and jev for hot signal code.

[How rattlecage works](https://youtu.be/i0HhyJ6cITw)

## install

```sh
git clone --depth 1 https://github.com/offlineartisan/rattlecage.git
cd rattlecage
./start
./start install
```
Optional but recommended [Jev scoring](docs/dsp/JEV_PROOF_MATCH.md)

**Open a fresh session in your project and ask in plain language.** Agents that support automatic skill selection can choose the workflow from your request.

| Command | Skill | What happens |
|---|---|---|
| “Use rattlecage to scout for improvements.” | [`rattlecage-scout`](skills/rattlecage-scout/SKILL.md) | Read-only local review. Get a candidate loop, which builds run it, a possible proof match and a regression test. |
| “Put this repo in a rattlecage and speed up the resampler.” | [`rattlecage`](skills/rattlecage/SKILL.md) | Prove an optimized kernel with [Rattle](#building-the-toolchain) and test a patch in the library’s own language in a direct fork. |
| “Create a rattlecage synth with a warm bass and a filter sweep.” | [`rattlecage-synth`](skills/rattlecage-synth/SKILL.md) | Build a playable instrument or port DSP to pure Rust with [GEDK](https://github.com/offlineartisan/gedk). |
| “Open a rattlecage PR for this fix.” | [`rattlecage-pr`](skills/rattlecage-pr/SKILL.md) | Draft a PR that leads with the user benefit, discloses AI use and proof scope, and review it on your fork before it goes upstream. |
| “Use rattlecage to scout bounties.” | [`rattlecage-bounties`](skills/rattlecage-bounties/SKILL.md) | Shortlist bug-bounty engagements with native code in scope, check their rules, and keep every finding private until its owner agrees to publish. |
| “Catch me up.” | [`rattlecage-catch-up`](skills/rattlecage-catch-up/SKILL.md) | Pick up parked `dsp_core` proofs: check they are still needed, re-prove them on the current base, and get a 15-second summary with one next step. |
| `/rattlecage-video` *(only when you type it)* | [`rattlecage-video`](skills/rattlecage-video/SKILL.md) | Make a narrated film about a PR, a proof or overall progress, in the style of the [demo film](demo/README.md). It stays on your machine. |
| *(Triggered automatically on copyleft repos)* | [`rattlecage-copyleft`](skills/rattlecage-copyleft/SKILL.md) | Enforce MIT vs GPL/LGPL/AGPL/MPL boundaries when scouting, proving, porting, or contributing proofs. |

For a first look, try the scout in a local checkout. It needs no compiler. Profile the suggested loop before optimizing it. If your agent requires explicit invocation, select the skill by its name in the table.

<details>
<summary>Custom paths, troubleshooting and removal</summary>

- **Check your setup** with `./start doctor`. Missing compilers are fine for the offline demo and local scouting.
- **Another skills directory** can be selected with `./start install --skills-dir ~/.claude/skills`. Pass the same option to `doctor` and `uninstall`.
- **Conflict** means an entry already occupies a skill name. Check where it points before moving it or use another skills directory. An equivalent link already reaches the right skill.
- **No symlink support** or **skill missing in the agent**? Give the agent the absolute path to [the scout instructions](skills/rattlecage-scout/SKILL.md) and ask it to follow local mode. For an installed skill, check the configured directory and restart the agent.
- **Updating** the checkout with `git pull --ff-only` also updates the linked skills. After upgrading from the old skill names, run `./start install` again and start a fresh session. The installer retires old direct links to this checkout only after the new links are ready.
- **Removing** with `./start uninstall` unlinks direct symlinks to the rattlecage skill directories in this checkout. It keeps indirect links, other checkouts and project files. Run it before moving the checkout.

</details>

## what are all these things nicholas?

| Path | Contents |
|---|---|
| [`skills/`](skills/) | The rattlecage skills plus the upstream [Rattle](skills/rattle/SKILL.md) and [AnTT](skills/antt/SKILL.md) authoring guides |
| [`proofs/`](proofs/README.md) | Standalone portable Bazel proof module (`rattle_dsp_proofs`, holding `proofs/dsp_core/`: complex multiplies, biquads, scalar binary32/64 helpers, and SIMD lane facts — 152 KB, usable directly from external forks) |
| [`docs/dsp/`](docs/dsp/README.md) | Method, proof patterns, [copyleft & licensing policy](docs/dsp/LICENSING.md), target list, and [fork migration plan](docs/dsp/MIGRATION_PLAN.md) |
| [`docs/announcement/UPSTREAM.md`](docs/announcement/UPSTREAM.md) | Bug fixes and optimizations offered upstream, and what happened to them |
| [`demo/`](demo/README.md) | Offline example, film source, and four upstream bug reproductions |
| [`toolchain/`](toolchain/README.md) | The pinned [Rattle](https://github.com/anthropics/rattle) commit, and our one change to it, which adds AVX-512 float masking, broadcast and exception-suppression forms |

## some stuff it did

As of **December 27, 2026**, 23 projects have merged **25 of our pull requests** (plus one merged-then-reverted PR in `tsotchke/quantum_rng`). Four other projects picked up ideas or fixes in their own code (including both six bug fixes and fused-sinc optimizations now merged in `rubato`), and five open PRs have independent maintainer or third-party test results (including a full 15 GB synchrotron volume run on TomoPy and Teensy 4.1 hardware captures on `PaulStoffregen/Audio`).

[Rattlecage since launch: 8 merged pull requests in 3 days](https://youtu.be/pc4zuu3zqwU)

The formal Rattle proofs cover our separate x86-64 Linux kernels only (and some smaller upstream patches carry no Rattle proof at all, as noted in each PR). The upstream C, C++ and Rust patches rely on tests and measurements. All times below are UTC.

| Pull request | Status & turnaround | Headline result |
|---|---|---|
| [cycfi/q #110](https://github.com/cycfi/q/pull/110) | Merged (`d4902621`) · **1h 00m** | Stops `7.54×` overshoot and `-inf` blow-up at short envelope attack/release times |
| [MRTKLIB #817](https://github.com/h-shiono/MRTKLIB/pull/817) | Merged (`84c9c67a`) · **17h 10m** | **1.75×–4.5×** faster `mrtk post` on Apple M6 with the internal matrix backend (Accelerate unchanged) |
| [wavelib #42](https://github.com/rafat/wavelib/pull/42) | Merged (`47adc9d8`) · **18h 13m** | **2.10×–11.95×** faster direct-mode 1D/2D wavelets on Ryzen 9 7900X3D (`0 ULP` on tested setup; FFT mode unchanged) |
| [wavelib #43](https://github.com/rafat/wavelib/pull/43) | Merged (`3d66137c`) · **20h 58m** | Restores MSVC, C++, and C89 builds after `#42` via `WAVELIB_RESTRICT` with identical `gcc -O3` codegen |
| [dmt #37](https://github.com/pravirkr/dmt/pull/37) | Merged (`46e00009`) · **44h 21m** | The maintainer measured **1.7×–1.8×** faster single-threaded 8-bit DDMT on an EPYC 9654 with identical output |
| [pcodec #441](https://github.com/pcodec/pcodec/pull/441) | Merged (`cdedb176`) · **73h 03m** | Order-6 Conv1 decompression ran **1.83×–1.84×** faster on 65k floats and integers, and short final batches no longer panic |
| [soxr #11](https://github.com/dofuuz/soxr/pull/11) | Merged (`054f908f`) · **21h 51m** | An invalid resampling ratio now returns an error instead of crashing `src_process()` |
| [soxr #13](https://github.com/dofuuz/soxr/pull/13) | Merged (`a1dba287`) · **22h 00m** | Each variable-rate resampler uses its own gain, so opening a second stream with a different sample format preserves its volume |
| [cvxgrp/scs #591](https://github.com/cvxgrp/scs/pull/591) | Merged (`8b623318`) · **13h 51m** | The maintainer measured **~9%** faster indirect iterations on Apple M4 and **~2.5%** on Zen 3 across 140 real conic problems (direct solver unchanged) |
| [simdpcg #6](https://github.com/lemire/simdpcg/pull/6) | Merged (`f7305ee9`) · **0h 38m** | AVX2 fill fell from **2.13 to 1.34 cycles/op** (`-mavx2`, **1.59×**) and **1.56 to 0.63** (`-march=native` AVX-512DQ+VL, **2.48×**) |
| [clhash #9](https://github.com/simdhash/clhash/pull/9) | Merged (`e328e348`) · **1h 05m** | Key setup under default `-fPIC` builds fell from **448.08 to 113.22 ns** (**3.96×**); static CMake unchanged |
| [SIMDxorshift #10](https://github.com/lemire/SIMDxorshift/pull/10) | Merged (`95bfe12b`) · **1h 11m** | AVX2 single-stream fill dropped from **1.64 to 0.67 cycles/op** (**2.45×**) on Ryzen 9 7900X3D |
| [petal-clustering #106](https://github.com/petabi/petal-clustering/pull/106) | Merged (`d3e84c5d`) · **1h 55m** | HDBSCAN Prim MST ran **1.10×–1.43×** faster on macOS ARM64 (maintainer-measured) and **1.19×–1.87×** faster on Ryzen 9 7900X3D |
| [baby_shark #62](https://github.com/dima634/baby_shark/pull/62) | Merged (`ba942c7a`) · **0h 40m** | Near-surface grid closest-point queries fell from **1.273 ms to 0.129 ms** (**9.87×**; mixed **3.00×**) on a 10k-triangle sphere |
| [russell #298](https://github.com/cpmech/russell/pull/298) | Merged (`f1f60a06`) · **1h 33m** | **7.50×** faster CSR (`952 → 127 µs`) and **1.25×** faster CSC (`509 → 407 µs`) sparse mat-vec on a 10k-row band matrix (shipped in `russell_sparse 6.2.1`) |
| [lwrb #47](https://github.com/MaJerle/lwrb/pull/47) | Merged (`1bf5f31b`) · **16h 13m** | Wrapped 256 B `\r\n` search fell from **125.2 to 10.2 ns** (**12.3×**) and missing 4 KB scans to ~30 ns on Ryzen 9 7900X3D (shipped in `v3.4.1`; MCUs untested) |
| [fann #11](https://github.com/fennel-ai/fann/pull/11) | Merged (`2ec3a3a5`) · **0h 13m** | **4.95×** faster `build_index` and **2.24×** faster `search_approximate` (D=300, 1 thread), **1.44×–8.58×** faster dot/L2 kernels in safe Rust (`≤ 1.03e-6` rel. err.) |
| [ode-solvers #46](https://github.com/srenevey/ode-solvers/pull/46) | Merged (`96158036`) · **21h 03m** | Removes 2 temporary heap allocations per stiffness check (**−16,384 B/check** on 1,024-element `DVector<f64>`; no runtime speedup claimed) |
| [gap_statistic #66](https://github.com/milesgranger/gap_statistic/pull/66) | Merged (`65a6ffc3`) · **10h 02m** | **10.92×** faster Rust `bench_kmeans` and **1.52×** faster `bench_optimalk` on Ryzen 9 7900X3D (high RNG variance; pure-Python unchanged) |
| [e57 #23](https://github.com/cry-inc/e57/pull/23) | Merged (`ba9d82a1`) · **9h 31m** | **5.71×** faster default pure-Rust CRC-32C (`5.03×` `validate_crc`, **1.46×–1.68×** 200k-point E57 read/write; optional `crc32c` feature unchanged) |
| [fpsqrt #5](https://github.com/chmike/fpsqrt/pull/5) | Merged (`68d21dbb`) · **12h 01m** | **2.39×–2.81×** faster `sqrt_i32_to_fx16_16` on GCC `-O3` (`1.50×–2.58×` small/mixed `sqrt_i32`/`sqrt_i64`; exhaustive `0 LSB` over all 32-bit inputs) |
| [aphros #29](https://github.com/cselab/aphros/pull/29) | Merged (`7a474285`) · **0h 31m** | Maintainer measured **1.06×–1.10×** faster full CG solves (`32³–128³`, 1 rank) on i5-12400 with identical residuals (`+8/-8` lines, `0 ULP`) |
| [Peroxide #133](https://github.com/Axect/Peroxide/pull/133) | Merged (`1ab9ad5c`) · **20h 08m** | Maintainer reproduced **~3×** (`n=64`) and **4×–7×** (`n≥1024`) faster pure-Rust `dot`/L2 `norm` on Ryzen 9 8940HX with lower rounding error |
| [SoftwareRenderer #4](https://github.com/trenki2/SoftwareRenderer/pull/4) | Merged (`ad2c3a65`) · **4h 05m** | Stops dropping sub-block triangles and cuts empty partial-block calls by **86.8%** (**1.23×** faster 10k-triangle 640×480 render in Block/Adaptive mode) |
| [satkit #313](https://github.com/ssmichael1/satkit/pull/313) | Merged (`ce8a43fa`, into `gravity-opt`) · **16h 55m** | **1.42×–3.69×** faster `Gravity::accel` and **1.24×–3.79×** faster `accel_and_partials` on Ryzen 9 7900X3D (`≤ 1.44e-14` rel. diff; `#316` into `main` open) |
| [quantum_rng #8](https://github.com/tsotchke/quantum_rng/pull/8) | Merged (`8392c392`), then reverted (`543bac20`) · **13h 35m** | **8.68×** GCC / **2.38×** Clang `mixed_circuit`, **16.05×** / **14.57×** partial trace on Ryzen 9 7900X3D (portable `-msse3`; reverted 5m post-merge) |
| [uf-ahrs #64](https://github.com/jettify/uf-ahrs/pull/64) | Maintainer port merged (from [#63](https://github.com/jettify/uf-ahrs/pull/63#issuecomment-7967445918)) | A Mahony IMU update dropped from **1,265 to 933 cycles** on the maintainer’s microcontroller |
| [rubato #156](https://github.com/HEnquist/rubato/pull/156) | Maintainer PR merged (`d9b12ad1`, from [#155](https://github.com/HEnquist/rubato/pull/155)) | Maintainer adopted and merged fused-sinc design: **-34% to -55%** stereo chunk time on AVX/SSE/NEON |
| [rubato #168](https://github.com/HEnquist/rubato/pull/168) | Maintainer fixes merged (`478c5156`, from [#161](https://github.com/HEnquist/rubato/pull/161)–[#166](https://github.com/HEnquist/rubato/pull/166)) | Maintainer merged fixes for all 6 reported bugs in `Async` and `Fft` resamplers (including a live out-of-bounds read on raised ratios) |
| [splinter-rs #92](https://github.com/orbitinghail/splinter-rs/pull/92) | Maintainer PR open (from [#90](https://github.com/orbitinghail/splinter-rs/pull/90)) | Maintainer adopted word-parallel run counting (`Co-authored-by`): `count_bitmap_runs` fell from **215 ns to 4.5 ns** (256 bits) and **51.5 µs to 3.9 µs** (262k bits) |
| [qdft #13](https://github.com/jurihock/qdft/pull/13) | Fixed directly by maintainer ([`6e53f31`](https://github.com/jurihock/qdft/commit/6e53f31bccd996c477fca53fcee3874914f8acea)) | Replaced non-portable `std::acos<double>(-1)` with `std::numbers::pi` |
| [TomoPy #678](https://github.com/tomopy/tomopy/pull/678) | Open (frozen at `729946f`) · [full-volume run](https://github.com/tomopy/tomopy/pull/678#issuecomment-8103235001) | Full 15 GB APS 2-BM `fbp` fell from **4h 23m to 1h 00m** (**4.37×**, 17/17 SHA-256 match) on Xeon 6326 and **7h 54m to 1h 44m** (**4.61×**) on Apple M2 Pro |
| [RaBitQ-Library #348](https://github.com/VectorDB-NTU/RaBitQ-Library/pull/348) | Open · [maintainer benchmark](https://github.com/VectorDB-NTU/RaBitQ-Library/pull/348#issuecomment-8108297560) | Up to **~1.5×** faster with data in L1 on an AVX-512 server (no consistent gain when reading from memory) |
| [cmfrec #48](https://github.com/david-cortes/cmfrec/pull/48) | Open · [maintainer check](https://github.com/david-cortes/cmfrec/pull/48#issuecomment-8117873172) | Maintainer confirmed sizable speedups across platforms and BLASes; compile-time toggle and FMA/pragma updates pushed |
| [PaulStoffregen/Audio #508](https://github.com/PaulStoffregen/Audio/pull/508) | Open · [Teensy 4.1 captures](https://github.com/PaulStoffregen/Audio/pull/508#issuecomment-8129068009) | Independent Teensy 4.1 hardware check across 18 cases dropped `depth0` RMS error from **1,866.8 to 0.3 LSB** and removed OOB excursions |
| [brainflow #926](https://github.com/brainflow-dev/brainflow/pull/926) | Open · [macOS arm64 check](https://github.com/brainflow-dev/brainflow/pull/926#issuecomment-8130764136) | Independent checks cleared **1,209/1,460** burst-to-silence residuals and **346,783/346,783** silent windows to exact `0.0` (22/22 regression tests pass) |

### 1. `cycfi/q` — [PR #110](https://github.com/cycfi/q/pull/110) (C++20 bug fix)

- **Timeline (1h 00m):** Opened `2026-12-22 01:07 UTC` (`52a0d21e`) → maintainer `@djowel` reproduced the blow-up and requested regression tests and a comment fix at `01:18 UTC` (+11m) → tests and comment update pushed at `01:39 UTC` (`d2187974`, +32m) → merged into `develop` at `02:07 UTC` (`d4902621`).
- **Measured fix (`g++ -std=c++20 -O2`, 48 kHz, steady `0.5` input, `10 µs` attack/release):** Replacing the cubic `fast_exp3` approximation with `std::exp` at control rate changes the pole from an unstable `a = -6.5424` (`y[0] = 3.7712`, `7.54×` overshoot, `-inf` overflow at sample 47) to `a = 0.0155` (`60/60` samples finite in `[0.4922, 0.5000]`). Because coefficients are computed in constructors and `config()`/`attack()`/`release()`, the per-sample audio loop incurs zero extra cost.
- **End-user & downstream benefit:** Audio plugins, synthesizers, and real-time dynamics processors built on Cycfi Q (such as fast brickwall limiters and transient shapers) can set sub-26 µs attack/release times without NaN/`-inf` audio lockups or full-scale output spikes.

### 2. `h-shiono/MRTKLIB` — [PR #817](https://github.com/h-shiono/MRTKLIB/pull/817) (C performance, milestone `v0.7.21`)

- **Timeline (17h 10m):** Opened `2026-12-21 22:30 UTC` (against `main`) → bot flagged test coverage at `22:33 UTC` (+4m); direct unit tests pushed at `22:36 UTC` (`5b505167`, +7m) → maintainer `@h-shiono` tested on Apple M6 / Apple Clang 21 and requested 4 changes at `2026-12-22 10:03 UTC` (+11h 33m: LAPACK `matinv` assertion, restore `ecef2pos()` and scope 0 ULP, drop unused 66 KB / 17 KB stack buffers from `filter()`/`smoother()`, retarget `develop`) → all items addressed and rebased onto `develop` at `14:02 UTC` (`93940301`, +15h 32m) → maintainer re-verified full suites and approved at `15:14 UTC` (+16h 44m) → merged into `develop` at `15:39 UTC` (`84c9c67a`), milestoned `v0.7.21` at `15:59 UTC`.
- **Benchmarks:**
  - *Independently timed by `@h-shiono` (`mrtk post` user CPU time, Apple M6, Apple Clang 21, internal matrix backend):* MADOCA PPP-AR `5.70 s → 1.27 s` (**4.5×**), CLAS VRS-RTK `24.5 s → 7.7 s` (**3.2×**, re-verified **3.1×** on final `93940301`), CLAS PPP-RTK `7.84 s → 4.48 s` (**1.75×**), MADOCA PPP `0.26 s → 0.25 s` (1.04×). Default Apple Accelerate builds showed no clear end-to-end change (`0.53 → 0.55 s`, `4.5 → 4.2 s`, `3.91 → 3.90 s`).
  - *Kernel microbenchmarks (internal backend, x86-64 Linux, `gcc -std=c99 -O3 -fno-fast-math`, pinned CPU 0, 20 ABBA rounds):* `kf_32x16` `63.54 → 20.94 µs` (**3.03×**), `lsq_16x48` `12.78 → 4.28 µs` (**2.98×**), `lambda_12` `5.42 → 3.31 µs` (**1.64×**), `lambda_24` `33.10 → 22.46 µs` (**1.47×**); estimation + LAMBDA subtotal `115.33 → 51.57 µs` (**2.24×**).
  - *Parity & tests:* `0 ULP` with `-ffp-contract=off`; under default arm64 Clang FMA contraction, `matmul("TN")` shifts 7 lines across 2 post-processing files by `≤ 0.1 mm` with identical fix status. Full suites pass (`555` LAPACK, `488` internal).
- **End-user & downstream benefit:** Speeds up every non-LAPACK MRTKLIB target — especially the Emscripten/WebAssembly browser build (`mrtk_web`) and portable/embedded GNSS positioning builds — cutting multi-epoch PPP-AR and VRS-RTK post-processing times by up to 4.5× without changing fix status or inflating `filter()`/`smoother()` stack frames.

### 3. `rafat/wavelib` — [PR #42](https://github.com/rafat/wavelib/pull/42) & [PR #43](https://github.com/rafat/wavelib/pull/43) (C99 performance + portability)

- **Timelines:**
  - **#42 (18h 13m):** Opened `2026-12-21 22:35 UTC` (`d430b995`, `3b598cf7`) → title narrowed and AI/parity scope disclosures added `2026-12-22 14:58 UTC` (+16h 23m) → merged into `master` by `@rafat` at `16:48 UTC` (`47adc9d8`) with zero revision rounds.
  - **#43 (20h 58m):** Opened `2026-12-22 17:42 UTC` (`3c7c5d72`, 54 minutes after `#42` merged) to replace bare C99 `restrict` with `WAVELIB_RESTRICT` → merged into `master` by `@rafat` on `2026-12-23 14:40 UTC` (`3d66137c`), with instruction-for-instruction identical `gcc -O3` object code.
- **Upstream benchmarks (AMD Ryzen 9 7900X3D, x86-64 Linux, GCC 16.2.1 `-std=c99 -O3`, pinned CPU 0, 15 interleaved ABAB rounds):**
  - `swt` (`db4 per N=1024 J=4`): `907.7 → 76.0 µs` (**11.95×**); `db8 per N=16384 J=4`: **8.50×**
  - `modwt` (`db4 per N=1024 J=4`): `200.4 → 23.4 µs` (**8.56×**)
  - `imodwt` (`db4 per N=4096 J=4`): `688.3 → 137.1 µs` (**5.02×**)
  - `dwt` (`sym4 sym N=65536 J=5`): `1842.7 → 413.8 µs` (**4.45×**)
  - `idwt` (`db8 sym N=16384 J=5`): `449.7 → 131.2 µs` (**3.43×**)
  - Upstream `ctest` (`wavelibLibTests`): `65.08 s → 51.08 s`; `4,887/4,887` checks at `0 ULP` on that setup; `1,959` ASan+UBSan transforms clean. Direct-mode convolution only; FFT-mode and CWT are untouched.
- **End-user & downstream benefits (measured in open downstream PRs):**
  - **iOS/macOS ECG detection ([CardioKit/PeakSwift #42](https://github.com/CardioKit/PeakSwift/pull/42), open):** End-to-end Kalidas QRS R-peak detection runs **2.20×–2.24× faster** on Apple M4 (`Swift 6.2.3 -c release`, e.g., 65k-sample 512 Hz ECG `1.69 ms → 0.77 ms`, `129/129` identical R-peaks) and Swift `StationaryWaveletTransformation` runs **3.17×–5.33× faster** (`0.000e+00` diff), reducing latency and battery overhead on live ECG streams.
  - **Browser & Node.js WebAssembly ([flatironinstitute/wasmlets #5](https://github.com/flatironinstitute/wasmlets/pull/5), open):** End-to-end `wavedec` runs **1.98×–2.30× faster** and `wavedec` + `waverec` round-trips run **1.75×–1.95× faster** including JS↔WASM marshaling (`sym4 N=65536 J=5`: `1.46 ms → 0.75 ms`, `216/216` tests pass, +10.2 KB ESM).
  - **System packages ([NixOS/nixpkgs #606076](https://github.com/NixOS/nixpkgs/pull/606076), [freebsd/freebsd-ports #710](https://github.com/freebsd/freebsd-ports/pull/710), open):** Package bumps bring **2.49×–5.13×** (`x86_64-linux` Nix `stdenv`), **3.20×–7.39×** (`x86_64` Release), and **3.91×–17.78×** (Apple M4 ARM64 Clang 17, `0 ULP`) direct-mode speedups to downstream software linking `libwavelib.so` with zero ABI change.
  - **Windows / C++ / C89 consumers (`#43`):** Keeps default MSVC (`/TC`, e.g., `vcpkg`), C++ vendoring projects (such as BrainFlow), and C89 toolchains building cleanly while retaining compiler no-alias hints (`__restrict` / `__restrict__`).

### 4. `pravirkr/dmt` — [PR #37](https://github.com/pravirkr/dmt/pull/37) (C++ performance)

- **Timeline (44h 21m):** Opened `2026-12-21 22:40 UTC` → split FDMT changes into separate [#39](https://github.com/pravirkr/dmt/pull/39) (later closed unmerged after showing no consistent gain on large searches), keeping only the 8-bit `uint8` DDMT window path (`+102/-13`, 4 files) → merged by `@pravirkr` on `2026-12-23 19:01 UTC` (`46e00009`).
- **Maintainer benchmarks ([comment](https://github.com/pravirkr/dmt/pull/37#issuecomment-8005042410), AMD EPYC 9654 vs `main`):** At 64, 512, and 4,096 channels, speedups were **1.7×, 1.8×, and 1.8×** (1 thread) and **1.25×, 1.4×, and 1.3×** (8 threads), with bit-identical output in every case.
- **End-user & downstream benefit:** Speeds up CPU direct dedispersion for radio-astronomy transient/FRB search pipelines operating on 8-bit filterbank data without changing output bit patterns.

### 5. `pcodec/pcodec` — [PR #441](https://github.com/pcodec/pcodec/pull/441) (Rust performance + bug fix)

- **Timeline (73h 03m):** Opened `2026-12-21 22:06 UTC` → maintainer `@mwlon` requested narrowing specialization to order 6 only (`2026-12-24 13:48 UTC`) → updated in `c962bf01` (`16:06 UTC`) → approved (`23:08 UTC`) and squash-merged at `23:09 UTC` (`cdedb176`, `+160/-58`, 3 files).
- **Benchmarks & verification:** On AMD Ryzen 9 7900X3D (`rustc 1.100.1`), level-8 decompression of 65k values fell from `360.9 → 195.8 µs` (**1.84×**) for `i32` and `362.9 → 198.4 µs` (**1.83×**) for `f32`, matching across 27 test cases and 20 benchmark streams. CI CodSpeed recorded `+81.0%` (`62.4 → 34.5 µs`) on `decode_in_place_x86_64[u32, 6]` and `+42.8%` on `[u16, 6]` (with small `-14.8%` / `-15.4%` regressions on `join_latents`). Also fixes a panic when the final batch has fewer values than the predictor order.
- **End-user & downstream benefit:** Cuts numeric columnar decompression latency for `pcodec` Rust and Python users on order-6 Conv1 streams (zero `unsafe`, wire-identical) while fixing a short-tail crash.

### 6. `dofuuz/soxr` — [PR #11](https://github.com/dofuuz/soxr/pull/11) & [PR #13](https://github.com/dofuuz/soxr/pull/13) (C bug fixes)

- **Timelines:** Both opened `2026-12-24 04:59 UTC` → revised after `@dofuuz` review (`10:03–10:14 UTC`) to drop extra test files and simplify `vr32` scaling to a single `p->mult` loop → squash-merged `2026-12-25 02:50 UTC` (`#11`, `054f908f`, **21h 51m**, `+1/-1`) and `02:59 UTC` (`#13`, `a1dba287`, **22h 00m**, `+9/-2`).
- **Fixes & end-user benefit:** `#11` fixes `soxr_set_error()` discarding the first error so invalid ratios (e.g., `-1.0` in `src_process()`) return `SRC_ERR_BAD_SRC_RATIO` instead of crashing; `#13` applies variable-rate I/O gain per resampler instance instead of baking it into shared static filter tables, preventing a float stream from corrupting a later 16-bit stream's volume (previously peaking at `18576.77` instead of `0.5`).

### 7. `cvxgrp/scs` — [PR #591](https://github.com/cvxgrp/scs/pull/591) (C99 performance)

- **Timeline (13h 51m):** Opened `2026-12-26 03:40 UTC` (`6112e0fb`) → maintainer `@bodono` benchmarked 140 real problems at `14:55 UTC` (+11h 15m) and asked to drop AVX2 intrinsics in favor of the portable 4-way unrolled loop → revised at `16:34 UTC` (`5bdda1a7`, +12h 54m; 52/52 CI checks green) → merged into `master` by `@bodono` at `17:31 UTC` (`8b623318`, `+279/-12`, 3 files; `+12` net lines in `linsys/scs_matrix.c`). ([Walkthrough video](https://github.com/offlineartisan/rattlecage/releases/download/pr-films-2026-12-26/pr-scs-591.mp4))
- **Benchmarks:**
  - *Independently timed by `@bodono` across 140 real LP/QP/SOCP/SDP problems ([comment](https://github.com/cvxgrp/scs/pull/591#issuecomment-8095892983)):* **~9% less time per iteration** on Apple M4 and **~2.5% less** on AMD Zen 3 (GCC 14 `-march=native`) in the **indirect** solver; direct solver end-to-end time unchanged.
  - *Microbenchmarks (Ryzen 9 7900X3D, GCC 16.2.1 `-O3 -std=c99 -fno-fast-math`, pinned CPU 0):* **1.14×–1.76×** faster for 8–128 nnz/col (`56.55 → 32.22 µs` at 128 nnz/col), with a `0.85×` (`7.07 → 8.35 µs`) regression on 4 nnz/col. Non-bit-exact for `len ≥ 8` due to 4-way reassociation (max error `3.34e-14` vs `4.14e-14` on `master` against exact rationals); `len < 8` unchanged.
- **End-user & downstream benefit:** SCS is the default SDP, exponential-cone, and power-cone solver in CVXPY (plus `SCS.jl` in JuMP, R, and MATLAB). Users solving large-scale conic programs with the CPU indirect solver (`libscsindir`) get faster iterations across Apple Silicon and x86-64 with zero new dependencies.

### 8. Daniel Lemire SIMD libraries — [simdpcg #6](https://github.com/lemire/simdpcg/pull/6), [clhash #9](https://github.com/simdhash/clhash/pull/9), & [SIMDxorshift #10](https://github.com/lemire/SIMDxorshift/pull/10) (C99 performance)

- **Timelines:** All three opened `2026-12-26` (`18:04`, `18:10`, and `18:37 UTC`) and merged directly by `@lemire` within a 6-second window at `19:15:22–19:15:28 UTC` with zero revision rounds:
  - **`lemire/simdpcg #6` (0h 38m, `f7305ee9`, `+60/-54`):** AVX2 1-stream PCG32 fill dropped from `2.13 → 1.34 cycles/op` (**1.59×**, `-mavx2`) and `1.56 → 0.63 cycles/op` (**2.48×**, `-march=native` AVX-512DQ+VL) on Ryzen 9 7900X3D (`gcc 16.2.1 -fPIC -std=c99 -O3`); `avx512bis` 4-stream ticked `0.47 → 0.48`. Matches scalar PCG32 across 4 seeds × 65,536 outputs. ([Video](https://github.com/offlineartisan/rattlecage/releases/download/pr-films-2026-12-26/frontier-simdpcg-9a4ff7c3.mp4?download=1))
  - **`simdhash/clhash #9` (1h 05m, `e328e348`, `+11/-7`):** Inlines the internal `xorshift128plus` step during key generation, cutting `get_random_key_for_clhash()` under default `-fPIC` shared-library builds from `448.08 → 113.22 ns` (**3.96×** on Ryzen 9 7900X3D) by eliminating 133 PLT calls per key; static CMake Release builds (`123.32 → 122.99 ns`) and hashing with an existing key are unchanged. ([Video](https://github.com/offlineartisan/rattlecage/releases/download/pr-films-2026-12-26/frontier-clhash-f0965380.mp4?download=1))
  - **`lemire/SIMDxorshift #10` (1h 11m, `95bfe12b`, `+25/-25`):** Inlines vector generator steps and regroups XOR trees (using `_mm512_ternarylogic_epi64` on AVX-512), cutting `fillarray` on Ryzen 9 7900X3D from `1.64 → 0.67 cycles/op` (**2.45×**, AVX2 1-stream) and `0.87 → 0.53` (**1.64×**, AVX2 2-stream; AVX-512 `0.66 → 0.64`) with identical 10k-step sequences. ([Video](https://github.com/offlineartisan/rattlecage/releases/download/pr-films-2026-12-26/frontier-simdxorshift-2710103d.mp4?download=1))
- **End-user & downstream benefit:** Cuts per-output PRNG cost and `-fPIC` CLHash key-setup overhead for simulation, fuzzing, and hashing consumers while preserving C ABI and output sequences. (No Rattle proof covers these three C patches; tested on x86-64 Linux GCC 16.2.1 only.)

### 9. `petabi/petal-clustering` — [PR #106](https://github.com/petabi/petal-clustering/pull/106) (Rust performance)

- **Timeline (1h 55m):** Opened `2026-12-26 18:06 UTC` (`d3e84c5d`, `+177/-41`, `src/mst.rs`) → maintainer `@msk` independently benchmarked on macOS 27 ARM64 at `19:54 UTC` (+1h 48m) → merged into `main` at `20:00 UTC` (`d3e84c5d`). ([Video](https://github.com/offlineartisan/rattlecage/releases/download/pr-films-2026-12-26/frontier-petal-clustering-d3e84c5d.mp4?download=1))
- **Benchmarks:**
  - *Maintainer-measured (macOS 27 ARM64, [comment](https://github.com/petabi/petal-clustering/pull/106#issuecomment-8101893918)):* Uniform 3000×3 `41.94 → 29.25 ms` (**1.43×**), Blobs 3000×3 `52.34 → 45.68 ms` (**1.15×**), Uniform 1500×32 `93.99 → 85.77 ms` (**1.10×**), Blobs α=0.8 `52.85 → 48.07 ms` (**1.10×**).
  - *PR body (Ryzen 9 7900X3D, `rustc 1.100.1 --release`, 1 thread, median of 5):* **1.19×–1.87×** (`61.16 → 38.59 ms` uniform 3000×3; `90.89 → 48.69 ms` blobs α=0.8). Bit-exact `.to_bits()` match vs naive Prim on 128×8 `f64` Euclidean tests (`alpha ∈ {1.0, 0.5, 2.0}`); no Rattle proof.
- **End-user & downstream benefit:** Speeds up HDBSCAN clustering (`mst_linkage`) across `petal-clustering` consumers (~193k crates.io downloads, including `rosella`, `sim-metrics`, and `tether-lidar2d-consolidation`) via core/reduced-distance pruning and static metric dispatch.

### 10. `dima634/baby_shark` — [PR #62](https://github.com/dima634/baby_shark/pull/62) (Rust performance)

- **Timeline (0h 40m):** Opened `2026-12-26 19:58 UTC` (`f90a62d7`, `+173/-48`, 2 files) → approved by owner `@dima634` at `20:38:12 UTC` and merged into `main` at `20:38:21 UTC` (`ba942c7a`). ([Video](https://github.com/offlineartisan/rattlecage/releases/download/pr-films-2026-12-26/frontier-baby_shark-f90a62d7.mp4?download=1))
- **Benchmarks (Ryzen 9 7900X3D, `rustc 1.100.1 --release`, 1 core, median of 9 runs, 500 `Grid::closest_point` queries on a 10,000-triangle sphere, radius 2):** Near-surface `1.273 → 0.129 ms` (**9.87×**), mixed `2.084 → 0.694 ms` (**3.00×**). Matches brute-force squared distances within `1e-6` (equidistant tie-breaking order may differ; no Rattle proof; 75/75 debug tests pass).
- **End-user & downstream benefit:** Directly accelerates surface vertex reprojection in `baby_shark`'s incremental isotropic remeshing (`src/remeshing/incremental.rs`) and external 3D spatial grid queries, plus inlines `Box3::squared_distance` across AABB-tree and voxel code.

### 11. `cpmech/russell` — [PR #298](https://github.com/cpmech/russell/pull/298) (Rust performance, shipped in `russell_sparse 6.2.1`)

- **Timeline (1h 33m):** Opened `2026-12-26 20:14 UTC` (`5a6069c2`, `+140/-18`, 2 files) → all 16 CI checks green across Linux/macOS/Windows/Wasm/OpenBLAS/MKL/UMFPACK/MUMPS (+9m–25m) → approved and merged into `main` by `@cpmech` at `21:47 UTC` (`f1f60a06`) → released 5 minutes later in [PR #299](https://github.com/cpmech/russell/pull/299) (`russell_sparse 6.2.1`). ([Video](https://github.com/offlineartisan/rattlecage/releases/download/pr-films-2026-12-26/frontier-russell-5a6069c2.mp4?download=1))
- **Benchmarks (Ryzen 9 7900X3D, `rustc 1.100.1 --release`, 10,000-row `f64` band matrix with 209,890 nonzeros, 7×500 median):** CSR `mat_vec_mul` `952 → 127 µs` (**7.50×**), CSC `mat_vec_mul` `509 → 407 µs` (**1.25×**). Pure safe Rust (zero `unsafe`), bit-exact `.to_bits()` tests across empty and length `1..=13` rows and symmetric upper CSC; no Rattle proof.
- **End-user & downstream benefit:** Ships immediately in `russell_sparse 6.2.1`, accelerating real (`f64`) and complex (`Complex64`) sparse matrix-vector products used in pure-Rust FEM/PDE/ODE iterative Krylov workflows (including Wasm and non-C-solver builds).

### 12. `MaJerle/lwrb` — [PR #47](https://github.com/MaJerle/lwrb/pull/47) (C11 performance, shipped in `v3.4.1`)

- **Timeline (16h 13m):** Opened `2026-12-26 07:48 UTC` (`7eacb431`, `+84/-27`, 2 files) → `@MaJerle` review comments (`09:38–09:40 UTC`) → reply with walkthrough video & stack/size audit (`18:37 UTC`) → `@MaJerle` merged into `develop` at `2026-12-27 00:01 UTC` (`1bf5f31b`), followed by readability cleanup (`d0d27f15`) and release `v3.4.1` (`efb7fefe`) 27 minutes later. ([Video](https://github.com/user-attachments/assets/259fb6fa-d751-4f46-b2f5-4501a3a28af4))
- **Benchmarks (Ryzen 9 7900X3D, GCC 16.2.1 `-O3`, median of 25 rounds, repeated-`'A'` payload):** 64 B `\r\n` at 62 `53.2 → 8.8 ns` (**6.05×**), 256 B `\r\n` at 240 `125.2 → 10.2 ns` (**12.27×**), 4096 B missing `SYNC` `1641.9 → 28.8 ns` (**57.0×**), missing `ABA` `3329.4 → 30.7 ns` (**108.5×**); offset-0 `AAAA` in 4096 B regressed `3.7 → 4.6 ns` (`0.80×`). GCC static stack `40 → 112 B` (`-O3`, `96 B` `-Os`), code size `+248 B` (`-O3`, `+171 B` `-Os`). 24,942 comparison cases + 200k fuzz searches passed under GCC/Clang ASan+UBSan. **Caveat:** tested on x86-64 Linux only; microcontrollers untested.
- **End-user & downstream benefit:** Ships in LwRB `v3.4.1`, speeding up delimiter (`\r\n`, AT-command) and sync-header scanning (`lwrb_find`) over contiguous ring-buffer segments using standard `memchr` with zero API or dependency changes.

### 13. `fennel-ai/fann` — [PR #11](https://github.com/fennel-ai/fann/pull/11) (Rust performance)

- **Timeline (0h 13m):** Opened `2026-12-27 02:07 UTC` (`02c83e8a`, `+427/-39`, `src/search.rs`) → approved by `@nikhilgarg28` at `02:19 UTC` (+12m) → merged into `main` at `02:20 UTC` (`2ec3a3a5`).
- **Benchmarks (Ryzen 9 7900X3D, core 0, `rustc 1.100.1 --release`, 1 rayon thread for index/search):** `build_index` (D=300, 2k vecs, 3 trees) `12.05 → 2.44 ms` (**4.95×**), `search_approximate` (D=300, 200 queries, 9 trees, k=20) `13.73 → 6.14 ms` (**2.24×**), `sq_euc_dis` **1.44×–7.96×** and `dot_product` **1.53×–8.58×** across D=8..768, plus **8.67×–11.37×** on allocation-free `subtract_from`/`avg`/`to_hashkey` at D=8. Bounded-error (`≤ 1.03e-6` rel. err. from 8-way `f32` reassociation); pure safe Rust, no Rattle proof.
- **End-user & downstream benefit:** Cuts random-projection-tree ANN index build time ~5× and query latency >2× on 300-D embeddings while removing hot-path heap allocations and value copies.

### 14. `srenevey/ode-solvers` — [PR #46](https://github.com/srenevey/ode-solvers/pull/46) (Rust allocation optimization)

- **Timeline (21h 03m):** Opened `2026-12-26 06:56 UTC` (`4e96e749`, `+16/-4`, `src/dopri5.rs` & `src/dop853.rs`) → merged directly into `main` by `@srenevey` on `2026-12-27 04:00 UTC` (`96158036`).
- **Measured impact (Ryzen 9 7900X3D, `rustc 1.100.1 --release`, 1,024-element `DVector<f64>`, `n_stiff = 1` over 100 steps):** Eliminates 2 temporary vector heap allocations per stiffness check (`4,327 → 4,127` in Dopri5 and `11,436 → 11,236` in Dop853; **−16,384 bytes/check**, `-1.64 MB` per 100 checks), with byte-identical final state sums. No runtime speedup claimed due to timing noise; zero effect on runs shorter than `n_stiff` (default `1,000` steps) or stack-allocated `SVector` states.
- **End-user & downstream benefit:** Reduces allocator traffic on long `Dopri5`/`Dop853` integrations over dynamically sized `nalgebra::DVector` state vectors with zero API change.

### 15. `milesgranger/gap_statistic` — [PR #66](https://github.com/milesgranger/gap_statistic/pull/66) (Rust performance)

- **Timeline (10h 02m):** Opened `2026-12-26 21:26 UTC` (`38ad6f36`) → follow-up commit `0afae5c9` (`22:48 UTC`, +1h 21m) preserving empty-input behavior on unfitted `KMeans::predict` → approved and merged into `master` by `@milesgranger` on `2026-12-27 07:28 UTC` (`65a6ffc3`, `+156/-41`, 3 files). ([Video](https://github.com/offlineartisan/rattlecage/releases/download/pr-films-2026-12-26/frontier-gap_statistic-38ad6f36.mp4?download=1))
- **Benchmarks (Ryzen 9 7900X3D, core 0, `RAYON_NUM_THREADS=1`, `rustc 1.103.0-nightly`):** `tests::bench_kmeans` `122.49 → 11.22 ms/iter` (**10.92×**), `tests::bench_optimalk` `43.18 → 28.41 ms/iter` (**1.52×**). **Caveats:** High variance from randomized k-means++ initialization (`±` spreads exceed the mean on `bench_optimalk`); Rust backend only (pure-Python unchanged); Python `maturin` tests unrun (`pyo3 0.8` targets Python 3.7); no Rattle proof.
- **End-user & downstream benefit:** Cuts per-point allocations, `powf(2.0)`/`sqrt()`, and centroid `HashMap` cloning in the optional Rust backend (`gap-stat[rust]`) used to pick cluster count `k` via Tibshirani's Gap Statistic.

### 16. `cry-inc/e57` — [PR #23](https://github.com/cry-inc/e57/pull/23) (Rust performance)

- **Timeline (9h 31m):** Opened `2026-12-27 01:56 UTC` (`1b52e302`, `+222/-35`, 2 files) → merged directly into `master` by `@cry-inc` at `11:27 UTC` (`ba9d82a1`) with zero revision rounds, followed 12 minutes later by maintainer comment and test-trimming cleanups ([`56630a92`](https://github.com/cry-inc/e57/commit/56630a92), [`940b40b1`](https://github.com/cry-inc/e57/commit/940b40b1)).
- **Benchmarks (Ryzen 9 7900X3D, core 0, `rustc 1.100.1 --release`, default pure-Rust features without optional `crc32c`, median of 30 interleaved rounds):** `Crc32::calculate` (4,096 × 1020 B pages) `6.990 → 1.223 ms` (**5.71×**), `E57Reader::validate_crc` (5.83 MB in-memory E57) `10.021 → 1.994 ms` (**5.03×**), `E57Reader::pointcloud_raw` (200k `f64` points) `20.470 → 12.216 ms` (**1.68×**), `E57Reader::pointcloud_simple` `24.608 → 16.664 ms` (**1.48×** Cartesian) / `19.591 → 12.837 ms` (**1.53×** spherical), `E57Writer` (200k `f64` XYZ+RGB+intensity) `25.984 → 17.788 ms` (**1.46×**). Keeps `#![forbid(unsafe_code)]`, zero new dependencies, and a compile-time `const` 8×256 Castagnoli table (making `Crc32` zero-sized instead of allocating a 1 KiB table per reader/writer). **Caveats:** Optional `--features crc32c` is unchanged; on Linux x86-64 glibc LLVM already fuses `sin`/`cos` into `sincos`, so isolated spherical conversion with `--features crc32c` is neutral (`10.550 → 10.428 ms`, `1.01×`). Matches the byte-at-a-time CRC-32C reference across standard vectors/offsets and `convert_to_cartesian` within `1e-12 * max(range, 1.0)` (`108/108` default, `102/102` `--all-features` tests passed); no Rattle proof.
- **End-user & downstream benefit:** Cuts default pure-Rust E57 point-cloud CRC validation time ~5× and end-to-end 200k-point read/write times ~1.5×–1.7× for `e57` crate users (~283k crates.io downloads) processing 3D LiDAR/photogrammetry scans without enabling external C `crc32c` bindings.

### 17. `chmike/fpsqrt` — [PR #5](https://github.com/chmike/fpsqrt/pull/5) (C performance)

- **Timeline (12h 01m):** Opened `2026-12-27 02:11 UTC` (`963679a8`, `+220/-36`, 2 files) → merged directly into `master` by `@chmike` at `14:12 UTC` (`68d21dbb`) with zero revision rounds, followed 11 minutes later by a README Contributions credit ([`86df047a`](https://github.com/chmike/fpsqrt/commit/86df047a)).
- **Benchmarks (Ryzen 9 7900X3D, core 0, interleaved A/B median of 25 rounds):**
  - *GCC 16.2.1 `-O3`:* `sqrt_i32` **2.06×** small (`9.91 → 4.80 ns`), **1.50×** mixed (`11.22 → 7.46 ns`), **1.09×** full (`15.99 → 14.67 ns`); `sqrt_i64` **2.55×** small (`19.47 → 7.64 ns`), **1.52×** mixed (`22.41 → 14.73 ns`), `0.98×` full (`28.47 → 29.15 ns`); `sqrt_i32_to_fx16_16` **2.43×** small (`51.87 → 21.36 ns`), **2.81×** mixed (`66.75 → 23.76 ns`), **2.39×** full (`81.14 → 33.89 ns`).
  - *Clang 23.1.5 `-O3`:* `sqrt_i32` **2.12×** small / **1.47×** mixed / **1.18×** full; `sqrt_i64` **2.58×** small / **1.51×** mixed / **1.02×** full; `sqrt_i32_to_fx16_16` **1.50×** small (`28.78 → 19.22 ns`), **1.28×** mixed (`26.94 → 21.09 ns`), and `0.93×` full (`28.76 → 31.03 ns`, because baseline Clang `-O3` fully unrolls all 31 steps to ~700 B vs the ~85 B CLZ loop).
  - *Parity & caveats:* Exhaustive `0 LSB` bit-exact check over all `2,147,483,648` inputs (`0..=INT32_MAX`) for `sqrt_i32` and `sqrt_i32_to_fx16_16`, plus 307 boundary cases and `10,000,000` full-range inputs for `sqrt_i64`; ASan+UBSan clean; `8 B` static stack per function (`gcc -O3 -fstack-usage`); `400k+` checks passed on `aarch64-linux-musl` under `qemu-aarch64-static`. Leaves `sqrt_fx16_16_to_fx16_16` untouched (handled separately in `#4`); negative inputs stay outside the documented contract; no hardware ARM/MCU timings; no Rattle proof.
- **End-user & downstream benefit:** Speeds up integer and Q16.16 fixed-point square roots in embedded and FPU-less C codebases using O(1) CLZ bit positioning (with width-guarded builtins plus a portable binary-search fallback) and a branchless XOR-mask step while preserving the strict 32-bit-only contract of `sqrt_i32_to_fx16_16`.

### 18. `cselab/aphros` — [PR #29](https://github.com/cselab/aphros/pull/29) (C++14 performance)

- **Timeline (0h 31m):** Opened `2026-12-27 16:59 UTC` (`f96b30a0`, `+8/-8`, `src/linear/linear.ipp`) → maintainer `@pkarnakov` independently benchmarked six native-backend mesh/rank configs at `17:27 UTC` (+28m) → merged directly into `master` at `17:30 UTC` (`7a474285`) with zero revision rounds. ([Thank-you video](https://github.com/user-attachments/assets/11f1c42d-1a57-4213-b5dd-2dffbf1f0f7b))
- **Benchmarks:**
  - *Maintainer-measured (`@pkarnakov`, Intel i5-12400, GCC 16.2.1, default CMake flags, `t.linear --solver conjugate --tol 1e-5`, native backend, alternating runs, [review](https://github.com/cselab/aphros/pull/29#pullrequestreview-6522730632)):* Whole-solve median speedups of **1.10×** on `128³` (`32³` blocks, 1 rank, 51 iters: `1,184 → 1,079 ms`), **1.09×** on `32³` (`32³` block, 1 rank: `26.8 → 24.6 ms`), **1.08×** on `64³` (`64³` block, 1 rank: `538 → 499 ms`), and **1.06×** on `64³` (`32³` blocks, 1 rank: `612 → 578 ms`), with `16³` blocks (`1.01×`) and 4-rank `64³` (`1.02×`) within noise. Iteration count, residual, and error matched `master` in every case.
  - *PR body (Ryzen 9 7900X3D, core 11, GCC 16.2.1 `-O3 -std=c++14 -fPIC`, local backend):* Isolated `iter` stage **1.16×** faster at `24³`/`32³`/`48³` (`1.00×–1.07×` on DRAM-bound `64³–128³`) and `1.00×–1.04×` end-to-end in `t.linear`; 3D stack frame `384 → 336 B`, net `0` lines added, `0 ULP` on 2D/3D parity checks (ASan+UBSan clean). Separate Rattle kernel proof lives in the fork (`rattle_opt`), covering only the Rattle kernel, not the C++ patch. **Caveat:** HYPRE, AMGX, OpenCL (`conjugate_cl`), and `jacobi` solver paths are unchanged.
- **End-user & downstream benefit:** Eliminates a second pass over `m.Cells()` and per-cell aliased reloads of `dot_r_prev`/`dot_p_lp` in Aphros's built-in `conjugate` CFD linear solver while preserving exact summation order and adding zero net lines of code.

### 19. `Axect/Peroxide` — [PR #133](https://github.com/Axect/Peroxide/pull/133) (Rust performance)

- **Timeline (20h 08m):** Opened `2026-12-26 21:30 UTC` → maintainer `@Axect` requested Criterion benchmarks against `dev` at `2026-12-27 13:32 UTC` (+16h 02m) → rebased onto `dev` (`f05f37c7`, `+95/-4`, `src/structure/vector.rs`) with full SSE2 and AVX-512 benchmarks at `13:47 UTC` (+16h 17m) → maintainer independently reproduced on Ryzen 9 8940HX and merged into `dev` at `17:38 UTC` (`1ab9ad5c`) for the next release. ([Video](https://github.com/offlineartisan/rattlecage/releases/download/pr-films-2026-12-26/frontier-peroxide-b8bb37d8.mp4?download=1))
- **Benchmarks:**
  - *Maintainer-measured (`@Axect`, Ryzen 9 8940HX, default flags, [comment](https://github.com/Axect/Peroxide/pull/133#issuecomment-8126420779)):* **~3×** faster at `n = 64` and **4×–7×** from `n = 1,024` (`n ≤ 8` up to `< 1 ns` slower), with smaller rounding error on large vectors.
  - *PR Criterion benchmarks (Ryzen 9 7900X3D, `rustc 1.101.0`, default release flags):* `dot` **2.83×** (`n = 64`), **5.11×** (`n = 1,024`), **4.44×** (`n = 10⁶`, `623.7 → 140.6 µs`); `norm(Norm::L2)` **2.59×** (`n = 64`), **6.22×** (`n = 1,024`), **6.66×** (`n = 10⁶`, `617.8 → 92.81 µs`); under `-C target-cpu=native` (AVX-512), **2.74×–7.55×** for `n ≥ 64` (`0.59×`/`0.92×` at `n = 8` due to ZMM reduction overhead). **Caveats:** Non-bit-exact due to 8-accumulator reassociation (though lower error vs exact `math.fsum` at `n = 10⁶`: `1.29e-14` vs `2.22e-13` for `dot`); pure-Rust default backend only (`O3` BLAS feature unchanged); no Rattle proof.
- **End-user & downstream benefit:** Breaks the single loop-carried `f64` dependency chain so LLVM auto-vectorizes `Vec<f64>` dot products and L2 norms in Peroxide's default pure-Rust numerical library with zero `unsafe` or external BLAS dependencies.

### 20. `trenki2/SoftwareRenderer` — [PR #4](https://github.com/trenki2/SoftwareRenderer/pull/4) (C++ bug fix)

- **Timeline (4h 05m):** Opened `2026-12-27 16:56 UTC` (`cc33ef09`, `+281/-15`, 3 files; net `-6` lines in `src/renderer/Rasterizer.h`) → merged into `master` by `@trenki2` at `21:02 UTC` (`ad2c3a65`) with zero revision rounds, followed by maintainer thanks at `21:04 UTC` ([comment](https://github.com/trenki2/SoftwareRenderer/pull/4#issuecomment-8130422309)) and a 24-second thank-you animation at `21:13 UTC` ([video](https://github.com/user-attachments/assets/52f162cb-4c4e-4a2f-a2f8-746987bb5b5c)).
- **Bug fix & benchmarks (AMD Ryzen 9 7900X3D, x86-64 Linux, GCC 16.2.1 `-O3 -fopenmp`, `OMP_NUM_THREADS=1`, pinned CPU 0, 25 rounds after warmup, 10,000 random front-facing triangles at 640×480):**
  - Replaces C++ chained-equality checks (`e00_0 == e00_1 == e00_2`, parsed as `(e00_0 == e00_1) == e00_2`) in `swr::Rasterizer::drawTriangleBlockTemplate` with `outsideE0 || outsideE1 || outsideE2` rejection and `e00_all && e01_all && e10_all && e11_all` full-block dispatch.
  - Median render time fell from `1281.94 → 1038.76 ms` (**1.23×**); `drawBlock<true>` (partial) calls fell from `8,906,020 → 1,173,098` (**86.8% fewer**); `drawBlock<false>` (full) stayed at `3,095,246`; pixels shaded moved `233,389,338 → 233,389,337` (`-1` pixel on one grazing corner where `stepX(eqn, 7.0f)` rounds differently than seven repeated `stepX(eqn)` calls). Removes all 4 GCC `-Wparentheses` warnings (`Rasterizer.h:287-290`); `656 B` static stack (`-O3 -fstack-usage`, OMP helper `144 B`).
  - *Tests & scope:* Added headless, SDL2-free `src/examples/BlockRasterizerTest.cpp` (witness triangle, large triangle, 4,000 sub-block triangles, 2,000 general triangles). Before fix (`552e9f5`): dropped witness (`diff=4`), `3` sub-block failures, `24` unculled empty blocks on `large_triangle`, `11,013` unculled empty blocks on `full_sweep`. After fix (`cc33ef0`): Release and ASan+UBSan pass (`cornerRejectedDispatched=0 badFull=0 subBlockFails=0 sweepFails=0`), and 4 planted-bug mutations all fail. Default `RasterMode::Span` is unchanged; ARM64/WASM untested. A separate x86-64 Linux Rattle crate models the integer (`ℤ`) affine edge test and 4-corner classifier on fork branch [`rattle-opt`](https://github.com/offlineartisan/SoftwareRenderer/tree/6478f4d7fb6d44748c2138097ed8ab59085ad57f/rattle_opt), and does not cover the merged C++ patch.
- **End-user & downstream benefit:** `RasterMode::Block` and `RasterMode::Adaptive` callers stop losing sub-block triangles whose four corners each pass one edge, skip shading empty corner-rejected blocks, and gain a headless regression test with zero new dependencies.

### 21. `ssmichael1/satkit` — [PR #313](https://github.com/ssmichael1/satkit/pull/313) (Rust performance, integration PR [#316](https://github.com/ssmichael1/satkit/pull/316) open)

- **Timeline (16h 55m):** Opened `2026-12-27 05:58 UTC` (`6cb9eaae`, `+2098/-368`, `src/earthgravity.rs`) → maintainer `@ssmichael1` replied at `22:52 UTC` (+16h 54m), retargeted base to `gravity-opt` at `22:53:29 UTC`, and squash-merged at `22:53:42 UTC` (`ce8a43fa`) with zero revision rounds. Five follow-up commits on `gravity-opt` (`51645ad6`–`15858b15`, `22:56–23:12 UTC`) privatize the gravity tables, split kernels into modules, specialize AArch64 through degree 12, and add order-preserving NEON, all staged in open integration PR [#316](https://github.com/ssmichael1/satkit/pull/316) (`gravity-opt` → `main`, 14/14 CI checks green; no release yet).
- **Benchmarks:**
  - *PR body (Ryzen 9 7900X3D, core 1, `rustc 1.100.1 --release`, `EGM2008` across 5 LEO/MEO/GEO positions, 25 interleaved A/B rounds):* `Gravity::accel` **1.42×–3.69×** (`deg 4/4` `82.07 → 57.74 ns`, `deg 40/40` `2,530.31 → 863.96 ns`, `deg 70/70` `10,496.43 → 3,080.55 ns`, `deg 70/30` `6,032.02 → 1,634.98 ns`); `Gravity::accel_and_partials` **1.24×–3.79×** (`deg 4/4` `178.49 → 143.50 ns`, `deg 40/40` `6,018.88 → 1,935.18 ns`, `deg 70/70` `17,513.51 → 4,624.72 ns`). Max relative error `≤ 1.44e-14` (`0.00e0` on zonal-only `20/0` and `accel 1/1`); `27/27` `earthgravity`, `4/4` `utils::embedded`, and `45/45` integration tests passed.
  - *Maintainer follow-up on `#316` (Apple Silicon, `rustc 1.101.0`, NEON `15858b15` on top of `#313` + degree-12 tuning `694c8e0e`):* Pre-`#313` parity `< 6e-15` rel. err. (`695` tests passed); explicit NEON added **1.25×** on `70/70` accel (`4,130.1 → 3,305.1 ns`) and **1.16×** on 7-day 70/70 LEO orbit propagation (`375.4 → 324.2 ms`), matching `694c8e0e` bit-for-bit across `10,220` checks.
  - *Caveats:* PR `#313` numbers are single-core x86-64 kernel microbenchmarks only; `#313` is on `gravity-opt` (not yet `main`), and follow-up `#316` makes `Gravity`'s internal tables private (breaking Rust API; Python API unchanged). No Rattle proof covers this change.
- **End-user & downstream benefit:** Cuts Cunningham recursion working memory from two `74×74` matrices (`87.6 KB`) to 3- or 5-row sub-diagonal ring buffers (`3.6 KB` / `6.0 KB`) and adds runtime-dispatched AVX2+FMA for `satkit`'s high-precision Earth-gravity orbit propagator (~206k crates.io downloads, plus PyPI `satkit`).

### 22. `tsotchke/quantum_rng` — [PR #8](https://github.com/tsotchke/quantum_rng/pull/8) (C performance; merged then reverted)

- **Timeline (13h 35m to merge; reverted +5m):** Opened `2026-12-27 06:04 UTC` (`4bb2a558`, `+2831/-1038`, 5 files) → approved by owner `@tsotchke` at `19:38:48 UTC` (+13h 35m) after Apple Silicon arm64 verification (`3,925/3,925` parity, ASan+UBSan clean, `qrng_v3_test` 18/18 with `CHSH=2.8464`, 3 non-blocking follow-up notes) → squash-merged into `master` at `19:38:51 UTC` (`8392c392`). At `19:43:42 UTC`, post-merge `linux-x64` CI passed `gate_simd_parity_test` (`3,925/3,925`) but failed compiling untouched `examples/quantum/phase3_phase4_benchmark.c` (missing `#include <string.h>` on Ubuntu 26.04 / GCC 15.2.0); 8 seconds later at `19:43:50 UTC`, `@tsotchke` reverted `8392c392` (`543bac20`, no comment/reason given), and the revert's own `linux-x64` CI failed on the exact same `phase3_phase4_benchmark.c` error. ([Thank-you video](https://github.com/user-attachments/assets/f4d476a8-b83d-4885-9ea8-ab763a957b22))
- **Benchmarks (Ryzen 9 7900X3D, core 2, portable `-msse3`, runtime AVX2+FMA dispatch, median of 25 interleaved A/B rounds; PR body, no maintainer timing):**
  - *GCC 16.2.1 (`-Ofast -flto -ffast-math -funroll-loops -fPIC -msse3`):* `mixed_circuit` (16q) `22,192.5 → 2,556.2 µs` (**8.68×**), `gate_ry` (16q) `18,975.9 → 716.4 µs` (**26.49×**), `gate_cz` **4.14×**, `gate_cy` **3.14×**, `gate_cnot` **2.68×**, `gate_hadamard` **1.37×**, `gate_qft + gate_iqft` (14q) **3.55×**, `quantum_state_partial_trace` (10q→4q ×20) `4,010.8 → 249.9 µs` (**16.05×**), `grover_search` (14q) **1.48×**, `qrng_v3_sim_core` (8q) **1.44×**, `simd_normalize_amplitudes` **1.08×**.
  - *Clang 23.1.5 (`-O3` equivalent `-msse3`):* `mixed_circuit` `6,209.4 → 2,606.7 µs` (**2.38×**), `gate_ry` **3.22×**, `gate_cz` **4.93×**, `gate_cnot` **4.33×**, `gate_cy` **4.31×**, `gate_hadamard` **1.80×**, `gate_qft + gate_iqft` **3.65×**, `quantum_state_partial_trace` `3,546.7 → 243.5 µs` (**14.57×**), `grover_search` **1.77×**, `qrng_v3_sim_core` **1.97×**, `simd_normalize_amplitudes` **1.14×**.
  - *Parity & caveats:* Max diffs `0.00e+00` on CNOT/CZ/CY/Hadamard/Grover/normalize/cumulative search/`qrng_v3_sim_core`, up to `8.22e-15` on `mixed_circuit` and `1.92e-13` on `simd_sum_squared_magnitudes`. No ARM64 or non-AVX2 speed timings; no Rattle proof covers this C patch.
- **End-user & downstream benefit:** While active on `8392c392`, default portable `-msse3` x86-64 builds ran AVX2+FMA automatically on capable CPUs with zero API or `Makefile` flag changes, safe integer-domain sign flips under `-ffast-math`, duplicate-qubit validation in partial trace, and a 3,925-check parity test wired into `make test`. Currently inactive on `master` due to revert `543bac20`.

### Work maintainers picked up

- **`jettify/uf-ahrs`** — The maintainer [ported parts of #63](https://github.com/jettify/uf-ahrs/pull/63#issuecomment-7967445918) and merged [#64](https://github.com/jettify/uf-ahrs/pull/64). On their microcontroller, a Mahony IMU update took 933 cycles instead of 1,265. Madgwick went from 1,587 to 1,294 cycles and VQF from 4,531 to 3,709.
- **`HEnquist/rubato` ([PR #156](https://github.com/HEnquist/rubato/pull/156) merged `d9b12ad1`, from [#155](https://github.com/HEnquist/rubato/pull/155); and [PR #168](https://github.com/HEnquist/rubato/pull/168) merged `478c5156`, from [#161](https://github.com/HEnquist/rubato/pull/161)–[#166](https://github.com/HEnquist/rubato/pull/166)):** `#156` (opened `2026-12-22 10:19 UTC`, +9h 29m after `#155`, and merged into `master` by `@HEnquist` on `2026-12-27 21:05 UTC`, `+1258/-229`, 8 files) adopts the fused-sinc approach in smaller primitives (`blended_dot_2ch`, `dot_products_1ch`, `make_combined_sinc`), cutting maintainer-measured 256-tap chunk time by **-34% to -49%** stereo AVX / **-37% to -46%** SSE (Core Ultra 7 356H) and **-40% to -55%** stereo NEON (Snapdragon X Elite). Separately, `@HEnquist` [confirmed all six bugs](https://github.com/HEnquist/rubato/pull/161#issuecomment-8105370660) reported in `#161`–`#166`, pooled one-commit fixes into `#168`, and merged them into `master` on `2026-12-27 15:19 UTC` (including the live `Async` out-of-bounds read/panic on raised ratios, `output_frames_max` bound under large ratio swings, `Fft` NaN/overflow panics, `process_all_into_buffer` input-size re-reads, sinc grid-boundary rounding, and minimum `oversampling_factor` handling).
- **`orbitinghail/splinter-rs` ([PR #92](https://github.com/orbitinghail/splinter-rs/pull/92), open; replaces [#90](https://github.com/orbitinghail/splinter-rs/pull/90)):** Maintainer `@carlsverre` adopted our word-parallel run counting in `#92` (`Co-authored-by: offlineartisan`, CI green), cutting `count_bitmap_runs` from **215 ns to 4.5 ns** (256 bits) and **51.5 µs to 3.9 µs** (262,144 bits); note end-to-end `optimize()` is still dominated by `TreePartition::count_runs`.
- **`jurihock/qdft` ([PR #13](https://github.com/jurihock/qdft/pull/13) → [`6e53f31`](https://github.com/jurihock/qdft/commit/6e53f31bccd996c477fca53fcee3874914f8acea)):** `#13` opened `2026-12-21 22:04 UTC` → maintainer fixed non-portable `std::acos<double>(-1)` directly with `std::numbers::pi` at `2026-12-22 09:59 UTC` (+11h 55m) and closed `#13` at `10:02 UTC`, unblocking C++20 builds on strict standard libraries.

### Independent testing on open PRs

- **[TomoPy #678](https://github.com/tomopy/tomopy/pull/678) (open, branch frozen at `729946f` awaiting final maintainer review):** On single-core 2976 × 2976 APS 2-BM slices ([first loader-verified run](https://github.com/tomopy/tomopy/pull/678#issuecomment-7994792045)), filtered back projection ran **2.77× faster** on a Linux Xeon 6326 (`146.65 → 53.03 s`) and **2.89× faster** on an Apple M2 Pro, and 2-iteration ART fell from **360.06 s to 129.57 s**. On a [full 15 GB APS 2-BM volume](https://github.com/tomopy/tomopy/pull/678#issuecomment-8103235001) (`1500 angles × 1626 slices × 2976 cols`), `fbp` dropped from **4h 23m to 1h 00m** (**4.37×**, `ncore=16`, **17/17 SHA-256 bit-identical** under GCC `-ffp-contract=off`) on Xeon 6326 and **7h 54m to 1h 44m** (**4.61×**, `ncore=6`, expected Clang FMA diffs `≤ 2.9e-6`) on Apple M2 Pro, with peak RSS within ~2%.
- **[RaBitQ-Library #348](https://github.com/VectorDB-NTU/RaBitQ-Library/pull/348) (open):** Maintainer `@gouyt13` benchmarked the unrolled AVX2 distance kernels on an AVX-512 server (GCC 14, [comment](https://github.com/VectorDB-NTU/RaBitQ-Library/pull/348#issuecomment-8108297560)), observing **up to ~1.5× faster** runtime when data resides in L1 cache with roughly unchanged error, but **no consistent gain when codes are read from memory**; requested non-AVX-512 and end-to-end IVF/HNSW QPS benchmarks post-`0.11.0`.
- **[cmfrec #48](https://github.com/david-cortes/cmfrec/pull/48) (open):** Maintainer `@david-cortes` [confirmed](https://github.com/david-cortes/cmfrec/pull/48#issuecomment-8117873172) on `2026-12-27` that fusing four sparse-dense row updates in the SpMM, CG, and Cholesky loops brings "sizable speedups in different platforms and with different BLASes"; follow-up commit `43667f9` added the requested CMake/`setup.py` compile-time toggles, FMA/SIMD pragmas, and x86-64-v4 batch-4 vs batch-8 measurements.
- **[PaulStoffregen/Audio #508](https://github.com/PaulStoffregen/Audio/pull/508) (open):** Independent hardware verification on a physical **Teensy 4.1** by `@electron-rare` ([comment](https://github.com/PaulStoffregen/Audio/pull/508#issuecomment-8129068009), 18 deterministic 128-sample test cases) confirmed captures match the reference model sample-for-sample, eliminated out-of-range output excursions, and dropped `depth0` RMS error against the ideal delay from **1,866.8 LSB to 0.3 LSB**.
- **[brainflow #926](https://github.com/brainflow-dev/brainflow/pull/926) (open):** Independent testing on macOS arm64 Release by `@Dinten-dev` ([comment](https://github.com/brainflow-dev/brainflow/pull/926#issuecomment-8128441672), 1,460 burst-then-zeros signals, periods 2–250, every alignment) found **1,209/1,460** produced nonzero silence residuals on `master` vs **0/1,460** with the PR (`1M`-sample period-250 noise moved from `4.9 ms` to `6.6 ms`); `@ajmeier2` re-verified `e794ab0` on Apple Silicon ([comment](https://github.com/brainflow-dev/brainflow/pull/926#issuecomment-8130764136)) with `22/22` regression tests + `14` extra cases passing, **346,783/346,783** fully silent windows returning exact `0.0`, and a `1e-300` post-silence sample still detected.

## some rough edges
need a plan for evaluating proofs for reuse from contributors
the wanton hoovering up of proofs from rewrites can get a little sticky with gpl, see the copyleft skill.


## Building the toolchain

Only the proof and optimization work requires this step. Run `./start doctor` on your proof host first. You need x86-64 Linux with AVX2, 32 GiB of memory, GCC, rustup, Bash 4.4+, GNU coreutils, network access and [Bazelisk](https://bazel.build/install/bazelisk) installed as `bazel`. Allow four to six hours on 12 cores for a first build. The [bootstrap guide](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md#building-from-source) explains long silent periods.

Rattle's sources are Anthropic's and are not in this repository. `./start toolchain` downloads the pinned version (about 1 GB on disk) and applies [our AVX-512 patch](toolchain/README.md). Reuse an existing compiler when available.

```sh
./start toolchain
if [ ! -x rattle/build/rattle ]; then
  (cd antt && rustup target add x86_64-unknown-linux-musl) && (cd rattle && ./bootstrap.sh)
fi
```

Then check the shared proofs.

```sh
(cd proofs && bazel test --disk_cache="$HOME/.cache/rattle-bazel-disk-cache" //dsp_core/...)
```

## Relationship to Rattle

The language, compiler, proof assistant and processor model are Anthropic's work. We pin their sources and download them when needed. See [their README](https://github.com/anthropics/rattle#readme) for how Rattle works, its open questions and its security notes.

## License

[MIT License](LICENSE), except where a folder's `NOTICE` or license file says otherwise (Anthropic's guides in [`skills/rattle/`](skills/rattle/LICENSE) and [`skills/antt/`](skills/antt/LICENSE) and [`toolchain/avx512-evex.patch`](toolchain/LICENSE-APACHE-2.0) remain Apache-2.0). See [`NOTICE`](NOTICE) and the [licensing and copyleft policy](docs/dsp/LICENSING.md) (required reading before contributing to `proofs/dsp_core/` or using `rattlecage` on GPL/LGPL/AGPL/MPL repos).

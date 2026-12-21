---
series: "no-exposure > photocraft"
title: "The ship of slopethus"
date: 2026-12-17
description: "Rebuilding the ship while its still on the water is easier and more effective than ever. Using my new patented techn..."
tags:
  - TouchDesigner
  - Rust
  - offline-kit
---

Rebuilding the ship while its still on the water is easier and more effective than ever. Using my new patented techn...

So as it turns out, you don't even need Reverse engineer anything to get a lot out of good out of propriety software, espicially if it is extensible or supports plugins. Recently, espiecially given the capabilities of neon 4, rapidly creating software with a serious eye for performance is easy if you target the right things. That's where the ship of slopethus comes in, with some creative thinking, I managed to use the skeleton of the artcraft apps and move them to "pull based rendering".

I have worked as a web developer for about 10 years, but I would say my real life's passion is in creative technology. I am a huge fan of a program you may have heard of called TouchDesigner. It's a node based programming language bundled with a high-performance run time that does a million things well if you know how to use it. And of course, with the agentic development boon, our niche artist-programmer community has seen it's own vibe-nodeing craze. But honestly, I still like to use it without just spitting out a component with that does everything for me. Instead, I find that ai in my creative practice is much more focused on using it to generate specific tools that let me get hardware and software issues out of my way so I can keep moving and creating.

The other night, I was doing visuals for a show in tacoma. I was under the impression that the venue had a projector, but it turns out they didn't that night. So now everything I planned to do was out the window and my own projector was about an hour away. However I did have this trusty usb to dmx cable for the laser box I brought. They had this huge array of motorized dmx lights hooked up to this little 40 dollar amazon light switcher. I barely use dmx stuff, only really this year honestly. I vaguely understood that those lights were able to do way more than the box ever could. So I unhooked their box, plugged up and started asking neon if it could do me a solid here.

What I ended up went way better than I expected. I gave it the model number of the lights they had chained together and it generated this control panel right in touch designer, giving me a higher abstraction above fiddling with programming these lights. Then in no time I was performing an audio-reactive lightshow on a small fraction of gear compared to what a major stage lighting vendor would love to charge a venue. DMX is a weird protocol that seems to be a lot like why aws is obtuse at times, all about vendor lock in.

After I got back from this I started to really wonder how with the current class of models could push this approach. I started looking into running it on linux! Using Omarchy has been such a game changer with agents, and even though I'm running it under wine, it kinda just doesn't seem to matter. And the higher performance of the OS itself makes doing agent automated work way faster than their supported operating systems.

Okay and this has what to do with photocraft exactly? Well, A big advancement I made was in circumventing the pretty mid python scripting interface with with rust. On top of that, It could create whole custom uis, something that python can't. Then in some explorations, I had a thought "why doesn't more software use pull based rendering?". Something the software does that is a little strange the catchs beginners is how the performance of your patch can tank if you leave the viewer on the node open. This is because in a pull based rendering system, only what's getting rendered to the screen gets cooked.

So then, using my fancy new rust toolkit, I decided to try to move the whole of the artcraft projects into a pull based renderer. But the agents were struggling to get this working well because their engines just weren't build for it, so that's where this skill comes in.

```markdown
# td-gauntlet

Run the full TouchDesigner integration and optimization gauntlet against a set of Rust components in TDFam.

Reference implementation in this repository: `families/artcraft/` (see `families/artcraft/README.md` for the SHM daemon, Win64 `CPUMemoryTOP` bridge, hot-reloadable `offline-kit` panel crate, `td_native*.py` twins, and live TD verification). Consult those files directly for concrete APIs and build scripts rather than inventing parallel conventions.

## Vocabulary

- **hostile insertion**: Embed Rust into TouchDesigner through TDFam's pull plugin (`/dev/shm` pull daemon + thin Win64 `CPUMemoryTOP` bridge + TD COMP + minimal hot-reloadable `OfflineKitPanel` stub) with the smallest changes needed to the upstream Rust code.
- **pull-clean**: `0` Execute DATs, `0` idle cooks over static frames, `0` leaked daemon sessions on destroy, live hot reload without restarting TouchDesigner, and pixel-matching `.toe` save/reopen.
- **TD Native**: A sibling COMP built solely from stock TouchDesigner operators, GLSL, and bundled Python, exposing the exact same custom parameters and bound to the exact same `offline-kit` panel.
- **verified sweep**: A side-by-side parameter/workload sweep in an open TouchDesigner session (inside a disposable COMP that cleans up after itself) recording CPU cook p50/p95, GPU-synced E2E p50/p95 (`cook(force=True)` + `numpyArray(delayed=False)`), Rust daemon/SHM/upload breakdown, `idle_skips == 0`, and non-zero `max_pixel_delta` on every step.
- **disjoint ownership**: Each parallel worker owns an exclusive list of files and leaves workspace-wide compilation and test runs to the coordinator.

## Session discipline

- Keep one TouchDesigner session open on the user's designated display/workspace (see `families/artcraft/hypr_launch.py`) and iterate via versioned hot reload + disposable test COMPs. Restart TouchDesigner only when the compiled C++ bridge DLL changes.
- Verify `orchestrator_capabilities` once before the first `delegate_task` call so provider and model IDs are confirmed live.

## Steps

1. **Hostile insertion (minimal Rust embed).**
   Wrap every target Rust component into a TDFam family via a pull-driven `/dev/shm` daemon, thin Win64 `CPUMemoryTOP` bridge (with an Info CHOP exposing `cook_ms`, `shm_ms`, `upload_ms`, `cooks`, `idle_skips`), TD custom parameters derived from the component's controls, and a minimal hot-reloadable `OfflineKitPanel` stub (with auto-watch polling off by default). Keep upstream Rust edits strictly to what is required to expose headless pull rendering and serialization.
   **Done when:** Every target component cooks in live TouchDesigner, responds to parameter changes, and passes all **pull-clean** checks.

2. **Build matching `offline-kit` UIs.**
   Sync against the latest `offline-kit` checkout, then build each component's hot-reloadable panel UI matching its controls and interactive canvas/preview surface. Map every applicable TD custom parameter to the panel with single-step drag undo, expression/`DRIVEN` protection, right-click reset, and Operator Rack projection.
   **Done when:** Every component's panel renders distinctly offscreen and in live TouchDesigner, every applicable parameter round-trips bidirectionally, and **pull-clean** checks remain green.

3. **Stream TD Native reimplementations (Gemini 4 Neon).**
   The moment any individual component's UI is ready in Step 2, immediately read [`DELEGATION.md`](DELEGATION.md#wave-3-td-native-gemini-4-neon) and launch an async **Gemini 4 Neon** subagent for that component while continuing UI work on the remaining components. Each subagent builds a **TD Native** COMP wired to that component's existing `offline-kit` panel.
   **Done when:** Every component has a verified **TD Native** COMP responding to all mapped panel controls and gestures with `0` Execute DATs and `0` idle cooks.

4. **Benchmark Rust vs. TD Native head-to-head (baseline).**
   Build and run a **verified sweep** in the open TouchDesigner session comparing every Rust operator against its **TD Native** twin across identical parameter/gesture sweeps and realistic resolutions. Save raw JSON results (e.g., `bench_compare.json`) and present a baseline comparison table.
   **Done when:** Every component has recorded baseline Rust and TD Native timings with `idle_skips == 0`, zero errors, and verified non-zero `max_pixel_delta` on every sweep step.

5. **Run parallel Grok 4.7 performance audits (1 subagent = 1 report).**
   Read [`DELEGATION.md`](DELEGATION.md#wave-5-performance-audits-grok-47) and launch one read-only **Grok 4.7** subagent per component in parallel, passing each subagent the exact file paths (TD Native, Rust component, daemon/bridge) and its measured Step 4 benchmark numbers.
   **Done when:** Every component has returned a complete engineering report citing exact `file:line` bottlenecks and prioritized Rust remediations.

6. **Consolidate Grok reports into a prioritized plan.**
   Cross-reference all Grok 4.7 reports to extract recurring systemic bottlenecks (shared daemon/SHM transport, cache-boundary invalidation, serialization hashing, discarded headless chrome, missing pools/caches) alongside per-component wins. Deduplicate into a single prioritized remediation list (`P0` / `P1` / `P2`) partitioned into **disjoint ownership** slices (plus a coordinator slice for shared infrastructure).
   **Done when:** Every actionable Grok finding is accounted for in one prioritized list with explicit, non-overlapping file ownership per worker slice.

7. **Implement fixes with parallel Gemini 4 Neon subagents.**
   Read [`DELEGATION.md`](DELEGATION.md#wave-7-parallel-remediations-gemini-4-neon) and launch parallel **Gemini 4 Neon** subagents across the **disjoint ownership** slices. Apply shared-infrastructure changes in the coordinator once workers finish (or on separate files while they run), then run one unified release build, full Rust unit test suite, and live TD verification.
   **Done when:** Every prioritized remediation is landed, release binaries and panel DLLs build cleanly, all unit tests pass, and **pull-clean** verification passes.

8. **Re-run the head-to-head benchmark.**
   Execute the exact same Step 4 **verified sweep** in TouchDesigner against the optimized Rust operators (same sweeps, resolutions, and sync methodology). Report a side-by-side table showing Baseline Rust, Optimized Rust, TD Native, and speedup ratios, confirming pixel fidelity and **pull-clean** invariants.
   **Done when:** Every component has before/after Rust vs. TD Native measurements recorded on disk with zero errors, zero idle cooks, and verified pixel deltas.
```

The basic idea here is that I don't have access to a better pull based renderer than touchdesigner. By creating basically a bad component by just placing the code in this hostile env, I can compare it to an optimized td implementation and then use the differences to find where the code just doesn't vibe well with this type of rendering. And every time I did this led to a precipitous drop in measured latencies. Then, I now have a pure rust program battle tested against the amazing engineering of our friends up in toronto.

Offline-kit, another piece here is my new native rust library that mirrors gpui conventions but actually started out as me ripping the ui layer out of godot and wrapping it. Now its a pure rust package. I think theres a lot of room right now to find clever ways to remix things in a way that still takes considerable technical aptitude and creativity. Personally I find these tools very empowering in my art and professional work. They actually make me feel like the two are converging in a way I never expected.

You can check out my tools on my website [offlineartisan.com](/).

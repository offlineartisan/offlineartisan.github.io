'use client';

import styles from './LimboMosh.module.css';

import * as React from 'react';
import {useLocation} from 'react-router';

import {isFieldPaused, onFieldChange, setFieldStatic} from '~/lib/field';
import {MOSH_LIVE} from '~/lib/mosh-params';

/**
 * LimboMosh — the readout that never refreshes.
 *
 * A video codec stores whole pictures (I-frames) and, between them, frames that
 * carry only motion (P-frames): "the blocks that were here have moved there",
 * with no pixel data of their own. Feed a decoder the P-frames and withhold the
 * I-frame and it does exactly as it is told — it drags the last picture it had
 * around the screen forever, because nothing ever arrives to correct it. That
 * is datamoshing, and it is the whole of this component.
 *
 * It replaces `LimboField`, whose strikes landed and decayed in place, and
 * `RealityFault`, which sheared the real page. The signal still arrives here;
 * it simply never resolves, and the frame keeps showing where it has been.
 *
 * ── LAYERING ──────────────────────────────────────────────────────────────
 *
 * One fixed layer in the background, behind the content, masked off anything
 * that is not a surface. Nothing on this site touches the DOM.
 *
 * ── THE THREE PASSES ──────────────────────────────────────────────────────
 *
 *   1. MOSH   reads the previous buffer, displaces it by a block-quantised
 *             motion field, decays it, and adds whatever new signal arrived.
 *             Writes to the other buffer.
 *   2. SWAP   the two buffers exchange roles. This is the feedback.
 *   3. PRESENT blits the current buffer to the canvas, discarding the
 *             rectangles of anything marked exempt.
 *
 *NOTE: The holes are punched at PRESENT, never into the buffer. Punching the
 *NOTE: buffer would carve permanent voids that the next frame then smears
 *NOTE: across the screen — the mask would become part of the picture, and the
 *NOTE: shape of a thumbnail would go crawling off across the page.
 */

/** Buffer pixels per CSS pixel. Half resolution on GPU, quarter on software. */
const RENDER_SCALE = 0.5;
const SOFTWARE_RENDER_SCALE = 0.25;

/** Uniform array size. GLSL needs a fixed cap. */
const MAX_HOLES = 16;

const EXEMPT_SELECTOR = '[data-limbo-exempt]';

/** Frames between re-measurements of the exempt set (~1 second at 10fps). */
const EXEMPT_RESAMPLE_FRAMES = 10;

/** How fast input velocity falls back to nothing, per frame. */
const VELOCITY_DECAY = 0.9;

/** How fast a keyframe's authority fades, per frame. */
const IFRAME_DECAY = 0.86;

/** Slowdown factor applied to both frame cadence and shader time. */
const ANIMATION_SLOWDOWN = 3;

/**
 * Target animation cadence on hardware GPUs (10fps = 3x slower than 30fps).
 * Scaling both cadence and `uTime` keeps per-step decay and smear proportions
 * identical while running three times slower in wall-clock time.
 */
const FRAME_INTERVAL_MS = (1000 / 30) * ANIMATION_SLOWDOWN;

/**
 * Software WebGL rasterizers. A continuous full-screen feedback shader on CPU
 * threads (e.g. headless Chrome with SwiftShader, VMs without GPU) saturates
 * multiple cores; hold those contexts to a single settled frame instead.
 */
const SOFTWARE_RENDERER =
  /swiftshader|llvmpipe|softpipe|lavapipe|software|mesa offscreen|microsoft basic render|vmware|virtualbox|subzero/i;

function isSoftwareContext(gl: WebGLRenderingContext): boolean {
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = debug
    ? String(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) ?? '')
    : String(gl.getParameter(gl.RENDERER) ?? '');
  return SOFTWARE_RENDERER.test(renderer);
}

/**
 * Passes needed for frame 0 to decay below 1/255 in an 8-bit buffer. At the
 * shipped decay (0.79) this is 24 passes instead of 90 — visually identical
 * and nearly four times cheaper on startup.
 */
function settlePasses(): number {
  const decay = Math.min(0.98, Math.max(0.1, MOSH_LIVE.decay));
  const byDecay = Math.ceil(Math.log(1 / 255) / Math.log(decay));
  return Math.min(90, Math.max(24, byDecay));
}

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

/*
  The mosh pass.

 NOTE: `disp`, not `step` — `step()` is a GLSL builtin and shadowing it makes
 NOTE: the emission line below fail to compile on some drivers and silently
 NOTE: misbehave on others.
*/
const MOSH_FRAG = `
precision highp float;

uniform sampler2D uPrev;
uniform vec2 uRes;
uniform float uTime;
uniform float uBlock;
uniform float uMotion;
uniform float uDecay;
uniform float uNoiseEat;
uniform float uDrift;
uniform float uInput;
uniform float uEmission;
uniform float uSplit;
uniform float uGrain;
uniform float uMaxLuma;
uniform vec2 uVel;
uniform float uIFrame;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

/* Two offset sine lattices differentiated against each other: the field curls
   and folds rather than streaming in parallel lines. */
vec2 flow(vec2 p, float t) {
  float s = 3.1;
  float a = sin(p.x * s + t * 0.7) + cos(p.y * s * 1.3 - t * 0.5);
  float b = cos(p.x * s * 1.1 - t * 0.4) + sin(p.y * s * 0.9 + t * 0.6);
  return vec2(b, -a);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;

  /* The macroblock this pixel belongs to. Motion is decided once per block and
     applied to every pixel in it — that quantisation is the effect. Per-pixel
     motion would be a warp, not a mosh. */
  vec2 blocks = max(uRes / max(uBlock, 1.0), vec2(1.0));
  vec2 buv = (floor(uv * blocks) + 0.5) / blocks;

  vec2 mot = flow(buv, uTime) * uDrift;
  mot += uVel * uInput;
  mot *= uMotion;

  /* Compression loss. Noise is subtracted from the magnitude rather than added
     to the vector, so weak motion is destroyed outright and strong motion is
     merely damaged — which is why moshed video tears in patches instead of
     shimmering evenly. */
  float n = hash(buv + floor(uTime * 12.0));
  mot = max(abs(mot) - n * uNoiseEat, vec2(0.0)) * sign(mot);

  vec2 disp = mot * uBlock / uRes;

  /* Cyan leads, magenta trails: the channels are sampled at three points along
     the direction of travel, so a smear comes apart into colour instead of
     staying grey. Limbo's split, caused by a codec here rather than by
     radiation. */
  vec2 dir = normalize(disp + vec2(1e-5));
  vec2 sp = dir * (uSplit / uRes.x);
  float r = texture2D(uPrev, uv + disp - sp).r;
  float g = texture2D(uPrev, uv + disp).g;
  float b = texture2D(uPrev, uv + disp + sp).b;
  vec3 recycled = vec3(r, g, b) * uDecay;

  /* Arrival: the only pixels in this frame that are not a smear of older ones.

     TWO SOURCES, and the second one is what makes this read as datamosh rather
     than as a few dots being dragged about. A codec smears *a picture*; with
     nothing but sparse hits there is no picture, only debris with trails. So:

       BED   a faint, always-present field on the block lattice — the image the
             decoder is trying to hold on to. Never bright enough to read as
             content, dense enough that every part of the frame has something
             for the motion to take hold of.
       HITS  discrete arrivals on top, an order of magnitude brighter and far
             rarer. These are the events; the bed is the material.

     Take the bed away and the frame is empty between hits. Take the hits away
     and it is an even wash with no incident. */
  float seed = hash(buv * 7.31 + floor(uTime * 3.0) * 1.7);
  float bedSeed = hash(buv * 2.13 + floor(uTime * 0.7) * 3.1);

  vec3 tint = mix(vec3(0.55, 0.96, 1.0), vec3(1.0, 0.24, 0.78), step(0.5, hash(buv * 3.7)));

  float bed = smoothstep(0.35, 1.0, bedSeed) * uEmission * 0.85;
  /* Per-block intensity, so arrivals are not all the same brightness — a field
     of identical full-strength squares reads as UI, not as signal. */
  float hit = step(1.0 - uEmission * 0.4, seed) * (0.45 + 0.55 * hash(buv * 11.7));

  vec3 fresh = (bed + hit) * tint;

  vec3 col = recycled + fresh;

  col += (hash(uv * uRes + uTime) - 0.5) * uGrain * 0.1;

  /* A keyframe. Everything the buffer was holding is discarded and the picture
     starts again from what just arrived. */
  col = mix(col, fresh, uIFrame);

  /* Clamp Rec. 709 luminance while preserving hue so overlapping channels
     cannot accumulate into white flashes. */
  col = max(col, vec3(0.0));
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  if (luma > uMaxLuma) {
    col *= uMaxLuma / luma;
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

/*
  The present pass: the buffer to the screen, minus the content.

 NOTE: `discard` rather than writing black. Under `mix-blend-mode: screen` black
 NOTE: is the no-op, so writing it would look identical *here* — but it would
 NOTE: stop being identical the moment the blend mode changed, and a mask that
 NOTE: only works under one compositing rule is a trap for whoever changes it.
*/
const PRESENT_FRAG = `
precision highp float;

uniform sampler2D uBuf;
uniform vec2 uRes;
uniform float uTime;
uniform float uMaxLuma;
uniform float uNoiseOpacity;
uniform int uHoleCount;
uniform vec4 uHoles[${MAX_HOLES}];

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 px = gl_FragCoord.xy;

  for (int i = 0; i < ${MAX_HOLES}; i++) {
    if (i >= uHoleCount) break;
    vec4 h = uHoles[i];
    if (px.x >= h.x && px.x <= h.x + h.z && px.y >= h.y && px.y <= h.y + h.w) {
      discard;
    }
  }

  vec3 col = texture2D(uBuf, px / uRes).rgb;
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  if (luma > uMaxLuma) {
    col *= uMaxLuma / luma;
  }

  /* Composite subtle random static noise for a murky, imperfect texture. */
  vec2 noiseShift = vec2(fract(uTime * 17.3) * 513.7, fract(uTime * 29.1) * 719.3);
  float noise = hash(px + noiseShift);
  col = mix(col, vec3(noise), uNoiseOpacity);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

interface Target {
  fb: WebGLFramebuffer;
  tex: WebGLTexture;
}

export function LimboMosh() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const {pathname} = useLocation();
  const keyframeRef = React.useRef(0);

  //NOTE: A route change is a keyframe. It is the one moment on this site where
  //NOTE: a genuinely new picture arrives, so it is the only honest place to let
  //NOTE: the decoder catch up.
  React.useEffect(() => {
    keyframeRef.current += 1;
  }, [pathname]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const contextOptions: WebGLContextAttributes = {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: 'low-power',
    };

    // Probe for a hardware context first. If the browser rejects under
    // `failIfMajorPerformanceCaveat`, fall back so we can still draw one
    // settled frame, but mark it as software so the rAF loop never runs.
    let software = false;
    let gl = canvas.getContext('webgl', {
      ...contextOptions,
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) {
      gl = canvas.getContext('webgl', contextOptions);
      software = true;
    }

    //NOTE: No WebGL, no field. The page is a portfolio and reads perfectly
    //NOTE: without one; a canvas that cannot draw simply stays empty.
    if (!gl) {
      setFieldStatic(true);
      return;
    }

    // Flags like Chrome's `--enable-unsafe-swiftshader` override
    // `failIfMajorPerformanceCaveat`, so also inspect the renderer string.
    if (!software && isSoftwareContext(gl)) {
      software = true;
    }
    setFieldStatic(software);

    const scale = software ? SOFTWARE_RENDER_SCALE : RENDER_SCALE;
    const scaleRatio = scale / RENDER_SCALE;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    /*
      Held still: the system asks for reduced motion, WebGL is software-backed,
      or the visitor pressed the pause control in the footer. All get the same
      picture, a settled frame, and no loop.
    */
    const still = () => reduced.matches || software || isFieldPaused();

    let frame = 0;
    let lastDraw = 0;
    let lastTime = 12.7;
    let unmounted = false;
    let ticks = 0;
    let seenKeyframe = keyframeRef.current;

    let width = 1;
    let height = 1;

    /** Input velocity, in blocks-ish units, decaying toward nothing each frame. */
    const vel: [number, number] = [0, 0];
    let lastScrollY = window.scrollY;
    let iframe = 1;

    //NOTE(jimmylee): Reuse one fixed Float32Array across frames instead of
    //NOTE(jimmylee): allocating a new typed array and slice on every rAF tick.
    const holeData = new Float32Array(MAX_HOLES * 4);
    let holeCount = 0;

    function compile(type: number, src: string): WebGLShader | null {
      if (!gl) return null;
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        //NOTE: Logged rather than thrown. A shader that will not build must not
        //NOTE: take the page down with it.
        console.warn('[LimboMosh] shader failed:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    function link(fragSrc: string): WebGLProgram | null {
      if (!gl) return null;
      const vs = compile(gl.VERTEX_SHADER, VERT);
      const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
      if (!vs || !fs) return null;
      const program = gl.createProgram();
      if (!program) return null;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.bindAttribLocation(program, 0, 'aPos');
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn('[LimboMosh] link failed:', gl.getProgramInfoLog(program));
        return null;
      }
      return program;
    }

    const moshProgram = link(MOSH_FRAG);
    const presentProgram = link(PRESENT_FRAG);
    if (!moshProgram || !presentProgram) {
      setFieldStatic(true);
      return;
    }

    const uniform = (p: WebGLProgram, name: string) => gl.getUniformLocation(p, name);

    const uMosh = {
      prev: uniform(moshProgram, 'uPrev'),
      res: uniform(moshProgram, 'uRes'),
      time: uniform(moshProgram, 'uTime'),
      block: uniform(moshProgram, 'uBlock'),
      motion: uniform(moshProgram, 'uMotion'),
      decay: uniform(moshProgram, 'uDecay'),
      noiseEat: uniform(moshProgram, 'uNoiseEat'),
      drift: uniform(moshProgram, 'uDrift'),
      input: uniform(moshProgram, 'uInput'),
      emission: uniform(moshProgram, 'uEmission'),
      split: uniform(moshProgram, 'uSplit'),
      grain: uniform(moshProgram, 'uGrain'),
      maxLuma: uniform(moshProgram, 'uMaxLuma'),
      vel: uniform(moshProgram, 'uVel'),
      iframe: uniform(moshProgram, 'uIFrame'),
    };

    const uPresent = {
      buf: uniform(presentProgram, 'uBuf'),
      res: uniform(presentProgram, 'uRes'),
      time: uniform(presentProgram, 'uTime'),
      maxLuma: uniform(presentProgram, 'uMaxLuma'),
      noiseOpacity: uniform(presentProgram, 'uNoiseOpacity'),
      holeCount: uniform(presentProgram, 'uHoleCount'),
      holes: uniform(presentProgram, 'uHoles'),
    };

    // A single triangle large enough to cover the clip volume.
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    let targets: Target[] = [];
    let front = 0;

    function makeTarget(w: number, h: number): Target | null {
      if (!gl) return null;
      const tex = gl.createTexture();
      const fb = gl.createFramebuffer();
      if (!tex || !fb) return null;

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      /*
        CLAMP_TO_EDGE, and it is load-bearing: displaced samples routinely land
        outside the buffer, and REPEAT would wrap the smear around to the far
        edge — a stripe of the left margin appearing on the right, which reads
        as a bug rather than as decay.

       NOTE: LINEAR, not NEAREST. The blocks are already quantised by the
       NOTE: shader; filtering the fetch softens the *trail* without softening
       NOTE: the block edges, which is the difference between a smear and a
       NOTE: staircase.
      */
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);

      return {fb, tex};
    }

    function releaseTargets() {
      if (!gl) return;
      for (const t of targets) {
        gl.deleteFramebuffer(t.fb);
        gl.deleteTexture(t.tex);
      }
      targets = [];
    }

    function sampleExempt() {
      const nodes = document.querySelectorAll(EXEMPT_SELECTOR);
      const vh = window.innerHeight;
      let count = 0;

      for (const node of nodes) {
        if (count >= MAX_HOLES) break;
        const rect = node.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        if (rect.bottom < 0 || rect.top > vh) continue;

        const base = count * 4;
        holeData[base] = rect.left * scale;
        holeData[base + 1] = (vh - rect.bottom) * scale;
        holeData[base + 2] = rect.width * scale;
        holeData[base + 3] = rect.height * scale;
        count++;
      }

      holeCount = count;
    }

    function measure() {
      if (!canvas || !gl) return;

      const w = Math.max(1, Math.floor(window.innerWidth * scale));
      const h = Math.max(1, Math.floor(window.innerHeight * scale));
      if (w === width && h === height && targets.length === 2) return;

      width = w;
      height = h;
      canvas.width = w;
      canvas.height = h;

      releaseTargets();
      const a = makeTarget(w, h);
      const b = makeTarget(w, h);
      if (!a || !b) return;
      targets = [a, b];
      front = 0;

      // A resize is a keyframe: the old buffer is the wrong size and its
      // contents are the wrong picture.
      iframe = 1;
      sampleExempt();
    }

    function stepMosh(now: number, animate: boolean) {
      if (!gl || targets.length !== 2) return;

      const t = now / (1000 * ANIMATION_SLOWDOWN);
      const p = MOSH_LIVE;

      if (seenKeyframe !== keyframeRef.current) {
        seenKeyframe = keyframeRef.current;
        iframe = 1;
      }

      const src = targets[front];
      const dst = targets[1 - front];

      // ── MOSH ────────────────────────────────────────────────────────────
      gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
      gl.viewport(0, 0, width, height);
      gl.useProgram(moshProgram);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, src.tex);
      gl.uniform1i(uMosh.prev, 0);

      const time = animate ? t : 12.7;
      lastTime = time;
      gl.uniform2f(uMosh.res, width, height);
      gl.uniform1f(uMosh.time, time);
      gl.uniform1f(uMosh.block, p.block * scaleRatio);
      gl.uniform1f(uMosh.motion, p.motion);
      gl.uniform1f(uMosh.decay, p.decay);
      gl.uniform1f(uMosh.noiseEat, p.noiseEat);
      gl.uniform1f(uMosh.drift, p.drift);
      gl.uniform1f(uMosh.input, p.input);
      gl.uniform1f(uMosh.emission, p.emission);
      gl.uniform1f(uMosh.split, p.split * scaleRatio);
      gl.uniform1f(uMosh.grain, p.grain);
      gl.uniform1f(uMosh.maxLuma, p.maxLuma);
      gl.uniform2f(uMosh.vel, vel[0], vel[1]);
      gl.uniform1f(uMosh.iframe, iframe);

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      front = 1 - front;

      // Input and keyframe authority both fall back toward nothing.
      vel[0] *= VELOCITY_DECAY;
      vel[1] *= VELOCITY_DECAY;
      iframe *= IFRAME_DECAY;
      if (iframe < 0.002) iframe = 0;
    }

    function present() {
      if (!gl || targets.length !== 2) return;

      // ── PRESENT ─────────────────────────────────────────────────────────
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(presentProgram);

      const p = MOSH_LIVE;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, targets[front].tex);
      gl.uniform1i(uPresent.buf, 0);
      gl.uniform2f(uPresent.res, width, height);
      gl.uniform1f(uPresent.time, lastTime);
      gl.uniform1f(uPresent.maxLuma, p.maxLuma);
      gl.uniform1f(uPresent.noiseOpacity, p.noiseOpacity);

      gl.uniform1i(uPresent.holeCount, holeCount);
      if (holeCount > 0) {
        gl.uniform4fv(uPresent.holes, holeData);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function draw(now: number, animate: boolean) {
      stepMosh(now, animate);
      present();
    }

    function loop(now: number) {
      if (document.hidden) {
        frame = 0;
        return;
      }
      if (lastDraw && now - lastDraw < FRAME_INTERVAL_MS - 1) {
        frame = requestAnimationFrame(loop);
        return;
      }
      lastDraw = now;
      if (ticks % EXEMPT_RESAMPLE_FRAMES === 0) sampleExempt();
      ticks++;
      draw(now, true);
      frame = requestAnimationFrame(loop);
    }

    function start() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastDraw = 0;
      measure();

      if (still()) {
        /*
          A settled frame rather than a still one. Run enough feedback passes
          into the offscreen buffers to converge, then present once.
        */
        iframe = 1;
        const passes = settlePasses();
        for (let i = 0; i < passes; i++) stepMosh(i * 16.7, false);
        present();
        return;
      }

      if (!document.hidden) {
        frame = requestAnimationFrame(loop);
      }
    }

    function onResize() {
      const nextW = Math.max(1, Math.floor(window.innerWidth * scale));
      const nextH = Math.max(1, Math.floor(window.innerHeight * scale));
      if (nextW === width && nextH === height && targets.length === 2) return;
      start();
    }

    /*
      The pause control. Pausing keeps the frame that is on screen: the loop
      stops and the picture is presented once more, so what the visitor paused
      is what stays. Resuming picks the loop up from there.
    */
    function onPauseChange() {
      if (reduced.matches || software) return;
      if (isFieldPaused()) {
        cancelAnimationFrame(frame);
        frame = 0;
        present();
      } else if (!frame && !document.hidden) {
        lastDraw = 0;
        frame = requestAnimationFrame(loop);
      }
    }

    function onVisibilityChange() {
      if (still()) return;
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        lastDraw = 0;
        frame = requestAnimationFrame(loop);
      }
    }

    function onScroll() {
      const y = window.scrollY;
      const dy = y - lastScrollY;
      lastScrollY = y;
      vel[1] += dy / 260;
      if (still()) {
        const hadHoles = holeCount > 0;
        sampleExempt();
        if (hadHoles || holeCount > 0) present();
      }
    }

    function onPointer(event: PointerEvent) {
      vel[0] += event.movementX / 900;
      vel[1] -= event.movementY / 900;
    }

    start();
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('pointermove', onPointer, {passive: true});
    document.addEventListener('visibilitychange', onVisibilityChange);
    reduced.addEventListener('change', start);
    const stopListening = onFieldChange(onPauseChange);

    return () => {
      stopListening();
      setFieldStatic(false);
      unmounted = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reduced.removeEventListener('change', start);
      releaseTargets();
      gl.deleteBuffer(quad);
      gl.deleteProgram(moshProgram);
      gl.deleteProgram(presentProgram);
      void unmounted;
    };
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
}

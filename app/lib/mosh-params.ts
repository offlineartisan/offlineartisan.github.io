/**
 * The datamosh field's tunable surface.
 *
 * One module, two readers: `LimboMosh` samples it every frame, and `MoshTuner`
 * mutates it live. A plain mutable object rather than React state on purpose —
 * the render loop must not re-render a component sixty times a second to read a
 * slider, and the tuner is a development instrument, not part of the page.
 *
 * ── WHAT DATAMOSHING ACTUALLY IS ──────────────────────────────────────────
 *
 * A video codec stores two kinds of frame. An I-frame is a whole picture. A
 * P-frame stores only *motion*: "the blocks that were here have moved there",
 * with no pixel data of its own. Play the P-frames without their I-frame and
 * the decoder faithfully drags the last picture it had around the screen
 * forever, because nothing ever arrives to correct it.
 *
 * That is the whole effect, and every parameter below is one term of it:
 * how big the blocks are, how far they are told to move, how much of the last
 * frame survives, and how much of the motion is lost to noise on the way.
 */

export interface MoshParam {
  /** The uniform this drives, without the `u` prefix used in GLSL. */
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  /** One line, shown under the slider. Says what it *is*, not what it does. */
  hint: string;
}

/**
 * The declared surface. The tuner builds itself from this array, so a new
 * uniform becomes a new slider by adding one entry — there is no second list
 * to keep in sync.
 */
export const MOSH_PARAMS: readonly MoshParam[] = [
  {
    key: 'block',
    label: 'Block',
    min: 4,
    max: 96,
    step: 1,
    hint: 'Macroblock edge, in pixels. The codec moves these, not pixels.',
  },
  {
    key: 'motion',
    label: 'Motion',
    min: 0,
    max: 4,
    step: 0.01,
    hint: 'How far a P-frame is told to drag what it already had.',
  },
  {
    key: 'decay',
    label: 'Retention',
    min: 0.7,
    max: 1,
    step: 0.001,
    hint: 'How much of the last frame survives into this one. 1.0 never forgets.',
  },
  {
    key: 'noiseEat',
    label: 'Loss',
    min: 0,
    max: 2,
    step: 0.01,
    hint: 'Noise subtracted from motion magnitude — the compression damage.',
  },
  {
    key: 'drift',
    label: 'Drift',
    min: 0,
    max: 3,
    step: 0.01,
    hint: 'The flow field under everything, so a still page is not a dead one.',
  },
  {
    key: 'input',
    label: 'Input',
    min: 0,
    max: 4,
    step: 0.01,
    hint: 'How much scroll and pointer velocity push the field around.',
  },
  {
    key: 'emission',
    label: 'Arrival',
    min: 0,
    max: 1,
    step: 0.005,
    hint: 'New signal entering the frame — the picture the smear is made of.',
  },
  {
    key: 'split',
    label: 'Split',
    min: 0,
    max: 6,
    step: 0.01,
    hint: 'Cyan leads, magenta trails. The channels come apart by this much.',
  },
  {
    key: 'grain',
    label: 'Grain',
    min: 0,
    max: 0.5,
    step: 0.005,
    hint: 'Quantisation noise on the readout floor.',
  },
  {
    key: 'maxLuma',
    label: 'Luma cap',
    min: 0.15,
    max: 1,
    step: 0.01,
    hint: 'Perceptual luminance ceiling to prevent white flashes.',
  },
  {
    key: 'noiseOpacity',
    label: 'Murk noise',
    min: 0,
    max: 0.25,
    step: 0.005,
    hint: 'Random static noise composited over the final frame.',
  },
];

export type MoshValues = Record<string, number>;

/**
 * The shipped look. **Found at the panel, not reasoned to** — these came back
 * from a tuning session and replaced the first guess wholesale.
 *
 * It is a different reading of the same shader, and worth naming because the
 * numbers do not look like the ones a person would write from the description.
 * Retention is low and loss is very high, so nothing smears far: motion is
 * mostly destroyed before it can drag anything. What survives is large,
 * heavily split, heavily grained blocks — damage rather than motion. A codec
 * failing to hold a picture at all, instead of one confidently dragging the
 * wrong picture around.
 *
 *NOTE: Retention below 1 is still what stops the buffer saturating to white. A
 *NOTE: feedback loop that keeps everything is a white screen within about four
 *NOTE: seconds, and at 0.79 there is a wide margin — this is nowhere near that
 *NOTE: edge, unlike the 0.94 it replaces.
 *
 *NOTE: `grain` is at the top of its declared range and `noiseEat` close to it.
 *NOTE: If either wants to go further the range in MOSH_PARAMS is the thing to
 *NOTE: raise, not this value — a default sitting on its own ceiling means the
 *NOTE: slider ran out before the look did.
 */
export const MOSH_DEFAULTS: MoshValues = {
  block: 64,
  motion: 0.35,
  decay: 0.79,
  noiseEat: 1.91,
  drift: 2.1,
  input: 0.55,
  emission: 0.12,
  split: 4.61,
  grain: 0.5,
  maxLuma: 0.42,
  noiseOpacity: 0.07,
};

/**
 * Named variants — the same shader at three different settlements.
 *
 * Not presets in the cosmetic sense: each is a different failure. `drift` is a
 * codec keeping up; `smear` is one that has lost its keyframes; `collapse` is
 * one that has stopped receiving anything at all and is eating its own output.
 */
export const MOSH_VARIANTS: Record<string, MoshValues> = {
  drift: {...MOSH_DEFAULTS},
  smear: {
    ...MOSH_DEFAULTS,
    block: 44,
    motion: 2.1,
    decay: 0.965,
    noiseEat: 0.32,
    drift: 1.35,
    emission: 0.2,
    split: 2.6,
  },
  collapse: {
    ...MOSH_DEFAULTS,
    block: 64,
    motion: 3.2,
    decay: 0.982,
    noiseEat: 0.14,
    drift: 2.1,
    input: 2.6,
    emission: 0.12,
    split: 4.2,
    grain: 0.02,
  },
};

/**
 * The live values. Mutated in place by the tuner, read every frame by the
 * field. Never replaced — the field holds this reference for the life of the
 * page.
 */
export const MOSH_LIVE: MoshValues = {...MOSH_DEFAULTS};

/** Copy a variant into the live object without swapping the reference. */
export function applyVariant(values: MoshValues): void {
  for (const key of Object.keys(values)) MOSH_LIVE[key] = values[key];
}

/**
 * The current settings as pasteable source, so a session at the sliders ends in
 * code rather than in a screenshot of some numbers.
 */
export function serializeMosh(values: MoshValues = MOSH_LIVE): string {
  const body = MOSH_PARAMS.map((p) => `  ${p.key}: ${values[p.key]},`).join('\n');
  return `export const MOSH_DEFAULTS: MoshValues = {\n${body}\n};`;
}

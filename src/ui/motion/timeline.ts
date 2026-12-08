// The spin of the mockup: a short wind-up back, then a fast spin that slows
// down, overshoots, and settles with the face to the front. While the result
// is unknown, the spin holds a steady speed and finishes whole turns, so that
// Otto still lands facing front when the result comes in.

const TAU = 2 * Math.PI;
const WIND_MS = 260;
const SPIN_MS = 2350;
const OVERSHOOT = 0.6;
const WIND_ANGLE = -0.5;
// The share of the slow-down after which Otto waits for the result.
const HOLD_AT = 0.2;
const HOLD_START_MS = WIND_MS + HOLD_AT * SPIN_MS;
// The first moment of the slow-down at which the face is back at the front.
const LAND_AT = 1 - OVERSHOOT / (OVERSHOOT + 1);

export interface SpinPose {
  readonly theta: number;
  readonly flare: number;
  // The share of the slow-down that has run, from 0 to 1.
  readonly progress: number;
  // The squash of the wind-up, 0 after it.
  readonly squash: number;
}

function ease(u: number): number {
  return 1 + (OVERSHOOT + 1) * (u - 1) ** 3 + OVERSHOOT * (u - 1) ** 2;
}

function easeSlope(u: number): number {
  return 3 * (OVERSHOOT + 1) * (u - 1) ** 2 + 2 * OVERSHOOT * (u - 1);
}

function sweep(turns: number): number {
  return turns * TAU - WIND_ANGLE;
}

// Radians per ms at the share u of the slow-down.
function speed(u: number, turns: number): number {
  return (sweep(turns) * easeSlope(u)) / SPIN_MS;
}

function flare(radiansPerMs: number): number {
  return Math.min(1, Math.max(0, radiansPerMs / 0.03));
}

// The time at the steady speed to add when the result comes in at `readyAt`
// ms after the spin starts. It is zero when the result is in before the hold.
export function holdFor(readyAt: number, turns: number): number {
  if (readyAt <= HOLD_START_MS) {
    return 0;
  }
  const turnMs = TAU / speed(HOLD_AT, turns);
  return Math.ceil((readyAt - HOLD_START_MS) / turnMs) * turnMs;
}

// When Otto lands, in ms after the spin starts.
export function landingTime(holdMs: number): number {
  return WIND_MS + holdMs + LAND_AT * SPIN_MS;
}

// When the slow-down has run in full, in ms after the spin starts.
export function spinEnd(holdMs: number): number {
  return WIND_MS + holdMs + SPIN_MS;
}

// The spin at `t` ms after it starts. `holdMs` is null while the result is unknown.
export function spinAt(
  t: number,
  turns: number,
  holdMs: number | null,
): SpinPose {
  if (t < WIND_MS) {
    const w = Math.max(0, t) / WIND_MS;
    return {
      theta: WIND_ANGLE * (0.5 - 0.5 * Math.cos(Math.PI * w)),
      flare: 0,
      progress: 0,
      squash: 0.035 * Math.sin(Math.PI * w),
    };
  }
  const slowDown = (u: number, extraTurns: number): SpinPose => ({
    theta: WIND_ANGLE + extraTurns * TAU + sweep(turns) * ease(u),
    flare: flare(speed(u, turns)),
    progress: u,
    squash: 0,
  });
  if (t < HOLD_START_MS) {
    return slowDown((t - WIND_MS) / SPIN_MS, 0);
  }
  const holdSpeed = speed(HOLD_AT, turns);
  if (holdMs === null || t < HOLD_START_MS + holdMs) {
    return {
      theta:
        WIND_ANGLE +
        sweep(turns) * ease(HOLD_AT) +
        holdSpeed * (t - HOLD_START_MS),
      flare: flare(holdSpeed),
      progress: HOLD_AT,
      squash: 0,
    };
  }
  const heldTurns = Math.round((holdMs * holdSpeed) / TAU);
  const u = Math.min(1, HOLD_AT + (t - HOLD_START_MS - holdMs) / SPIN_MS);
  return slowDown(u, heldTurns);
}

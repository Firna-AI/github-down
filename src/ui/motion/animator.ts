import { DROP_SPREAD_MS, DROP_SWAP_MS, dropFrame } from "../otto/drop";
import { clamp, smooth } from "../otto/math";
import { REST_FRAME } from "../otto/otto";
import type { Otto } from "../otto/otto";
import { holdFor, landingTime, spinAt, spinEnd } from "./timeline";

const TAU = 2 * Math.PI;

export interface SpinRequest {
  readonly turns: number;
  // True once the face to land on is known.
  isReady(): boolean;
  // Otto faces front for the first time: set the look and show the result.
  onLand(): void;
  // A random value for the number while Otto spins.
  onScramble(value: number): void;
}

export interface Animator {
  spin(request: SpinRequest): void;
  // Otto at rest on his look: bob and sway, or one still frame with reduced motion.
  rest(): void;
}

export function createAnimator(
  otto: Otto,
  stage: Element,
  reducedMotion: boolean,
): Animator {
  let frameId = 0;
  let landTilt = 0;
  let visible = true;
  new IntersectionObserver((entries) => {
    visible = entries.at(-1)?.isIntersecting ?? visible;
  }).observe(stage);

  // Calls `step` once per frame with the ms since the first frame, until it returns true.
  function loop(step: (elapsed: number, now: number) => boolean): void {
    cancelAnimationFrame(frameId);
    let start: number | null = null;
    const frame = (now: number) => {
      start ??= now;
      if (step(now - start, now)) {
        return;
      }
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
  }

  function rest(): void {
    cancelAnimationFrame(frameId);
    const startTilt = landTilt;
    landTilt = 0;
    const draw = (elapsed: number, seconds: number) => {
      const look = otto.look;
      let tilt =
        startTilt *
        Math.exp(-elapsed / 320) *
        Math.cos((elapsed / 1000) * TAU * 1.7);
      if (look.wobble) {
        tilt += 4.5 * Math.sin(seconds * TAU * 0.75) * smooth(0, 600, elapsed);
      }
      const bob = reducedMotion ? 0 : Math.sin((seconds * TAU) / 3.6) * 4.5;
      otto.render({
        ...REST_FRAME,
        tilt: reducedMotion ? 0 : tilt,
        bob: look.lift + bob,
        mix: 1,
        time: reducedMotion ? 0 : seconds,
      });
    };
    draw(0, performance.now() / 1000);
    if (reducedMotion) {
      return;
    }
    loop((elapsed, now) => {
      if (visible) {
        draw(elapsed, now / 1000);
      }
      return false;
    });
  }

  function spin(request: SpinRequest): void {
    otto.setLook("neutral", { pop: false, postmortemLabel: "" });
    let holdMs: number | null = null;
    let landed = false;
    let landedAt = 0;
    let lastScramble = -Infinity;

    // One frame at t ms after the start. Returns true once Otto has settled.
    const step = (t: number): boolean => {
      if (holdMs === null && request.isReady()) {
        holdMs = holdFor(t, request.turns);
      }
      const pose = spinAt(t, request.turns, holdMs);
      if (!landed && holdMs !== null && t >= landingTime(holdMs)) {
        landed = true;
        landedAt = t;
        request.onLand();
      }
      const amp = landed
        ? 7 * Math.exp(-(t - landedAt) / 380)
        : 7 * smooth(0.2, 0.6, pose.progress);
      const tilt = amp * Math.sin((t / 1000) * TAU * 1.7);
      landTilt = amp;
      let mix = 0;
      let sx = 1 + pose.squash;
      let sy = 1 - pose.squash;
      if (landed) {
        const m = clamp((t - landedAt) / 560, 0, 1);
        mix = 1 + 2.2 * (m - 1) ** 3 + 1.2 * (m - 1) ** 2;
        const squash = Math.sin(Math.PI * clamp((t - landedAt) / 240, 0, 1));
        sy = 1 - 0.05 * squash;
        sx = 1 + 0.035 * squash;
      }
      const look = otto.look;
      // A look with a drop (the splat) needs longer than the usual settle.
      const settle = look.drop ? DROP_SWAP_MS + DROP_SPREAD_MS + 60 : 600;
      if (
        landed &&
        holdMs !== null &&
        t >= spinEnd(holdMs) &&
        t - landedAt > settle
      ) {
        return true;
      }
      if (!landed && t - lastScramble > 45 + 190 * (1 - pose.flare)) {
        lastScramble = t;
        request.onScramble(Math.floor(Math.random() * 100));
      }
      let bob = -14 * pose.flare + (landed ? look.lift * clamp(mix, 0, 1) : 0);
      let pivot = 430;
      if (landed && look.drop) {
        const drop = dropFrame(t - landedAt);
        bob += drop.bob;
        sx = drop.sx;
        sy = drop.sy;
        pivot = drop.pivot;
        otto.setSplat(drop.splat);
      }
      otto.render({
        theta: ((pose.theta % TAU) + TAU) % TAU,
        flare: pose.flare,
        mix,
        time: t / 1000,
        bob,
        tilt,
        sx,
        sy,
        pivot,
      });
      return false;
    };

    loop((elapsed) => {
      if (step(elapsed)) {
        rest();
        return true;
      }
      return false;
    });
  }

  return { spin, rest };
}

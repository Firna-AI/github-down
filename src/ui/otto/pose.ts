import { LIMB_BASES, TENTACLE_POINTS } from "./body";
import { resample } from "./curves";
import { at, points } from "./math";
import type { Point } from "./math";

// 0 is behind the head, 1 in front of it, 2 in front of the props.
export type Layer = 0 | 1 | 2;

export interface Limb {
  readonly points: readonly Point[];
  readonly layer: Layer;
  readonly sway: number;
}

export type Pose = readonly Limb[];

interface LimbChange {
  readonly pts: string;
  readonly layer?: Layer;
  readonly sway?: number;
}

// The resting curl of each tentacle after its base, in the front view.
const REST = [
  "272,306 280,344 292,378 310,396 326,390",
  "326,298 346,334 364,366 384,382 400,374",
  "334,282 372,306 400,338 420,364 434,360",
  "282,294 300,332 318,368 338,388 352,382",
  "198,294 180,332 162,368 142,388 128,382",
  "146,282 108,306 80,338 60,364 46,360",
  "154,298 134,334 116,366 96,382 80,374",
  "208,306 200,344 188,378 170,396 154,390",
];
const FRONT = new Set([0, 1, 6, 7]);

export function makePose(
  changes: Readonly<Partial<Record<number, LimbChange>>> = {},
): Pose {
  return LIMB_BASES.map((base, index) => {
    const change = changes[index];
    const spec = change?.pts ?? at(REST, index);
    return {
      points: resample([base, ...points(spec)], TENTACLE_POINTS),
      layer: change?.layer ?? (FRONT.has(index) ? 1 : 0),
      sway: change?.sway ?? 1,
    };
  });
}

import { at } from "./math";
import type { Point } from "./math";

// Otto lives in a 480 x 500 view box. His head is an ellipse around (CX, HCY),
// and his eight tentacles start on a ring under it.
export const CX = 240;
const HCY = 168;
const HRX = 124;
const HRY_TOP = 122;
const HRY_BOTTOM = 118;
const BASE_Y = 258;
const RING = 74;
const RING_TILT = 0.14;
const TENTACLE_LENGTH = 192;
export const TENTACLE_POINTS = 14;

// The angle of each tentacle around the ring, seen from above.
export const LIMB_ANGLES = Array.from(
  { length: 8 },
  (_, i) => ((i + 0.5) * Math.PI) / 4,
);

export const LIMB_BASES: readonly Point[] = LIMB_ANGLES.map((angle) => [
  CX + RING * Math.sin(angle),
  BASE_Y + RING * RING_TILT * Math.cos(angle),
]);

export const HEAD_PATH =
  "M240,46C312,46 364,98 364,168C364,222 336,258 304,272Q240,292 176,272C144,258 116,222 116,168C116,98 168,46 240,46Z";

const BODY_RGB = [255, 106, 85];
const BACK_RGB = [214, 74, 61];

// 21 shades from the far side of Otto (index 0) to the near side (index 20).
export const SHADES = Array.from({ length: 21 }, (_, k) => {
  const [r, g, b] = BODY_RGB.map((value, j) => {
    const back = at(BACK_RGB, j);
    return Math.round(back + ((value - back) * k) / 20);
  });
  return `rgb(${r},${g},${b})`;
});

export const BODY_SHADE = at(SHADES, 20);

// Freckles on the head: [angle around the head, y, radius].
export const SPOTS: readonly (readonly [number, number, number])[] = [
  [0.55, 88, 9],
  [-0.66, 98, 8],
  [0.98, 124, 10],
  [-1.08, 130, 9],
  [1.55, 96, 12],
  [-1.62, 104, 11],
  [2.1, 136, 14],
  [-2.2, 142, 13],
  [2.62, 88, 12],
  [-2.72, 94, 11],
  [3.12, 130, 15],
  [2.4, 200, 10],
  [-2.5, 206, 9],
  [1.92, 204, 8],
  [-1.86, 198, 8],
  [2.95, 58, 7],
  [-2.95, 190, 10],
];

// The half-width of the head at height y.
export function headHalfWidth(y: number): number {
  const ry = y < HCY ? HRY_TOP : HRY_BOTTOM;
  const k = (y - HCY) / ry;
  return HRX * Math.sqrt(Math.max(0, 1 - k * k));
}

// Writes the centreline of tentacle `limb` into `out` for a spin angle theta.
// At speed (flare near 1), the tentacles trail and flare out.
export function spinningLimb(
  out: readonly Point[],
  limb: number,
  theta: number,
  flare: number,
): void {
  const a0 = theta + at(LIMB_ANGLES, limb);
  const g0 = 0.12 + 0.72 * flare;
  const curl = 1.95 * (1 - 0.45 * flare);
  const step = TENTACLE_LENGTH / (TENTACLE_POINTS - 1);
  let r = RING;
  let y = BASE_Y;
  for (let k = 0; k < TENTACLE_POINTS; k++) {
    const u = k / (TENTACLE_POINTS - 1);
    const angle = a0 - 0.95 * flare * u;
    const point = at(out, k);
    point[0] = CX + r * Math.sin(angle);
    point[1] = y + r * RING_TILT * Math.cos(angle);
    const g = g0 + curl * Math.pow(u, 2.5);
    r += Math.sin(g) * step;
    y += Math.cos(g) * step;
  }
}

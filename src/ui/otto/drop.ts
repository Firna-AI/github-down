import { clamp } from "./math";

// When Otto turns into the splat, and how long the splat takes to spread.
export const DROP_SWAP_MS = 480;
export const DROP_SPREAD_MS = 380;

export interface DropFrame {
  readonly bob: number;
  readonly sx: number;
  readonly sy: number;
  readonly pivot: number;
  // 0 while Otto is whole, then the splat progress up to 1.
  readonly splat: number;
}

// The drop: crouch, hop, fall, squash. `elapsed` is ms since Otto landed facing front.
export function dropFrame(elapsed: number): DropFrame {
  const splat =
    elapsed >= DROP_SWAP_MS
      ? Math.max(0.001, clamp((elapsed - DROP_SWAP_MS) / DROP_SPREAD_MS, 0, 1))
      : 0;
  if (elapsed < 90) {
    const k = Math.sin(((Math.PI / 2) * elapsed) / 90);
    return { bob: 0, sx: 1 + 0.06 * k, sy: 1 - 0.08 * k, pivot: 430, splat };
  }
  if (elapsed < 250) {
    const k = (elapsed - 90) / 160;
    const rise = 1 - (1 - k) ** 2;
    const stretch = Math.sin(Math.PI * Math.min(1, k * 1.4));
    return {
      bob: -50 * rise,
      sx: 1 - 0.06 * stretch,
      sy: 1 + 0.08 * stretch - 0.08 * (1 - k) ** 6,
      pivot: 430,
      splat,
    };
  }
  if (elapsed < 440) {
    const fall = ((elapsed - 250) / 190) ** 2;
    return {
      bob: -50 + 139 * fall,
      sx: 1 - 0.13 * fall,
      sy: 1 + 0.2 * fall,
      pivot: 285,
      splat,
    };
  }
  const squash = clamp((elapsed - 440) / 45, 0, 1);
  return {
    bob: 89,
    sx: 0.87 + 0.68 * squash,
    sy: 1.2 - 0.9 * squash,
    pivot: 285,
    splat,
  };
}

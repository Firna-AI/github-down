import { DOOM } from "./faces/doom";
import { DOWN } from "./faces/down";
import { NERVOUS } from "./faces/nervous";
import { NEUTRAL } from "./faces/neutral";
import { PANIC } from "./faces/panic";
import { SIDE_EYE } from "./faces/side";
import { WOBBLY } from "./faces/wobbly";
import { ZEN } from "./faces/zen";
import type { Look, LookKey } from "./look";

// Take "a" of the mockup for the bands and Wobbly, take "b" (the splat) for Down.
export const LOOKS: Readonly<Record<LookKey, Look>> = {
  neutral: NEUTRAL,
  zen: ZEN,
  side: SIDE_EYE,
  nervous: NERVOUS,
  panic: PANIC,
  doom: DOOM,
  wobbly: WOBBLY,
  down: DOWN,
};

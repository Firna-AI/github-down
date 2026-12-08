import type { Forecast } from "../../model";
import type { FacePart } from "./draw";
import type { Pose } from "./pose";

// The faces of the live site: neutral, the five bands, Wobbly, and Down.
export type LookKey = Forecast["face"] | "neutral";

export interface PropContext {
  // Prefix for the SVG ids of this Otto, such as gradients.
  readonly id: string;
  readonly postmortemLabel: string;
}

export type PropLayer = (context: PropContext) => readonly SVGElement[];

export interface LookProps {
  // Behind Otto, still.
  readonly back?: PropLayer;
  // Moves with Otto, in front of his head.
  readonly front?: PropLayer;
}

export interface Look {
  readonly face: () => readonly FacePart[];
  // Where the tentacles go when Otto lands. Null keeps the spin curl.
  readonly pose: Pose | null;
  readonly props: LookProps;
  // Vertical offset at rest, in view box units.
  readonly lift: number;
  readonly shake: boolean;
  readonly wobble: boolean;
  readonly swayAmp: number;
  // Otto falls and goes splat when he lands.
  readonly drop: boolean;
}

import { ellipse } from "../../svg";
import { cheeks, eye, line, outline, part } from "../draw";
import type { Look } from "../look";

// Otto while he spins, and when githubstatus.com cannot be read.
export const NEUTRAL: Look = {
  face: () => [
    part(196, 182, ...eye(196, 182)),
    part(284, 182, ...eye(284, 182)),
    part(196, 138, line("M178,141Q196,131 214,138", 6)),
    part(284, 138, line("M266,138Q284,131 302,141", 6)),
    part(
      240,
      236,
      ellipse(240, 236, 9, 10.5, { fill: "#5a1630", ...outline(4) }),
    ),
    ...cheeks(),
  ],
  pose: null,
  props: {},
  lift: 0,
  shake: false,
  wobble: false,
  swayAmp: 1,
  drop: false,
};

import { ellipse } from "../../svg";
import { eye, line, outline, part } from "../draw";
import type { Look } from "../look";
import { makePose } from "../pose";

const SHOCKED = { rx: 30, ry: 35, pr: 5.5, py: -4 };

// GitHub is down: take "b" of the mockup. Otto is shocked for a moment,
// with his tentacles flung up, then falls and goes splat.
export const DOWN: Look = {
  face: () => [
    part(193, 176, ...eye(193, 176, SHOCKED)),
    part(287, 176, ...eye(287, 176, SHOCKED)),
    part(192, 112, line("M168,122Q188,98 214,108", 6)),
    part(288, 112, line("M266,108Q292,98 312,122", 6)),
    part(
      240,
      240,
      ellipse(240, 240, 13, 17, { fill: "#5a1630", ...outline(4) }),
    ),
  ],
  pose: makePose({
    6: { pts: "148,250 118,226 100,190 98,150 110,118", layer: 1, sway: 1.2 },
    1: { pts: "332,250 362,226 380,190 382,150 370,118", layer: 1, sway: 1.2 },
    5: { pts: "150,236 136,198 136,156 148,116 166,92", layer: 0 },
    2: { pts: "330,236 344,198 344,156 332,116 314,92", layer: 0 },
    7: { pts: "190,286 154,298 118,296 88,280 70,256", layer: 1 },
    0: { pts: "290,286 326,298 362,296 392,280 410,256", layer: 1 },
    4: { pts: "196,258 170,244 148,220 138,192", layer: 0 },
    3: { pts: "284,258 310,244 332,220 342,192", layer: 0 },
  }),
  props: {},
  lift: 0,
  shake: false,
  wobble: false,
  swayAmp: 1.4,
  drop: true,
};

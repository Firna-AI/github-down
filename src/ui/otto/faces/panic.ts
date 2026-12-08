import { circle, ellipse, g, path, rect } from "../../svg";
import { eye, INK, line, outline, part, shape } from "../draw";
import type { Look } from "../look";
import { makePose } from "../pose";

const STARING = { rx: 30, ry: 35, pr: 6.5, py: 0 };

function extinguisher() {
  return g(
    { transform: "translate(374 330) scale(1.2) translate(-374 -330)" },
    path("M377,276C399,268 415,252 421,232", {
      fill: "none",
      ...outline(8),
      "stroke-linecap": "round",
    }),
    shape("M413,238l16,-12 7,9 -16,12z", INK, 3),
    g(
      { class: "foam" },
      circle(445, 214, 9),
      circle(459, 197, 12),
      circle(447, 180, 7),
      circle(469, 176, 6),
    ),
    rect(352, 284, 44, 98, { rx: 16, fill: "#e8322b", ...outline(4) }),
    rect(359, 311, 30, 31, { rx: 5, fill: "#fff4e2", ...outline(3) }),
    path("M374,316c5,6 8,10 8,14a8,8 0 1 1 -16,0c0,-4 3,-8 8,-14z", {
      fill: "#ffb020",
      ...outline(2.5),
    }),
    rect(364, 268, 20, 18, { rx: 3, fill: INK }),
    path("M366,269l-16,-10", { ...outline(6), "stroke-linecap": "round" }),
    rect(357, 292, 6, 64, { rx: 3, fill: "#fff", opacity: 0.35 }),
  );
}

// 60–80%: Otto stares, mouth open, and grabs the fire extinguisher.
export const PANIC: Look = {
  face: () => [
    part(193, 178, ...eye(193, 178, STARING)),
    part(287, 178, ...eye(287, 178, STARING)),
    part(192, 116, line("M167,127Q187,104 214,112", 6)),
    part(288, 116, line("M266,112Q293,104 313,127", 6)),
    part(
      240,
      236,
      ellipse(240, 235, 16, 16, { fill: "#5a1630", ...outline(4) }),
      ellipse(240, 243, 8.5, 4.5, { fill: "#ff7a9a" }),
    ),
  ],
  pose: makePose({
    1: {
      pts: "330,282 350,304 370,320 398,326 408,344 392,358 368,352",
      layer: 2,
      sway: 0,
    },
    6: { pts: "138,244 110,208 100,172 112,140 100,112" },
    5: { pts: "130,258 90,252 62,234 48,206 56,188" },
    2: { pts: "348,240 382,212 398,180 416,158" },
    7: { pts: "198,308 178,346 168,382 148,404 136,396" },
    0: { pts: "282,310 298,350 292,388 306,410 322,404" },
    4: { pts: "188,292 158,318 130,334 104,336" },
    3: { pts: "292,296 318,334 326,366 346,384" },
  }),
  props: {
    front: () => [
      g({ class: "alarm" }, line("M240,30V8M180,42 165,25M300,42 315,25", 5.5)),
      extinguisher(),
    ],
  },
  lift: -4,
  shake: false,
  wobble: false,
  swayAmp: 1,
  drop: false,
};

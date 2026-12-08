import { circle, g, path } from "../../svg";
import { cheeks, INK, line, outline, part } from "../draw";
import type { Look } from "../look";
import { makePose } from "../pose";

function sparkle(x: number, y: number, scale: number, delay: number) {
  return g(
    { transform: `translate(${x} ${y}) scale(${scale})` },
    path("M0,-13Q2,-2 13,0Q2,2 0,13Q-2,2 -13,0Q-2,-2 0,-13Z", {
      class: "twinkle",
      style: `animation-delay:${delay}s`,
      fill: "#fff",
      ...outline(2.6, INK),
      "stroke-linejoin": "round",
    }),
  );
}

// 0–20%: Otto meditates, floating, with his tentacles crossed.
export const ZEN: Look = {
  face: () => [
    part(
      196,
      188,
      line("M175,185Q196,204 217,185", 5),
      line("M179,193l-6,5M188,199l-3,6", 3.5),
    ),
    part(
      284,
      188,
      line("M263,185Q284,204 305,185", 5),
      line("M301,193l6,5M292,199l3,6", 3.5),
    ),
    part(196, 148, line("M180,151Q196,143 212,149", 5)),
    part(284, 148, line("M268,149Q284,143 300,151", 5)),
    part(240, 234, line("M225,231Q240,245 255,231", 5)),
    ...cheeks("#f0386b", 0.42),
  ],
  pose: makePose({
    7: { pts: "214,300 232,326 266,336 300,328 318,310 312,294", layer: 1 },
    0: { pts: "266,300 248,326 214,336 180,328 162,310 168,294", layer: 2 },
    6: { pts: "148,288 124,312 112,340 120,362 140,362 143,345 131,340" },
    1: { pts: "332,288 356,312 368,340 360,362 340,362 337,345 349,340" },
    5: { pts: "134,270 96,284 66,306 52,332 60,350" },
    2: { pts: "346,270 384,284 414,306 428,332 420,350" },
    4: { pts: "200,292 192,320 198,344 216,352" },
    3: { pts: "280,292 288,320 282,344 264,352" },
  }),
  props: {
    back: () => [
      circle(240, 200, 174, {
        fill: "none",
        stroke: "#fff",
        "stroke-width": 3,
        opacity: 0.65,
      }),
      circle(240, 200, 206, {
        fill: "none",
        stroke: "#fff",
        "stroke-width": 2,
        opacity: 0.38,
      }),
    ],
    front: () => [
      sparkle(86, 112, 1, 0),
      sparkle(398, 92, 0.8, 0.7),
      sparkle(424, 250, 0.65, 1.2),
      sparkle(58, 262, 0.6, 0.4),
    ],
  },
  lift: -16,
  shake: false,
  wobble: false,
  swayAmp: 1,
  drop: false,
};

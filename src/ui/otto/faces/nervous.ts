import { g, path, rect } from "../../svg";
import { cheeks, eye, line, outline, part, shape } from "../draw";
import type { Look } from "../look";
import { makePose } from "../pose";

const WIDE = { rx: 26, ry: 31, px: 5, py: -7, pr: 8 };

function sweatDrop(x: number, y: number, scale: number, className: string) {
  return g(
    { transform: `translate(${x} ${y}) scale(${scale})` },
    g(
      { class: className },
      shape(
        "M0,-16C7,-6 11,0 11,5A11,11 0 1 1 -11,5C-11,0 -7,-6 0,-16Z",
        "#9adcff",
        3.5,
      ),
      path("M-5,4a5,5 0 0 0 3,6", {
        fill: "none",
        ...outline(2.5, "#fff"),
        "stroke-linecap": "round",
      }),
    ),
  );
}

// 40–60%: Otto shakes, sweats, and crosses all eight tentacles.
export const NERVOUS: Look = {
  face: () => [
    part(196, 182, ...eye(196, 182, WIDE)),
    part(284, 182, ...eye(284, 182, WIDE)),
    part(194, 136, line("M172,147Q190,142 212,126", 6)),
    part(286, 136, line("M268,126Q290,142 308,147", 6)),
    part(
      240,
      236,
      rect(215, 225, 50, 21, { rx: 9, fill: "#fff", ...outline(4) }),
      line("M218,235.5H262M228,227.5V243.5M240,227.5V243.5M252,227.5V243.5", 3),
    ),
    ...cheeks("#f0386b", 0.2),
  ],
  pose: makePose({
    5: { pts: "130,242 100,228 86,206 74,178 62,152 54,128" },
    6: { pts: "124,262 80,252 58,226 62,200 72,176 84,150 92,128" },
    2: { pts: "350,242 380,228 394,206 406,178 418,152 426,128" },
    1: { pts: "356,262 400,252 422,226 418,200 408,176 396,150 388,128" },
    4: { pts: "196,300 190,336 200,368 214,396 224,416" },
    7: { pts: "214,306 212,340 200,368 186,394 176,414" },
    3: { pts: "284,300 290,336 280,368 266,396 256,416" },
    0: { pts: "266,306 268,340 280,368 294,394 304,414" },
  }),
  props: {
    front: () => [
      sweatDrop(346, 110, 1, "drip"),
      sweatDrop(136, 136, 0.72, "drip d2"),
    ],
  },
  lift: 0,
  shake: true,
  wobble: false,
  swayAmp: 1,
  drop: false,
};

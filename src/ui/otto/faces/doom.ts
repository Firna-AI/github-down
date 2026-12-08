import { circle, ellipse, g, rect, svg, text } from "../../svg";
import { eye, font, INK, line, part, shape, outline } from "../draw";
import type { Look, PropContext } from "../look";
import { makePose } from "../pose";

const TIRED = { py: 10, pr: 10, lid: 0.52 };
const PAPER_LINE = "#e4dbcd";
const CENTRED = { "text-anchor": "middle" };

function postmortem(label: string) {
  return g(
    { transform: "rotate(5 408 64)" },
    rect(342, 8, 132, 114, { rx: 9, fill: "#fffdf8", ...outline(3.5) }),
    text(
      355,
      33,
      "POSTMORTEM",
      font(13.5, 900, INK, { "letter-spacing": 0.4 }),
    ),
    text(355, 50, label, font(11, 800, "#736c88")),
    rect(355, 62, 104, 6, { rx: 3, fill: PAPER_LINE }),
    rect(355, 76, 86, 6, { rx: 3, fill: PAPER_LINE }),
    rect(355, 90, 96, 6, { rx: 3, fill: PAPER_LINE }),
    rect(355, 104, 44, 6, { rx: 3, fill: PAPER_LINE }),
    rect(403, 101, 3, 12, { class: "cursor", fill: INK }),
  );
}

function laptop({ id, postmortemLabel }: PropContext): SVGElement[] {
  const glow = `${id}-glow`;
  return [
    svg("defs", {}, [
      svg("radialGradient", { id: glow }, [
        svg("stop", {
          offset: 0,
          "stop-color": "#d6ecff",
          "stop-opacity": 0.8,
        }),
        svg("stop", { offset: 1, "stop-color": "#d6ecff", "stop-opacity": 0 }),
      ]),
    ]),
    ellipse(240, 258, 104, 30, { fill: `url(#${glow})`, opacity: 0.7 }),
    postmortem(postmortemLabel),
    rect(156, 270, 168, 104, { rx: 11, fill: "#cdc6e0", ...outline(4) }),
    circle(240, 320, 13, { fill: "#ece8f6", ...outline(3) }),
    circle(240, 320, 5, { fill: "#cdc6e0" }),
    g(
      { transform: "rotate(-9 190 297)" },
      rect(168, 288, 44, 18, { rx: 4, fill: "#ffe066", ...outline(2.5) }),
      text(190, 301, "LGTM", font(9.5, 900, INK, CENTRED)),
    ),
    g(
      { transform: "rotate(8 293 350)" },
      rect(272, 341, 42, 18, { rx: 9, fill: "#ff6a55", ...outline(2.5) }),
      text(293, 354, "500", font(9.5, 900, "#fff", CENTRED)),
    ),
    shape("M140,374h200a8,8 0 0 1 -8,12h-184a8,8 0 0 1 -8,-12z", "#a49dbd"),
  ];
}

// 80–100%: Otto is already typing the postmortem.
export const DOOM: Look = {
  face: () => [
    part(
      196,
      186,
      ...eye(196, 186, TIRED),
      line("M181,221Q196,228 211,221", 3, "#b8392b"),
    ),
    part(
      284,
      186,
      ...eye(284, 186, TIRED),
      line("M269,221Q284,228 299,221", 3, "#b8392b"),
    ),
    part(196, 149, line("M176,147L215,152", 6)),
    part(284, 149, line("M265,152L304,147", 6)),
    part(240, 240, line("M228,241H252", 5)),
  ],
  pose: makePose({
    6: { pts: "150,284 140,306 146,326 162,334", layer: 2, sway: 0 },
    1: { pts: "330,284 340,306 334,326 318,334", layer: 2, sway: 0 },
    7: { pts: "214,300 220,324" },
    0: { pts: "266,300 260,324" },
    5: { pts: "138,282 116,326 106,372 112,404 128,408" },
    2: { pts: "342,282 364,326 374,372 368,404 352,408" },
    4: { pts: "196,302 188,352 186,398 198,422" },
    3: { pts: "284,302 292,352 294,398 282,422" },
  }),
  props: { front: laptop },
  lift: 0,
  shake: false,
  wobble: false,
  swayAmp: 1,
  drop: false,
};

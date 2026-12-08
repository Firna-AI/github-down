import { circle, ellipse, g, path, rect } from "../../svg";
import { cheeks, INK, line, outline, part } from "../draw";
import type { Look } from "../look";
import { f1 } from "../math";
import { makePose } from "../pose";

function spiral(cx: number, cy: number): string {
  let d = "";
  for (let k = 0; k <= 44; k++) {
    const t = k / 44;
    const angle = t * 2.6 * 2 * Math.PI;
    const r = 2 + t * 16;
    d += `${k ? "L" : "M"}${f1(cx + r * Math.cos(angle))},${f1(cy + r * Math.sin(angle))}`;
  }
  return d;
}

function star(x: number, y: number, r: number, delay: number) {
  let d = "";
  for (let k = 0; k < 10; k++) {
    const angle = -Math.PI / 2 + (k * Math.PI) / 5;
    const radius = k % 2 ? r * 0.45 : r;
    d += `${k ? "L" : "M"}${f1(x + radius * Math.cos(angle))},${f1(y + radius * Math.sin(angle))}`;
  }
  return path(`${d}Z`, {
    class: "twinkle",
    style: `animation-delay:${delay}s`,
    fill: "#ffe066",
    ...outline(2.5, INK),
    "stroke-linejoin": "round",
  });
}

function dizzyEye(cx: number) {
  return part(
    cx,
    182,
    ellipse(cx, 182, 25, 29, { fill: "#fff", ...outline(4) }),
    line(spiral(cx, 183), 3.5),
  );
}

const PLASTER_DOT = { fill: "#c98f63" };

// A minor incident is open: Otto is seasick, with a plaster and stars.
export const WOBBLY: Look = {
  face: () => [
    dizzyEye(196),
    dizzyEye(284),
    part(196, 142, line("M177,147Q186,135 196,143Q205,150 215,138", 5)),
    part(284, 142, line("M265,138Q275,150 284,143Q294,135 303,147", 5)),
    part(240, 238, line("M220,238q5,-7 10,0t10,0t10,0t10,0", 5)),
    ...cheeks("#58b947", 0.5),
  ],
  pose: makePose({
    6: { pts: "138,244 116,210 122,176 142,160", sway: 0.3 },
  }),
  props: {
    front: () => [
      g(
        { transform: "rotate(-30 186 84)" },
        rect(156, 73, 60, 22, { rx: 11, fill: "#f6d2ae", ...outline(3.5) }),
        rect(176, 76, 20, 16, { rx: 3, fill: "#e9bb90" }),
        circle(165, 80, 1.6, PLASTER_DOT),
        circle(168, 88, 1.6, PLASTER_DOT),
        circle(206, 80, 1.6, PLASTER_DOT),
        circle(204, 88, 1.6, PLASTER_DOT),
      ),
      star(168, 30, 11, 0),
      star(312, 26, 9, 0.6),
      star(372, 70, 8, 1.1),
    ],
  },
  lift: 0,
  shake: false,
  wobble: true,
  swayAmp: 1.8,
  drop: false,
};

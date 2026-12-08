import { circle, ellipse, g, path, rect, text } from "../svg";
import { BODY_SHADE, TENTACLE_POINTS } from "./body";
import { closedPath, resample, tentacleShape } from "./curves";
import { font, line, outline, shape } from "./draw";
import { points } from "./math";
import type { Point } from "./math";

// The splat lies on a floor ellipse around (SPLAT_X, SPLAT_Y), squashed by
// FLOOR_TILT towards the viewer.
export const SPLAT_X = 240;
export const SPLAT_Y = 330;
const FLOOR_TILT = 0.62;
const CAKE_RX = 138;
const CAKE_TOP = 66;
export const CAKE_BOTTOM = 44;
export const SPLAT_INK = "#17121f";

// [floor angle (0 is right, +pi/2 is towards the viewer), length, curl]
const ARMS: readonly (readonly [number, number, number])[] = [
  [-0.12, 114, 1.1],
  [0.68, 110, -0.9],
  [1.4, 108, 0.7],
  [2.1, 112, -1],
  [2.85, 114, 0.9],
  [-2.45, 110, -1],
  [-1.75, 98, 0.8],
];

// [floor angle, length] of the ink spikes.
export const SPIKES: readonly (readonly [number, number])[] = [
  [-2.95, 0.22],
  [-2.25, 0.36],
  [-1.55, 0.42],
  [-0.98, 0.32],
  [-0.4, 0.24],
  [0.3, 0.22],
  [0.95, 0.3],
  [1.65, 0.26],
  [2.3, 0.3],
  [2.82, 0.2],
];

// [x, y, radius] of the drops in the air.
export const AIR_DROPS: readonly (readonly [number, number, number])[] = [
  [96, 150, 9],
  [392, 196, 7.5],
  [150, 92, 5.5],
  [434, 278, 6],
  [46, 236, 5],
  [262, 64, 4.5],
  [70, 186, 3.5],
  [420, 128, 4],
];

export function onFloor(r: number, angle: number, normal = 0): Point {
  return [
    SPLAT_X + r * Math.cos(angle) - normal * Math.sin(angle),
    SPLAT_Y + (r * Math.sin(angle) + normal * Math.cos(angle)) * FLOOR_TILT,
  ];
}

// The ink puddle: a wobbly ellipse with spikes.
export function inkOutline(): string {
  const outlinePoints: Point[] = [];
  for (let k = 0; k < 144; k++) {
    const angle = -Math.PI + ((k + 0.5) * 2 * Math.PI) / 144;
    let r =
      1 + 0.06 * Math.sin(3 * angle + 0.4) + 0.05 * Math.sin(7 * angle + 1.1);
    for (const [spike, height] of SPIKES) {
      const da = Math.atan2(Math.sin(angle - spike), Math.cos(angle - spike));
      r += height * Math.exp(-((da / 0.075) ** 2));
    }
    outlinePoints.push(onFloor(170 * r, angle));
  }
  return closedPath(outlinePoints);
}

function staticTentacle(centre: readonly Point[], w0: number, w1: number) {
  const { d, dots } = tentacleShape(centre, w0, w1);
  return g(
    {},
    path(`${d}Z`, { fill: BODY_SHADE }),
    path(d, { class: "t-line" }),
    g({ class: "t-suck" }, ...dots.map(([x, y, r]) => circle(x, y, r))),
  );
}

// The tentacles flat on the floor, from the back to the front.
export function splatArms(): SVGGElement[] {
  const curve: readonly (readonly [number, number])[] = [
    [0, 0],
    [0.34, 9],
    [0.68, -6],
    [0.9, 6],
    [1, 20],
    [0.96, 32],
  ];
  return ARMS.toSorted((p, q) => Math.sin(p[0]) - Math.sin(q[0])).map(
    ([angle, length, curl]) =>
      staticTentacle(
        resample(
          curve.map(([s, n]) => onFloor(84 + length * s, angle, n * curl)),
          TENTACLE_POINTS,
        ),
        36,
        9,
      ),
  );
}

function crossedEye(x: number, y: number) {
  return line(
    `M${x - 15},${y - 11}L${x + 15},${y + 11}M${x + 15},${y - 11}L${x - 15},${y + 11}`,
    7,
  );
}

// The head, squashed into a low dome: round on top, flat where it hit the floor.
export function splatCake(id: string): SVGElement[] {
  const dome: Point[] = [];
  for (let k = 0; k < 32; k++) {
    const angle = (k * 2 * Math.PI) / 32;
    const r = 1 + 0.03 * Math.sin(5 * angle + 0.7) + 0.02 * Math.sin(9 * angle);
    const s = Math.sin(angle);
    dome.push([
      SPLAT_X + CAKE_RX * r * Math.cos(angle),
      SPLAT_Y + (s < 0 ? CAKE_TOP : CAKE_BOTTOM) * r * s,
    ]);
  }
  const d = closedPath(dome);
  return [
    path(d, { fill: `url(#${id}-hg)` }),
    g(
      { fill: "#ff9a85" },
      ellipse(172, 290, 10, 6),
      ellipse(306, 284, 9, 5.5),
      ellipse(342, 318, 7, 4.5),
      ellipse(134, 322, 7, 4.5),
      ellipse(262, 274, 7, 4),
      ellipse(212, 272, 5, 3),
    ),
    ellipse(194, 284, 36, 11, { fill: "#fff", opacity: 0.32 }),
    ellipse(162, 338, 17, 8, { fill: "#f0386b", opacity: 0.35 }),
    ellipse(318, 338, 17, 8, { fill: "#f0386b", opacity: 0.35 }),
    crossedEye(198, 316),
    crossedEye(282, 316),
    line("M218,346q5.5,-5 11,0t11,0t11,0t11,0", 4.5),
    shape("M247,348q2,15 12,13q7,-2 2,-14z", "#ff7a9a", 3),
    path(d, { fill: "none", ...outline(4.5), "stroke-linejoin": "round" }),
  ];
}

// The "500" sign, held up by one tentacle.
export function splatSign(): SVGElement[] {
  return [
    g(
      { transform: "rotate(6 340 132)" },
      rect(284, 102, 112, 60, { rx: 11, fill: "#fff4e2", ...outline(4.5) }),
      text(
        340,
        148,
        "500",
        font(44, 900, "#e8322b", {
          "text-anchor": "middle",
          "letter-spacing": -1,
        }),
      ),
    ),
    staticTentacle(
      resample(
        points("302,300 316,262 326,226 332,196 335,172"),
        TENTACLE_POINTS,
      ),
      32,
      10,
    ),
  ];
}

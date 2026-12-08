import { circle, g, path } from "../svg";
import { LIMB_ANGLES, SHADES, TENTACLE_POINTS, spinningLimb } from "./body";
import { tentacleShape } from "./curves";
import type { Look } from "./look";
import { at, clamp } from "./math";
import type { Point } from "./math";

export interface Tentacle {
  readonly group: SVGGElement;
  readonly fill: SVGPathElement;
  readonly line: SVGPathElement;
  readonly suckers: SVGGElement;
  readonly dots: readonly SVGCircleElement[];
  readonly points: readonly Point[];
}

export interface TentacleFrame {
  readonly theta: number;
  readonly flare: number;
  readonly mix: number;
  readonly time: number;
}

type Layers = readonly [SVGGElement, SVGGElement, SVGGElement];

export function createTentacles(parent: SVGGElement): readonly Tentacle[] {
  return LIMB_ANGLES.map(() => {
    const fill = path("");
    const line = path("", { class: "t-line" });
    const dots = Array.from({ length: 6 }, () => circle(0, 0, 0));
    const suckers = g({ class: "t-suck" }, ...dots);
    const group = g({}, fill, line, suckers);
    parent.append(group);
    const points = Array.from({ length: TENTACLE_POINTS }, (): Point => [0, 0]);
    return { group, fill, line, suckers, dots, points };
  });
}

// `shade` runs from 0 on the far side of Otto to 1 on the near side.
function drawTentacle(tentacle: Tentacle, shade: number): void {
  const { d, dots } = tentacleShape(tentacle.points);
  tentacle.fill.setAttribute("d", `${d}Z`);
  tentacle.line.setAttribute("d", d);
  tentacle.fill.setAttribute(
    "fill",
    at(SHADES, Math.round(clamp(shade, 0, 1) * 20)),
  );
  dots.forEach(([x, y, r], index) => {
    const dot = at(tentacle.dots, index);
    dot.setAttribute("cx", String(x));
    dot.setAttribute("cy", String(y));
    dot.setAttribute("r", String(r));
  });
  tentacle.suckers.setAttribute("opacity", shade > 0.55 ? "1" : "0.55");
}

// Draws each tentacle in its spin curl, blended into the pose of the look by
// `mix`, and stacks the tentacles from back to front.
export function renderTentacles(
  tentacles: readonly Tentacle[],
  layers: Layers,
  look: Look,
  frame: TentacleFrame,
): void {
  const { theta, flare, mix, time } = frame;
  const pose = mix > 0 ? look.pose : null;
  const order: [number, number, number][] = [];
  tentacles.forEach((tentacle, i) => {
    spinningLimb(tentacle.points, i, theta, flare);
    const depth = Math.cos(theta + at(LIMB_ANGLES, i));
    let layer = depth >= 0 ? 1 : 0;
    let shade = (depth + 1) / 2;
    if (pose !== null) {
      const limb = at(pose, i);
      const amp = limb.sway * look.swayAmp * (time ? 1 : 0);
      tentacle.points.forEach((point, k) => {
        const u = k / (TENTACLE_POINTS - 1);
        const weight = Math.pow(u, 1.6) * amp;
        const [x, y] = at(limb.points, k);
        const px = x + Math.sin(time * 1.7 + i * 0.9 + u * 2.2) * 3.4 * weight;
        const py = y + Math.cos(time * 1.3 + i * 1.3) * 2.2 * weight;
        point[0] += (px - point[0]) * mix;
        point[1] += (py - point[1]) * mix;
      });
      if (mix >= 0.5) {
        layer = limb.layer;
      }
      shade += ((limb.layer === 0 ? 0.12 : 1) - shade) * clamp(mix, 0, 1);
    }
    drawTentacle(tentacle, shade);
    order.push([layer, depth, i]);
  });
  order.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  for (const [layer, , i] of order) {
    at(layers, layer).append(at(tentacles, i).group);
  }
}

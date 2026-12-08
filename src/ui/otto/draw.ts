import { ellipse, g, circle, path } from "../svg";
import type { SvgAttrs } from "../svg";
import { f1 } from "./math";

export const INK = "#2a1f3d";
const LID = "#f2573f";

// A face feature. During the spin it rolls around the head as one piece,
// anchored at (ax, ay) in the front view.
export interface FacePart {
  readonly element: SVGGElement;
  readonly ax: number;
  readonly ay: number;
}

export function part(
  ax: number,
  ay: number,
  ...children: SVGElement[]
): FacePart {
  return { element: g({}, ...children), ax, ay };
}

export function outline(width: number, color = INK): SvgAttrs {
  return { stroke: color, "stroke-width": width };
}

export function font(
  size: number,
  weight: number,
  fill: string,
  extra: SvgAttrs = {},
): SvgAttrs {
  return { "font-size": size, "font-weight": weight, fill, ...extra };
}

// A stroke with round ends, the mockup's ln().
export function line(d: string, width = 5, color = INK): SVGPathElement {
  return path(d, {
    fill: "none",
    ...outline(width, color),
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  });
}

// A filled shape with an ink outline and round corners.
export function shape(d: string, fill: string, width = 4): SVGPathElement {
  return path(d, { fill, ...outline(width), "stroke-linejoin": "round" });
}

interface EyeOptions {
  readonly rx?: number;
  readonly ry?: number;
  readonly pr?: number;
  readonly px?: number;
  readonly py?: number;
  readonly lid?: number;
}

// An eye: white, pupil with a glint, an optional upper lid, and the outline.
export function eye(
  cx: number,
  cy: number,
  options: EyeOptions = {},
): SVGElement[] {
  const rx = options.rx ?? 25;
  const ry = options.ry ?? 29;
  const pr = options.pr ?? 12;
  const px = cx + (options.px ?? 0);
  const py = cy + (options.py ?? 2);
  const parts: SVGElement[] = [ellipse(cx, cy, rx, ry, { fill: "#fff" })];
  if (pr > 0) {
    parts.push(
      circle(px, py, pr, { fill: INK }),
      circle(
        f1(px + pr * 0.38),
        f1(py - pr * 0.42),
        f1(Math.max(2.6, pr * 0.32)),
        {
          fill: "#fff",
        },
      ),
    );
  }
  if (options.lid !== undefined) {
    const yl = cy - ry + 2 * ry * options.lid;
    const dy = yl - cy;
    const hx = rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2));
    const sweep = yl > cy ? 1 : 0;
    parts.push(
      path(
        `M${f1(cx - hx)},${f1(yl)}A${rx},${ry} 0 ${sweep} 1 ${f1(cx + hx)},${f1(yl)}Q${cx},${f1(yl + 4)} ${f1(cx - hx)},${f1(yl)}Z`,
        { fill: LID },
      ),
      line(
        `M${f1(cx - hx - 1)},${f1(yl)}Q${cx},${f1(yl + 4)} ${f1(cx + hx + 1)},${f1(yl)}`,
        4,
      ),
    );
  }
  parts.push(ellipse(cx, cy, rx, ry, { fill: "none", ...outline(4) }));
  return parts;
}

export function cheeks(fill = "#f0386b", opacity = 0.32): FacePart[] {
  return [164, 316].map((x) =>
    part(x, 218, ellipse(x, 218, 16, 9, { fill, opacity })),
  );
}

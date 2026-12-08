import { ellipse } from "../svg";
import { CX, SPOTS, headHalfWidth } from "./body";
import type { FacePart } from "./draw";
import { clamp, f1 } from "./math";

// A face part placed on the head: lam is its angle around the head.
export interface RollingPart {
  readonly element: SVGGElement;
  readonly ax: number;
  readonly rx: number;
  readonly lam: number;
  readonly c0: number;
}

export interface Spot {
  readonly element: SVGEllipseElement;
  readonly lam: number;
  readonly r: number;
  readonly rx: number;
}

export function rollingParts(
  parts: readonly FacePart[],
): readonly RollingPart[] {
  return parts.map(({ element, ax, ay }) => {
    const rx = headHalfWidth(ay);
    const lam = Math.asin(clamp((ax - CX) / rx, -0.99, 0.99));
    return { element, ax, rx, lam, c0: Math.cos(lam) };
  });
}

export function createSpots(group: SVGGElement): readonly Spot[] {
  return SPOTS.map(([lam, y, r]) => ({
    element: group.appendChild(ellipse(0, y, 0, r)),
    lam,
    r,
    rx: headHalfWidth(y),
  }));
}

// The face and the freckles roll around the head with the spin angle.
export function rollHead(
  parts: readonly RollingPart[],
  spots: readonly Spot[],
  theta: number,
): void {
  for (const item of parts) {
    if (theta === 0) {
      item.element.removeAttribute("transform");
      item.element.removeAttribute("opacity");
      continue;
    }
    const c = Math.cos(theta + item.lam);
    if (c <= 0.02) {
      item.element.setAttribute("opacity", "0");
      continue;
    }
    const x = CX + item.rx * Math.sin(theta + item.lam);
    const scale = c / item.c0;
    item.element.setAttribute(
      "transform",
      `translate(${f1(x - item.ax * scale)} 0) scale(${scale.toFixed(3)} 1)`,
    );
    item.element.setAttribute("opacity", Math.min(1, c * 4).toFixed(2));
  }
  for (const spot of spots) {
    const c = Math.cos(theta + spot.lam);
    if (c <= 0) {
      spot.element.setAttribute("rx", "0");
      continue;
    }
    const x = CX + spot.rx * Math.sin(theta + spot.lam);
    spot.element.setAttribute("cx", String(f1(x)));
    spot.element.setAttribute("rx", String(f1(spot.r * c)));
    spot.element.setAttribute("opacity", Math.min(1, c * 3).toFixed(2));
  }
}

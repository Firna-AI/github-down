import { at, f1, pt } from "./math";
import type { Point } from "./math";

export type Dot = readonly [x: number, y: number, r: number];

export interface TentacleShape {
  readonly d: string;
  readonly dots: readonly Dot[];
}

// One Catmull-Rom segment from p1 to p2, as an SVG cubic.
function segment(p0: Point, p1: Point, p2: Point, p3: Point): string {
  const c1x = f1(p1[0] + (p2[0] - p0[0]) / 6);
  const c1y = f1(p1[1] + (p2[1] - p0[1]) / 6);
  const c2x = f1(p2[0] - (p3[0] - p1[0]) / 6);
  const c2y = f1(p2[1] - (p3[1] - p1[1]) / 6);
  return `C${c1x},${c1y} ${c2x},${c2y} ${pt(p2)}`;
}

export function splinePath(points: readonly Point[], start: boolean): string {
  let d = start ? `M${pt(at(points, 0))}` : "";
  for (let i = 0; i < points.length - 1; i++) {
    const p1 = at(points, i);
    const p2 = at(points, i + 1);
    d += segment(points[i - 1] ?? p1, p1, p2, points[i + 2] ?? p2);
  }
  return d;
}

export function closedPath(points: readonly Point[]): string {
  const n = points.length;
  let d = `M${pt(at(points, 0))}`;
  for (let i = 0; i < n; i++) {
    d += segment(
      at(points, (i - 1 + n) % n),
      at(points, i),
      at(points, (i + 1) % n),
      at(points, (i + 2) % n),
    );
  }
  return `${d}Z`;
}

// Resamples a spline through the control points into `count` points at equal arc length.
export function resample(control: readonly Point[], count: number): Point[] {
  const dense: Point[] = [];
  for (let i = 0; i < control.length - 1; i++) {
    const p1 = at(control, i);
    const p2 = at(control, i + 1);
    const p0 = control[i - 1] ?? p1;
    const p3 = control[i + 2] ?? p2;
    for (let s = 0; s < 20; s++) {
      const t = s / 20;
      const t2 = t * t;
      const t3 = t2 * t;
      const coord = (j: 0 | 1) =>
        0.5 *
        (2 * p1[j] +
          (-p0[j] + p2[j]) * t +
          (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 +
          (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      dense.push([coord(0), coord(1)]);
    }
  }
  const last = at(control, control.length - 1);
  dense.push([last[0], last[1]]);

  const lengths = [0];
  for (let i = 1; i < dense.length; i++) {
    const a = at(dense, i - 1);
    const b = at(dense, i);
    lengths.push(at(lengths, i - 1) + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = at(lengths, lengths.length - 1);
  const out: Point[] = [];
  let j = 0;
  for (let k = 0; k < count; k++) {
    const target = (total * k) / (count - 1);
    while (j < lengths.length - 2 && at(lengths, j + 1) < target) {
      j++;
    }
    const from = at(lengths, j);
    const t = (target - from) / (at(lengths, j + 1) - from || 1);
    const a = at(dense, j);
    const b = at(dense, j + 1);
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}

// The outline and sucker dots of a tapered tentacle along the centreline,
// w0 wide at the base and w1 at the tip.
export function tentacleShape(
  centre: readonly Point[],
  w0 = 34,
  w1 = 9,
): TentacleShape {
  const n = centre.length;
  const left: Point[] = [];
  const right: Point[] = [];
  const tangents: Point[] = [];
  const half: number[] = [];
  for (let k = 0; k < n; k++) {
    const a = at(centre, k ? k - 1 : 0);
    const b = at(centre, k < n - 1 ? k + 1 : n - 1);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const tx = (b[0] - a[0]) / length;
    const ty = (b[1] - a[1]) / length;
    const u = k / (n - 1);
    const h = (w1 + (w0 - w1) * Math.pow(1 - u, 1.15)) / 2;
    const p = at(centre, k);
    tangents.push([tx, ty]);
    half.push(h);
    left.push([p[0] - ty * h, p[1] + tx * h]);
    right.push([p[0] + ty * h, p[1] - tx * h]);
  }

  const [ex, ey] = at(tangents, n - 1);
  const reach = at(half, n - 1) * 1.4;
  const leftTip = at(left, n - 1);
  const rightTip = at(right, n - 1);
  const capLeft: Point = [leftTip[0] + ex * reach, leftTip[1] + ey * reach];
  const capRight: Point = [rightTip[0] + ex * reach, rightTip[1] + ey * reach];
  const d =
    splinePath(left, true) +
    `C${pt(capLeft)} ${pt(capRight)} ${pt(rightTip)}` +
    splinePath(right.toReversed(), false);

  let bend = 0;
  for (let k = 4; k < n; k++) {
    const t0 = at(tangents, k - 1);
    const t1 = at(tangents, k);
    bend += t0[0] * t1[1] - t0[1] * t1[0];
  }
  const side = bend >= 0 ? 1 : -1;
  const dots: Dot[] = [];
  for (let s = 0; s < 6; s++) {
    const fk = (0.4 + s * 0.095) * (n - 1);
    const k = Math.floor(fk);
    const fraction = fk - k;
    const k2 = Math.min(n - 1, k + 1);
    const p = at(centre, k);
    const q = at(centre, k2);
    const [tx, ty] = at(tangents, k);
    const px = p[0] + (q[0] - p[0]) * fraction;
    const py = p[1] + (q[1] - p[1]) * fraction;
    const h = at(half, k) + (at(half, k2) - at(half, k)) * fraction;
    dots.push([
      f1(px - side * ty * h * 0.5),
      f1(py + side * tx * h * 0.5),
      f1(Math.max(1.8, h * 0.34)),
    ]);
  }
  return { d, dots };
}

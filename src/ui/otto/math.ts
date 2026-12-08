export type Point = [number, number];

export function at<T>(items: readonly T[], index: number): T {
  const item = items[index];
  if (item === undefined) {
    throw new RangeError(`Expected an item at index ${index}`);
  }
  return item;
}

// Rounds to one decimal, the precision of every coordinate that Otto writes.
export function f1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function pt(point: Readonly<Point>): string {
  return `${f1(point[0])},${f1(point[1])}`;
}

export function clamp(value: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, value));
}

export function smooth(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// Reads "x,y x,y" pairs, the notation of an SVG polyline.
export function points(spec: string): Point[] {
  return spec.split(" ").map((pair) => {
    const [x, y, extra] = pair.split(",").map(Number);
    if (
      x === undefined ||
      y === undefined ||
      extra !== undefined ||
      !Number.isFinite(x) ||
      !Number.isFinite(y)
    ) {
      throw new Error(`Invalid point "${pair}"`);
    }
    return [x, y];
  });
}

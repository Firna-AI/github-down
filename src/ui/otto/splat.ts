import { ellipse, g, path } from "../svg";
import { clamp, f1 } from "./math";
import {
  AIR_DROPS,
  CAKE_BOTTOM,
  SPIKES,
  SPLAT_INK,
  SPLAT_X,
  SPLAT_Y,
  inkOutline,
  onFloor,
  splatArms,
  splatCake,
  splatSign,
} from "./splat-shapes";

// Down, take "b" of the mockup: Otto falls and goes splat.
export interface Splat {
  readonly root: SVGGElement;
  // 0 is the moment of impact, 1 the splat at rest.
  apply(progress: number): void;
}

interface Drop {
  readonly element: SVGGElement;
  // The offset from the centre of the splat, where the drop flies out from.
  readonly dx: number;
  readonly dy: number;
}

function drop(x: number, y: number, r: number, ry = r): Drop {
  const element = g(
    {},
    ellipse(f1(x), f1(y), f1(r), f1(ry), { fill: SPLAT_INK }),
  );
  return { element, dx: f1(x) - SPLAT_X, dy: f1(y) - SPLAT_Y };
}

function scaleAbout(
  element: SVGElement,
  sx: number,
  sy: number,
  ox: number,
  oy: number,
): void {
  element.setAttribute(
    "transform",
    `translate(${f1(ox)} ${f1(oy)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${f1(-ox)} ${f1(-oy)})`,
  );
}

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

function easeBack(t: number): number {
  return 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
}

export function createSplat(id: string): Splat {
  const floorDrops = SPIKES.map(([spike, height]) => {
    const [x, y] = onFloor(170 * (1 + height) * 1.1, spike);
    const r = 4 + height * 15;
    return drop(x, Math.min(y, 466), r, r * 0.7);
  });
  const airDrops = AIR_DROPS.map(([x, y, r]) => drop(x, y, r));
  const drops = [...floorDrops, ...airDrops];
  const ink = g({}, path(inkOutline(), { fill: SPLAT_INK }));
  const arms = g({}, ...splatArms());
  const sign = g({}, ...splatSign());
  const cake = g({}, ...splatCake(id));
  const root = g(
    { class: "splat no-pop" },
    g({}, ...floorDrops.map((item) => item.element)),
    ink,
    arms,
    sign,
    cake,
    g({}, ...airDrops.map((item) => item.element)),
  );

  function apply(progress: number): void {
    const inkScale = 0.25 + 0.75 * easeOut(clamp(progress / 0.45, 0, 1));
    scaleAbout(ink, inkScale, inkScale, SPLAT_X, SPLAT_Y);
    const armScale = 0.3 + 0.7 * easeBack(clamp(progress / 0.6, 0, 1));
    scaleAbout(arms, armScale, armScale, SPLAT_X, SPLAT_Y);
    // A jelly wobble that is exactly at rest when progress is 1.
    const wobble =
      (1 - progress) * Math.exp(-3 * progress) * Math.cos(10 * progress);
    scaleAbout(
      cake,
      1 + 0.25 * wobble,
      1 - 0.45 * wobble,
      SPLAT_X,
      SPLAT_Y + CAKE_BOTTOM,
    );
    const rise = easeBack(clamp((progress - 0.4) / 0.6, 0, 1));
    scaleAbout(sign, 1, Math.max(0.001, rise), 302, 300);
    sign.setAttribute("opacity", rise > 0.02 ? "1" : "0");
    const spread = easeOut(clamp(progress / 0.7, 0, 1));
    const opacity = Math.min(1, progress * 5).toFixed(2);
    for (const { element, dx, dy } of drops) {
      element.setAttribute(
        "transform",
        `translate(${f1(-dx * (1 - spread))} ${f1(-dy * (1 - spread))})`,
      );
      element.setAttribute("opacity", opacity);
    }
  }

  return { root, apply };
}

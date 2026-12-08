import { ellipse, g, path, svg } from "../svg";
import { HEAD_PATH } from "./body";
import { INK, outline } from "./draw";

export interface Swoosh {
  readonly group: SVGGElement;
  readonly arcs: readonly SVGPathElement[];
  // The dash offset moves with the spin angle in this direction.
  readonly direction: 1 | -1;
}

// The parts of Otto's SVG that stay for the life of the page.
export interface Skeleton {
  readonly svg: SVGSVGElement;
  readonly shadow: SVGEllipseElement;
  readonly back: SVGGElement;
  readonly body: SVGGElement;
  readonly layers: readonly [SVGGElement, SVGGElement, SVGGElement];
  readonly spots: SVGGElement;
  readonly face: SVGGElement;
  readonly props: SVGGElement;
  readonly fore: SVGGElement;
  readonly swooshes: readonly [Swoosh, Swoosh];
}

function stop(offset: number, color: string, opacity = 1) {
  return svg("stop", {
    offset,
    "stop-color": color,
    "stop-opacity": opacity,
  });
}

// The motion lines around Otto while he spins fast.
function swoosh(direction: 1 | -1): Swoosh {
  const outer =
    direction === -1
      ? "M26,304A214,40 0 0 1 454,304"
      : "M454,304A214,40 0 0 1 26,304";
  const inner =
    direction === -1
      ? "M70,214A170,30 0 0 1 410,214"
      : "M410,214A170,30 0 0 1 70,214";
  const arcs = [
    path(outer, { "stroke-dasharray": "70 26 18 26" }),
    path(inner, { "stroke-dasharray": "50 30 12 30" }),
  ];
  const group = g(
    {
      fill: "none",
      ...outline(3.5, INK),
      "stroke-linecap": "round",
      opacity: 0,
    },
    ...arcs,
  );
  return { group, arcs, direction };
}

export function buildSkeleton(id: string): Skeleton {
  const defs = svg("defs", {}, [
    svg("radialGradient", { id: `${id}-hg`, cx: 0.36, cy: 0.26, r: 0.88 }, [
      stop(0, "#ff917b"),
      stop(0.55, "#ff6a55"),
      stop(1, "#e9533f"),
    ]),
    svg("radialGradient", { id: `${id}-sh` }, [
      stop(0, "#231b3d", 0.26),
      stop(1, "#231b3d", 0),
    ]),
    svg("clipPath", { id: `${id}-hc` }, [path(HEAD_PATH)]),
  ]);
  const shadow = ellipse(240, 482, 132, 17, { fill: `url(#${id}-sh)` });
  const back = g({});
  const spots = g({ fill: "#ff9a85" });
  const face = g({});
  const head = g(
    {},
    path(HEAD_PATH, { fill: `url(#${id}-hg)` }),
    g(
      { "clip-path": `url(#${id}-hc)` },
      spots,
      ellipse(192, 92, 38, 19, {
        transform: "rotate(-24 192 92)",
        fill: "#fff",
        opacity: 0.3,
      }),
      face,
    ),
    path(HEAD_PATH, {
      fill: "none",
      ...outline(4.5, INK),
      "stroke-linejoin": "round",
    }),
  );
  const layers: [SVGGElement, SVGGElement, SVGGElement] = [g({}), g({}), g({})];
  const props = g({ class: "o-pop" });
  const shake = g(
    { class: "o-anim" },
    layers[0],
    head,
    layers[1],
    props,
    layers[2],
  );
  const body = g({ class: "o-body" }, shake);
  const fore = g({ class: "o-pop" });
  const swooshes: [Swoosh, Swoosh] = [swoosh(-1), swoosh(1)];
  const root = svg(
    "svg",
    { viewBox: "0 0 480 500", class: "otto", "aria-hidden": "true" },
    [defs, shadow, back, swooshes[0].group, body, fore, swooshes[1].group],
  );
  return {
    svg: root,
    shadow,
    back,
    body,
    layers,
    spots,
    face,
    props,
    fore,
    swooshes,
  };
}

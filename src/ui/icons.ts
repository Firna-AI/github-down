import { circle, path, svg } from "./svg";

const PAGE_INK = "#231b3d";

function strokeIcon(
  viewBox: string,
  d: string,
  width: number,
  className?: string,
): SVGSVGElement {
  const attrs = className === undefined ? {} : { class: className };
  return svg("svg", { viewBox, "aria-hidden": "true", ...attrs }, [
    path(d, {
      fill: "none",
      stroke: "currentColor",
      "stroke-width": width,
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
    }),
  ]);
}

export function spinIcon(): SVGSVGElement {
  return strokeIcon("0 0 24 24", "M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5", 2.6);
}

export function shareIcon(): SVGSVGElement {
  return strokeIcon("0 0 24 24", "M12 3v12M7 8l5-5 5 5M5 13v6h14v-6", 2.4);
}

export function externalIcon(): SVGSVGElement {
  const icon = strokeIcon("0 0 12 12", "M3.5 2h6.5v6.5M10 2 2 10", 2);
  icon.setAttribute("width", "12");
  icon.setAttribute("height", "12");
  return icon;
}

export function rowArrowIcon(): SVGSVGElement {
  return strokeIcon("0 0 18 18", "M5 4h9v9M14 4 4 14", 2.2, "inc-go");
}

// Otto's head, small, for the brand in the top bar.
export function brandMark(): SVGSVGElement {
  const eyeRing = { fill: "#fff", stroke: PAGE_INK, "stroke-width": 2 };
  return svg("svg", { viewBox: "0 0 48 48", "aria-hidden": "true" }, [
    path(
      "M24 4.5c10.2 0 17 7.2 17 16.6 0 5.6-2.6 9.6-6.4 11.7l2.6 7.4c.5 1.5-1.4 2.5-2.4 1.3l-5.2-6.1-1.7 7.2c-.4 1.6-2.7 1.6-3 0l-1.3-6.9-5.2 6.1c-1 1.2-2.9.2-2.4-1.3l2.6-7.4C10.6 30.7 7 26.7 7 21.1 7 11.7 13.8 4.5 24 4.5z",
      {
        fill: "#ff6a55",
        stroke: PAGE_INK,
        "stroke-width": 2.6,
        "stroke-linejoin": "round",
      },
    ),
    circle(18.2, 20.5, 4.2, eyeRing),
    circle(29.8, 20.5, 4.2, eyeRing),
    circle(18.8, 21.4, 2, { fill: PAGE_INK }),
    circle(30.4, 21.4, 2, { fill: PAGE_INK }),
  ]);
}

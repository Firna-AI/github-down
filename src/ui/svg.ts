const SVG_NS = "http://www.w3.org/2000/svg";

export type SvgAttrs = Readonly<Record<string, string | number>>;

// Builds an SVG element. Strings become text nodes, so nothing is parsed as markup.
export function svg<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: SvgAttrs = {},
  children: readonly (SVGElement | string)[] = [],
): SVGElementTagNameMap[K] {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) {
    element.setAttribute(name, String(value));
  }
  element.append(...children);
  return element;
}

export function g(attrs: SvgAttrs, ...children: SVGElement[]): SVGGElement {
  return svg("g", attrs, children);
}

export function path(d: string, attrs: SvgAttrs = {}): SVGPathElement {
  return svg("path", { d, ...attrs });
}

export function circle(
  cx: number,
  cy: number,
  r: number,
  attrs: SvgAttrs = {},
): SVGCircleElement {
  return svg("circle", { cx, cy, r, ...attrs });
}

export function ellipse(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  attrs: SvgAttrs = {},
): SVGEllipseElement {
  return svg("ellipse", { cx, cy, rx, ry, ...attrs });
}

export function rect(
  x: number,
  y: number,
  width: number,
  height: number,
  attrs: SvgAttrs = {},
): SVGRectElement {
  return svg("rect", { x, y, width, height, ...attrs });
}

export function text(
  x: number,
  y: number,
  content: string,
  attrs: SvgAttrs = {},
): SVGTextElement {
  return svg("text", { x, y, ...attrs }, [content]);
}

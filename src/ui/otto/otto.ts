import "../styles/otto.css";
import { g } from "../svg";
import { createSpots, rollHead, rollingParts } from "./head";
import type { RollingPart } from "./head";
import type { Look, LookKey } from "./look";
import { LOOKS } from "./looks";
import { clamp, f1 } from "./math";
import { buildSkeleton } from "./skeleton";
import { createSplat } from "./splat";
import type { Splat } from "./splat";
import { createTentacles, renderTentacles } from "./tentacles";

export interface Frame {
  // Spin angle in radians. 0 faces front.
  readonly theta: number;
  // Spin speed from 0 to 1. It flares the tentacles and shows motion lines.
  readonly flare: number;
  // Blend from the spin curl (0) into the look's pose (1).
  readonly mix: number;
  // Seconds for the tentacle sway. 0 stops the sway.
  readonly time: number;
  readonly bob: number;
  readonly tilt: number;
  readonly sx: number;
  readonly sy: number;
  readonly pivot: number;
}

export const REST_FRAME: Frame = {
  theta: 0,
  flare: 0,
  mix: 0,
  time: 0,
  bob: 0,
  tilt: 0,
  sx: 1,
  sy: 1,
  pivot: 430,
};

export interface LookOptions {
  // Pop the props in, as when Otto lands after a spin.
  readonly pop: boolean;
  readonly postmortemLabel: string;
}

export interface Otto {
  readonly look: Look;
  setLook(key: LookKey, options: LookOptions): void;
  // 0 keeps Otto whole. Above 0 shows the splat, spread out fully at 1.
  setSplat(progress: number): void;
  render(frame: Frame): void;
}

let ottoCount = 0;

// The landing pop is a CSS animation that ends at transform:none. On a prop
// itself it would wipe the prop's SVG transform and replace its own animation
// (twinkle, drip, steam). So the pop always runs on a plain wrapper.
function popWrappers(elements: readonly SVGElement[]): SVGElement[] {
  return elements.map((element) =>
    element.tagName === "defs" || element.classList.contains("no-pop")
      ? element
      : g({}, element),
  );
}

// Otto, an original octopus, drawn in SVG. In a spin, the face and freckles
// roll around the head, and the tentacles orbit and flare out with speed.
export function createOtto(host: HTMLElement): Otto {
  ottoCount += 1;
  const id = `otto${ottoCount}`;
  const skeleton = buildSkeleton(id);
  host.append(skeleton.svg);
  const tentacles = createTentacles(skeleton.layers[1]);
  const spots = createSpots(skeleton.spots);
  let look = LOOKS.neutral;
  let parts: readonly RollingPart[] = [];
  let splat: Splat | null = null;

  function setSplat(progress: number): void {
    skeleton.svg.classList.toggle("is-splat", progress > 0 && splat !== null);
    if (splat !== null && progress > 0) {
      splat.apply(progress);
    }
  }

  function setLook(key: LookKey, options: LookOptions): void {
    look = LOOKS[key];
    parts = rollingParts(look.face());
    skeleton.face.replaceChildren(...parts.map((item) => item.element));
    const context = { id, postmortemLabel: options.postmortemLabel };
    skeleton.back.replaceChildren(...(look.props.back?.(context) ?? []));
    skeleton.props.replaceChildren(
      ...popWrappers(look.props.front?.(context) ?? []),
    );
    splat = look.drop ? createSplat(id) : null;
    skeleton.fore.replaceChildren(...(splat === null ? [] : [splat.root]));
    for (const group of [skeleton.props, skeleton.fore]) {
      group.classList.toggle("pop", options.pop);
    }
    skeleton.svg.dataset.anim = look.shake ? "shake" : "";
    setSplat(0);
  }

  function render(frame: Frame): void {
    const { theta, flare, bob, tilt, sx, sy, pivot } = frame;
    skeleton.body.setAttribute(
      "transform",
      `translate(0 ${f1(bob)}) rotate(${f1(tilt)} 240 330) translate(240 ${pivot}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-240 -${pivot})`,
    );
    const shadowScale = clamp(1 + bob / 150, 0.6, 1.1);
    skeleton.shadow.setAttribute(
      "transform",
      `translate(240 482) scale(${shadowScale.toFixed(3)}) translate(-240 -482)`,
    );
    renderTentacles(tentacles, skeleton.layers, look, frame);
    rollHead(parts, spots, theta);
    const opacity = clamp((flare - 0.15) * 0.55, 0, 0.45).toFixed(2);
    for (const { group, arcs, direction } of skeleton.swooshes) {
      group.setAttribute("opacity", opacity);
      for (const arc of arcs) {
        arc.setAttribute(
          "stroke-dashoffset",
          String(f1(direction * theta * 214)),
        );
      }
    }
  }

  setLook("neutral", { pop: false, postmortemLabel: "" });
  render(REST_FRAME);
  return {
    get look() {
      return look;
    },
    setLook,
    setSplat,
    render,
  };
}

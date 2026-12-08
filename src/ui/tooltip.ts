import "./styles/tooltip.css";
import { h } from "./dom";

export interface Tooltip {
  show(target: Element, title: string, detail: string): void;
  hide(): void;
  // Shows the tooltip while the pointer is on the target or it has focus.
  bind(target: HTMLElement, title: string, detail: string): void;
}

// One tooltip for the page, placed above its target, or below it near the top.
export function createTooltip(): {
  readonly element: HTMLElement;
  readonly tooltip: Tooltip;
} {
  const title = h("b");
  const detail = h("span");
  const element = h(
    "div",
    { className: "tip", attrs: { "aria-hidden": "true" } },
    [title, detail],
  );

  function show(target: Element, titleText: string, detailText: string): void {
    title.textContent = titleText;
    detail.textContent = detailText;
    element.classList.add("on");
    const box = target.getBoundingClientRect();
    const width = element.offsetWidth;
    const height = element.offsetHeight;
    const above = box.top - height - 10;
    const top = above < 8 ? box.bottom + 10 : above;
    const centred = box.left + box.width / 2 - width / 2;
    const left = Math.max(8, Math.min(window.innerWidth - width - 8, centred));
    element.style.left = `${left}px`;
    element.style.top = `${top}px`;
  }

  function hide(): void {
    element.classList.remove("on");
  }

  function bind(
    target: HTMLElement,
    titleText: string,
    detailText: string,
  ): void {
    const open = () => show(target, titleText, detailText);
    target.addEventListener("pointerenter", open);
    target.addEventListener("pointerleave", hide);
    target.addEventListener("focus", open);
    target.addEventListener("blur", hide);
  }

  // The tooltip is fixed to the viewport, so a scroll would leave it behind.
  window.addEventListener("scroll", hide, { passive: true });

  return { element, tooltip: { show, hide, bind } };
}

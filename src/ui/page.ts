import "./styles/base.css";
import type { SiteModel } from "../model";
import { h } from "./dom";
import { createFooter, createHeader } from "./header";
import { createHero } from "./hero/hero";
import { createLatestSection } from "./history/latest";
import { createHistorySection } from "./history/section";
import { createTooltip } from "./tooltip";

export interface Page {
  show(model: SiteModel): void;
}

// The whole page. Otto spins at once. The history shows when the data is in.
export interface PageOptions {
  readonly reducedMotion: boolean;
  // The line above the question, with today's UTC date, before the data is in.
  readonly eyebrow: string;
}

export function createPage(root: HTMLElement, options: PageOptions): Page {
  const { element: tip, tooltip } = createTooltip();
  const header = createHeader();
  const hero = createHero(options.reducedMotion, options.eyebrow);
  const main = h("main", { attrs: { id: "main" } }, [hero.element]);
  root.append(
    h("a", { className: "skip", attrs: { href: "#main" } }, [
      "Skip to content",
    ]),
    header.element,
    main,
    createFooter(),
    tip,
  );
  return {
    show(model) {
      hero.show(model);
      if (model.kind === "unavailable") {
        header.hideSectionLinks();
        return;
      }
      main.append(
        createHistorySection(model.history, tooltip),
        createLatestSection(model.history),
      );
    },
  };
}

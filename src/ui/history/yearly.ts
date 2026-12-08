import type { HistoryModel } from "../../model";
import { h } from "../dom";
import { plural } from "../text";
import type { Tooltip } from "../tooltip";
import { currentYear, yearsNote } from "./format";

// The bar chart of incidents per calendar year, with its note.
export function createYearly(
  history: HistoryModel,
  tooltip: Tooltip,
): HTMLElement {
  const entries = history.annual;
  const highest = Math.max(0, ...entries.map((entry) => entry.count));
  const year = currentYear(history);
  const summary = entries.map((entry) => `${entry.label}: ${entry.count}`);
  const plot = h("div", {
    className: "yr-plot",
    attrs: {
      role: "img",
      "aria-label": `Incidents per year: ${summary.join(", ")}.`,
    },
  });
  entries.forEach((entry, index) => {
    const bar = h("i");
    const share = highest > 0 ? (entry.count / highest) * 100 : 0;
    bar.style.height = `${Math.max(3, share)}%`;
    if (index === 0 || index === entries.length - 1) {
      bar.append(h("b", {}, [String(entry.count)]));
    }
    const column = h(
      "div",
      {
        className: entry.year === year ? "yr hot" : "yr",
        attrs: { tabindex: "0" },
      },
      [bar, h("span", {}, [`’${String(entry.year).slice(2)}`])],
    );
    tooltip.bind(
      column,
      plural(entry.count, "incident", "incidents"),
      entry.label,
    );
    plot.append(column);
  });
  const note = yearsNote(history);
  return h("figure", { className: "card yearly" }, [
    h("figcaption", { className: "fig-title" }, [
      "Incidents per year",
      ...(note === null ? [] : [" ", h("span", {}, [note])]),
    ]),
    plot,
    h("div", { className: "yr-base", attrs: { "aria-hidden": "true" } }),
    h("p", { className: "yr-foot" }, [history.annualNote]),
  ]);
}

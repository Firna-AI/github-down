import type { HistoryModel } from "../../model";
import { h } from "../dom";
import { plural } from "../text";
import type { Tooltip } from "../tooltip";

// The count split by impact: a bar, a legend, and a table for screen readers.
export function createImpact(
  history: HistoryModel,
  tooltip: Tooltip,
): HTMLElement {
  const split = history.impactSplit;
  const summary = split.map(
    (item) => `${item.label.toLowerCase()} ${item.count}`,
  );
  const bar = h("div", {
    className: "seg",
    attrs: {
      role: "img",
      "aria-label": `Incidents by impact: ${summary.join(", ")}.`,
    },
  });
  const segments = split.map((item) => {
    const label = h("span", {}, [String(item.count)]);
    const segment = h(
      "div",
      { className: `sg imp-${item.impact}`, attrs: { tabindex: "0" } },
      [label],
    );
    segment.style.flex = String(item.count);
    tooltip.bind(
      segment,
      plural(item.count, "incident", "incidents"),
      `${item.label} · ${item.percent}% of ${history.count}`,
    );
    bar.append(segment);
    return { segment, label };
  });
  // A count shows in its segment only when it fits.
  const fitLabels = () => {
    for (const { segment, label } of segments) {
      label.hidden = false;
      label.hidden = label.scrollWidth + 14 > segment.clientWidth;
    }
  };
  new ResizeObserver(() => requestAnimationFrame(fitLabels)).observe(bar);

  const legend = h(
    "ul",
    { className: "legend" },
    split.map((item) =>
      h("li", {}, [h("i", { className: `imp-${item.impact}` }), item.label]),
    ),
  );
  const table = h("table", { className: "sr" }, [
    h("caption", {}, [
      `Incidents by impact ${history.since ?? "in the last 365 days"}`,
    ]),
    h("thead", {}, [
      h("tr", {}, [h("th", {}, ["Impact"]), h("th", {}, ["Incidents"])]),
    ]),
    h(
      "tbody",
      {},
      split.map((item) =>
        h("tr", {}, [
          h("td", {}, [item.label]),
          h("td", {}, [String(item.count)]),
        ]),
      ),
    ),
  ]);
  return h("figure", { className: "impact" }, [
    h("figcaption", { className: "fig-title" }, [
      "By impact, as GitHub rated each incident",
    ]),
    bar,
    legend,
    table,
  ]);
}

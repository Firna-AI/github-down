import "../styles/calendar-notes.css";
import { IMPACT_LABELS } from "../../model";
import type { HistoryModel } from "../../model";
import { h } from "../dom";
import { plural } from "../text";

function note(ring: string, strong: string, rest: string): HTMLLIElement {
  return h("li", {}, [
    h("i", { className: ring }),
    h("span", {}, [h("b", {}, [strong]), rest]),
  ]);
}

export function calendarTitle(history: Pick<HistoryModel, "since">): string {
  return history.since === null
    ? "A year of incidents, day by day"
    : `Incidents ${history.since}, day by day`;
}

export function calendarLegend(): HTMLElement {
  return h(
    "div",
    { className: "cal-legend", attrs: { "aria-hidden": "true" } },
    [
      h("em", {}, ["Fewer"]),
      ...[0, 1, 2, 3, 4].map((level) => h("i", { className: `lv-${level}` })),
      h("em", {}, ["4+ incidents"]),
    ],
  );
}

// The notes under the calendar: the worst day, today, and the unknown days of
// a partial history.
export function calendarNotes(history: HistoryModel): HTMLElement {
  const { worstDay, today, calendar } = history;
  const items: HTMLLIElement[] = [];
  if (worstDay.count > 0) {
    items.push(
      note(
        "ring",
        `Worst day: ${worstDay.fullDateLabel}`,
        `, ${plural(worstDay.count, "incident", "incidents")}`,
      ),
    );
  }
  const todayCount =
    today.count > 0
      ? `${plural(today.count, "incident", "incidents")} so far`
      : "no incidents so far";
  items.push(
    note("ring t", `Latest day: ${today.dateLabel}`, `, ${todayCount}`),
  );
  const firstKnown = calendar.find((day) => day.kind === "known");
  if (calendar[0]?.kind === "unknown" && firstKnown !== undefined) {
    items.push(
      note("ring u", "Unknown days", `, before ${firstKnown.shortDate}`),
    );
  }
  return h("ul", { className: "cal-notes" }, items);
}

// Every day with an incident, newest first.
export function calendarTable(history: HistoryModel): HTMLElement {
  const rows = history.calendarRows.map((day) =>
    h("tr", {}, [
      h("td", {}, [day.fullDateLabel]),
      h("td", {}, [String(day.count)]),
      h("td", {}, [
        day.worstImpact === null ? "" : IMPACT_LABELS[day.worstImpact],
      ]),
    ]),
  );
  const head = h(
    "tr",
    {},
    ["Day", "Incidents", "Worst impact"].map((name) => h("th", {}, [name])),
  );
  return h("details", { className: "table-view" }, [
    h("summary", {}, ["Show the data as a table"]),
    h("div", { className: "tv-scroll" }, [
      h("table", {}, [h("thead", {}, [head]), h("tbody", {}, rows)]),
    ]),
  ]);
}

import "../styles/history.css";
import "../styles/charts.css";
import type { HistoryModel } from "../../model";
import { h } from "../dom";
import type { Tooltip } from "../tooltip";
import { createCalendar } from "./calendar";
import { createCount } from "./count";
import { createImpact } from "./impact";
import { createTiles } from "./tiles";
import { createYearly } from "./yearly";

// "The receipts": the count, the incidents per year, the impact split, the
// tiles, and the calendar.
export function createHistorySection(
  history: HistoryModel,
  tooltip: Tooltip,
): HTMLElement {
  return h(
    "section",
    {
      className: "receipts",
      attrs: { id: "history", "aria-labelledby": "r-title" },
    },
    [
      h("div", { className: "wrap" }, [
        h("div", { className: "r-head" }, [
          createCount(history),
          createYearly(history, tooltip),
        ]),
        createImpact(history, tooltip),
        createTiles(history),
        createCalendar(history, tooltip),
      ]),
    ],
  );
}

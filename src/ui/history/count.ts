import type { HistoryModel } from "../../model";
import { h } from "../dom";
import { countWords, emphasize } from "../text";

// "309 incidents in 365 days.", the line under it, and the partial-history note.
export function createCount(history: HistoryModel): HTMLElement {
  const phrases = [
    ...(history.everyHours === null
      ? []
      : [`one every ${history.everyHours} hours`]),
    `${history.hoursOpen} hours`,
  ];
  const lede = h(
    "p",
    { className: "lede" },
    emphasize(history.timingText, phrases).map((run) =>
      run.strong ? h("b", {}, [run.text]) : run.text,
    ),
  );
  const heading = h(
    "h2",
    { className: "big-count", attrs: { id: "r-title" } },
    [
      h("span", { className: "n" }, [String(history.count)]),
      " ",
      h("span", { className: "t" }, [
        countWords(history.countText, history.count),
      ]),
    ],
  );
  return h("div", {}, [
    h("p", { className: "eyebrow-s" }, ["The receipts"]),
    heading,
    lede,
    ...(history.partialNotice === null
      ? []
      : [h("p", { className: "partial-note" }, [history.partialNotice])]),
  ]);
}

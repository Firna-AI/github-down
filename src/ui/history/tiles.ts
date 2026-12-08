import type { HistoryModel } from "../../model";
import { h } from "../dom";
import { historyTiles } from "./format";

export function createTiles(history: HistoryModel): HTMLElement {
  return h(
    "div",
    { className: "tiles" },
    historyTiles(history).map((tile) =>
      h("div", { className: "card tile" }, [
        h("span", { className: "v" }, [tile.value]),
        h("span", { className: "l" }, [tile.label]),
        ...(tile.note === ""
          ? []
          : [h("span", { className: "s" }, [tile.note])]),
      ]),
    ),
  );
}

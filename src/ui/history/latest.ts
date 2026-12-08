import "../styles/latest.css";
import type { HistoryModel, LatestIncident } from "../../model";
import { externalLink, h } from "../dom";
import { rowArrowIcon } from "../icons";

// One row is one link to the incident on githubstatus.com.
function incidentRow(
  row: LatestIncident,
  hiddenAtFirst: boolean,
): HTMLLIElement {
  const [name, impact, date, time, duration] = row.parts;
  const durationContent =
    row.resolvedAt === null
      ? h("span", { className: "ongoing" }, [duration.display])
      : duration.display;
  const link = externalLink(
    [
      h("span", { className: "inc-name" }, [name.display]),
      h("span", { className: "inc-meta" }, [
        h("span", { className: "inc-imp" }, [
          h("i", { className: `imp-${row.impact}` }),
          impact.display,
        ]),
        h("span", { className: "inc-date" }, [date.display]),
        h("span", { className: "inc-time" }, [time.display]),
        h("span", { className: "inc-dur" }, [durationContent]),
      ]),
      rowArrowIcon(),
    ],
    row.url,
    "inc",
  );
  link.setAttribute("aria-label", row.accessibleText);
  return h("li", hiddenAtFirst ? { className: "more-row" } : {}, [link]);
}

// The latest incidents of the window, newest first, with "Show N more".
export function createLatestSection(history: HistoryModel): HTMLElement {
  const { latest } = history;
  const list = h(
    "ol",
    { className: "inc-list" },
    latest.rows.map((row, index) =>
      incidentRow(row, index >= latest.visibleCount),
    ),
  );
  const parts: HTMLElement[] = [
    h("div", { className: "sec-head" }, [
      h("h2", { attrs: { id: "recent-title" } }, ["Latest incidents"]),
      h("p", {}, [`From githubstatus.com. ${latest.timeZoneText}`]),
    ]),
    list,
  ];
  if (latest.rows.length === 0) {
    parts.push(h("p", { className: "inc-empty" }, [history.countText]));
  }
  const showMore = latest.showMoreText;
  if (showMore !== null) {
    const button = h(
      "button",
      {
        className: "btn btn-ghost",
        attrs: { type: "button", "aria-expanded": "false" },
      },
      [showMore],
    );
    button.addEventListener("click", () => {
      const all = list.classList.toggle("all");
      button.textContent = all ? latest.showFewerText : showMore;
      button.setAttribute("aria-expanded", String(all));
    });
    parts.push(h("div", { className: "more-wrap" }, [button]));
  }
  return h(
    "section",
    {
      className: "recent",
      attrs: { id: "recent", "aria-labelledby": "recent-title" },
    },
    [h("div", { className: "wrap" }, parts)],
  );
}

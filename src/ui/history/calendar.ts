import "../styles/calendar.css";
import type { HistoryModel } from "../../model";
import { h } from "../dom";
import type { Tooltip } from "../tooltip";
import {
  calendarLegend,
  calendarNotes,
  calendarTable,
  calendarTitle,
} from "./calendar-notes";
import {
  fitCalendar,
  inBlock,
  monthLabels,
  placeDays,
} from "./calendar-layout";
import type { CalendarBlock, PlacedDay } from "./calendar-layout";
import { dayTip } from "./format";

const KEY_STEPS: Readonly<Record<string, number>> = {
  ArrowUp: -1,
  ArrowDown: 1,
  ArrowLeft: -7,
  ArrowRight: 7,
  Home: -9999,
  End: 9999,
};
const DAY_NAMES = ["Mon", "", "Wed", "", "Fri", "", ""];

function cellClass(item: PlacedDay, worst: number, today: number): string {
  const classes = ["c"];
  if (item.day.kind === "unknown") {
    classes.push("unknown");
  }
  if (item.index === worst) {
    classes.push("worst");
  }
  if (item.index === today) {
    classes.push("today");
  }
  return classes.join(" ");
}

// One square for each day of the window. It works with the pointer and with
// the arrow keys, and a table lists the same data.
export function createCalendar(
  history: HistoryModel,
  tooltip: Tooltip,
): HTMLElement {
  const days = history.calendar;
  const placed = placeDays(days);
  const weekCount = (placed.at(-1)?.week ?? 0) + 1;
  const worstIndex =
    history.worstDay.count > 0
      ? days.findIndex((day) => day.date === history.worstDay.date)
      : -1;
  const todayIndex = days.findIndex((day) => day.date === history.today.date);
  const cells = new Map<number, HTMLElement>();
  const cellIndex = new WeakMap<Element, number>();
  let current = todayIndex;
  let marked: HTMLElement | null = null;
  let lastWidth = -1;

  const live = h("p", { className: "sr", attrs: { "aria-live": "polite" } });
  const body = h("div", {
    className: "cal-body",
    attrs: {
      tabindex: "0",
      role: "group",
      "aria-labelledby": "cal-title",
      "aria-describedby": "cal-help",
    },
  });

  function renderBlock(block: CalendarBlock, pitch: number): HTMLElement {
    const months = monthLabels(placed, block).map(({ text, column }) => {
      const label = h("span", {}, [text]);
      label.style.left = `${column * pitch}px`;
      return label;
    });
    const grid = h("div", { className: "cal-grid" });
    for (const item of placed) {
      if (!inBlock(item, block)) {
        continue;
      }
      const cell = h("i", {
        className: cellClass(item, worstIndex, todayIndex),
      });
      if (item.day.kind === "known") {
        cell.dataset.n = String(Math.min(4, item.day.count));
      }
      cell.style.gridColumn = String(item.week - block.firstWeek + 1);
      cell.style.gridRow = String(item.row + 1);
      cells.set(item.index, cell);
      cellIndex.set(cell, item.index);
      grid.append(cell);
    }
    return h("div", { className: "cal-block" }, [
      h("span"),
      h("div", { className: "cal-months" }, months),
      h(
        "div",
        { className: "cal-days" },
        DAY_NAMES.map((name) => h("span", {}, [name])),
      ),
      grid,
    ]);
  }

  function focusDay(index: number): void {
    marked?.classList.remove("cur");
    marked = null;
    const cell = cells.get(index);
    const day = days[index];
    if (cell === undefined || day === undefined) {
      return;
    }
    cell.classList.add("cur");
    marked = cell;
    const [count, detail] = dayTip(day);
    tooltip.show(cell, count, detail);
    live.textContent = `${count}, ${detail}`;
  }

  function layout(): void {
    const grid = fitCalendar(body.clientWidth, weekCount);
    body.style.setProperty("--cell", `${grid.cell}px`);
    body.style.setProperty("--gap", `${grid.gap}px`);
    body.style.setProperty("--lab", `${grid.labelWidth}px`);
    cells.clear();
    body.replaceChildren(
      ...grid.blocks.map((block) => renderBlock(block, grid.pitch)),
    );
    if (document.activeElement === body) {
      focusDay(current);
    }
  }

  body.addEventListener("pointerover", (event) => {
    const target = event.target;
    const index = target instanceof Element ? cellIndex.get(target) : undefined;
    const day = index === undefined ? undefined : days[index];
    if (target instanceof Element && day !== undefined) {
      tooltip.show(target, ...dayTip(day));
    }
  });
  body.addEventListener("pointerleave", () => {
    if (document.activeElement !== body) {
      tooltip.hide();
    }
  });
  body.addEventListener("focus", () => focusDay(current));
  body.addEventListener("blur", () => {
    tooltip.hide();
    marked?.classList.remove("cur");
    marked = null;
  });
  body.addEventListener("keydown", (event) => {
    const step = KEY_STEPS[event.key];
    if (step === undefined) {
      if (event.key === "Escape") {
        tooltip.hide();
      }
      return;
    }
    event.preventDefault();
    current = Math.max(0, Math.min(days.length - 1, current + step));
    focusDay(current);
  });
  new ResizeObserver(() => {
    const width = body.clientWidth;
    if (Math.abs(width - lastWidth) > 1) {
      lastWidth = width;
      requestAnimationFrame(layout);
    }
  }).observe(body);

  return h("figure", { className: "card cal-card" }, [
    h("div", { className: "cal-head" }, [
      h("div", {}, [
        h("h3", { attrs: { id: "cal-title" } }, [calendarTitle(history)]),
        h("p", {}, [
          "Each square is one day. Darker squares had more incidents.",
        ]),
      ]),
      calendarLegend(),
    ]),
    body,
    calendarNotes(history),
    h("p", { className: "sr", attrs: { id: "cal-help" } }, [
      "Use the arrow keys to move between days. The table below lists every day with an incident.",
    ]),
    live,
    calendarTable(history),
  ]);
}

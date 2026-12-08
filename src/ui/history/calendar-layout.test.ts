import { expect, it } from "vitest";

import type { StatusData } from "../../data";
import { buildSiteModel } from "../../model";
import { monthLabels, placeDays } from "./calendar-layout";

const noIncidents: StatusData = {
  history: {
    kind: "full",
    pages: [],
    coverage: {
      start: Date.parse("2025-10-01T00:00Z"),
      end: Date.parse("2026-12-31T23:59:59.999Z"),
    },
  },
  openIncidents: { kind: "available", incidents: [] },
};

function calendarOn(now: string) {
  const model = buildSiteModel(noIncidents, Date.parse(now));
  if (model.kind === "unavailable") {
    throw new Error("Expected a history for the calendar");
  }
  return model.history.calendar;
}

it("puts each day in the row of its UTC weekday and in its week column", () => {
  // The window runs from Wed 3 Dec 2025 to Wed 2 Dec 2026.
  const placed = placeDays(calendarOn("2026-12-02T19:43:09.690Z"));
  const where = (date: string) => {
    const day = placed.find((item) => item.day.date === date);
    return day === undefined ? null : { date, week: day.week, row: day.row };
  };

  expect(
    ["2025-12-03", "2025-12-08", "2025-12-14", "2026-12-02"].map(where),
  ).toEqual([
    { date: "2025-12-03", week: 0, row: 2 },
    { date: "2025-12-08", week: 1, row: 0 },
    { date: "2025-12-14", week: 1, row: 6 },
    { date: "2026-12-02", week: 52, row: 2 },
  ]);
});

it("names each month over the week of its first day, at least three weeks apart", () => {
  const block = { firstWeek: 0, weeks: 54 };
  const fullYear = monthLabels(
    placeDays(calendarOn("2026-12-02T19:43:09.690Z")),
    block,
  );
  // The window starts on Tue 25 Nov 2025, so 1 Dec falls one week later.
  const lateStart = monthLabels(
    placeDays(calendarOn("2026-11-24T12:00:00Z")),
    block,
  );

  expect(fullYear.map(({ text, column }) => `${text}@${column}`)).toEqual([
    "Dec@0",
    "Jan@4",
    "Feb@8",
    "Mar@12",
    "Apr@17",
    "May@21",
    "Jun@26",
    "Jul@30",
    "Aug@34",
    "Sep@39",
    "Oct@43",
    "Nov@47",
    "Dec@52",
  ]);
  expect(
    lateStart.slice(0, 3).map(({ text, column }) => `${text}@${column}`),
  ).toEqual(["Nov@0", "Jan@5", "Feb@9"]);
});

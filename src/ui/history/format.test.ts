import { expect, it } from "vitest";

import type { CalendarDay, KnownCalendarDay } from "../../model";
import { dayTip, historyTiles, yearsNote } from "./format";

const monday = {
  date: "2026-02-09",
  weekday: "Monday",
  weekdayIndex: 0,
  shortDate: "9 Feb",
  dateLabel: "Mon 9 Feb",
  fullDateLabel: "Mon 9 Feb 2026",
} as const;

it("describes each calendar square by its count, date, and worst impact", () => {
  const days: CalendarDay[] = [
    { ...monday, kind: "known", count: 7, worstImpact: "critical" },
    { ...monday, kind: "known", count: 1, worstImpact: "none" },
    { ...monday, kind: "known", count: 0, worstImpact: null },
    { ...monday, kind: "unknown", count: null, worstImpact: null },
  ];

  expect(days.map((day) => dayTip(day))).toEqual([
    ["7 incidents", "Mon 9 Feb 2026 · worst: critical"],
    ["1 incident", "Mon 9 Feb 2026 · worst: no impact"],
    ["No incidents", "Mon 9 Feb 2026"],
    ["Unknown", "Mon 9 Feb 2026"],
  ]);
});

it("shows the four tiles, with the best weekday beside the worst", () => {
  const tiles = historyTiles({
    incidentDays: 185,
    incidentDayText: "About every other day.",
    medianMinutes: 74,
    longestCalmDays: 8,
    worstWeekday: {
      weekday: "Thursday",
      days: 53,
      incidentDays: 40,
      percent: 75,
    },
    bestWeekday: {
      weekday: "Saturday",
      days: 52,
      incidentDays: 5,
      percent: 10,
    },
  });

  expect(tiles).toEqual([
    {
      value: "185",
      label: "days with an incident",
      note: "About every other day.",
    },
    {
      value: "74 min",
      label: "median incident",
      note: "Long enough to cancel a demo.",
    },
    {
      value: "8 days",
      label: "longest calm streak",
      note: "Otto’s personal best.",
    },
    {
      value: "75%",
      label: "of Thursdays had an incident",
      note: "The worst weekday. Saturdays: 10%.",
    },
  ]);
});

it("dates the bar of the current year only when the chart has that year", () => {
  const today: KnownCalendarDay = {
    date: "2026-12-08",
    weekday: "Tuesday",
    weekdayIndex: 1,
    shortDate: "8 Dec",
    dateLabel: "Tue 8 Dec",
    fullDateLabel: "Tue 8 Dec 2026",
    kind: "known",
    count: 0,
    worstImpact: null,
  };
  const pastYear = { year: 2025, count: 207, label: "2025" };
  const thisYear = { year: 2026, count: 298, label: "2026, so far" };

  expect(yearsNote({ today, annual: [pastYear, thisYear] })).toBe(
    "2026 to 8 Dec",
  );
  expect(yearsNote({ today, annual: [pastYear] })).toBeNull();
});

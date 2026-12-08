import { IMPACT_LABELS } from "../../model";
import type { CalendarDay, HistoryModel } from "../../model";
import { plural } from "../text";

export interface Tile {
  readonly value: string;
  readonly label: string;
  readonly note: string;
}

// The tooltip of a calendar square: its count, and its date with the worst
// impact of the day.
export function dayTip(day: CalendarDay): readonly [string, string] {
  if (day.kind === "unknown") {
    return ["Unknown", day.fullDateLabel];
  }
  if (day.worstImpact === null) {
    return ["No incidents", day.fullDateLabel];
  }
  const impact = IMPACT_LABELS[day.worstImpact].toLowerCase();
  return [
    plural(day.count, "incident", "incidents"),
    `${day.fullDateLabel} · worst: ${impact}`,
  ];
}

export function historyTiles(
  history: Pick<
    HistoryModel,
    | "incidentDays"
    | "incidentDayText"
    | "medianMinutes"
    | "longestCalmDays"
    | "worstWeekday"
    | "bestWeekday"
  >,
): readonly Tile[] {
  const { medianMinutes, worstWeekday: worst, bestWeekday: best } = history;
  return [
    {
      value: String(history.incidentDays),
      label: "days with an incident",
      note: history.incidentDayText,
    },
    medianMinutes === null
      ? { value: "–", label: "median incident", note: "" }
      : {
          value: `${medianMinutes} min`,
          label: "median incident",
          note: "Long enough to cancel a demo.",
        },
    {
      value: plural(history.longestCalmDays, "day", "days"),
      label: "longest calm streak",
      note: "Otto’s personal best.",
    },
    {
      value: `${worst.percent}%`,
      label: `of ${worst.weekday}s had an incident`,
      note: `The worst weekday. ${best.weekday}s: ${best.percent}%.`,
    },
  ];
}

export function currentYear(history: Pick<HistoryModel, "today">): number {
  return Number(history.today.date.slice(0, 4));
}

// The note beside "Incidents per year", as "2026 to 8 Dec", when the chart
// has the current year.
export function yearsNote(
  history: Pick<HistoryModel, "today" | "annual">,
): string | null {
  const year = currentYear(history);
  return history.annual.some((entry) => entry.year === year)
    ? `${year} to ${history.today.shortDate}`
    : null;
}

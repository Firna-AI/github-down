import type { HistoryCoverage, Impact, Incident } from "../data";
import { DAY_MS, WINDOW_DAYS, utcDayStart } from "../data/timestamps";
import { WEEKDAYS, utcDate } from "./dates";
import type { UtcDate, Weekday } from "./dates";
import { IMPACTS } from "./impacts";

export type KnownCalendarDay = UtcDate & {
  readonly kind: "known";
  readonly count: number;
  readonly worstImpact: Impact | null;
};

export type CalendarDay =
  | KnownCalendarDay
  | (UtcDate & {
      readonly kind: "unknown";
      readonly count: null;
      readonly worstImpact: null;
    });

export interface WeekdayShare {
  readonly weekday: Weekday;
  readonly days: number;
  readonly incidentDays: number;
  readonly percent: number | null;
}

export type ScoredWeekday = WeekdayShare & { readonly percent: number };

export function buildCalendar(
  start: number,
  coverage: HistoryCoverage,
  incidents: readonly Incident[],
): readonly CalendarDay[] {
  const starts = new Map<number, { count: number; worstImpact: Impact }>();
  for (const incident of incidents) {
    const day = utcDayStart(incident.startedAt);
    const tally = starts.get(day);
    if (tally === undefined) {
      starts.set(day, { count: 1, worstImpact: incident.impact });
    } else {
      tally.count++;
      if (
        IMPACTS.indexOf(incident.impact) < IMPACTS.indexOf(tally.worstImpact)
      ) {
        tally.worstImpact = incident.impact;
      }
    }
  }

  return Array.from({ length: WINDOW_DAYS }, (_, index) => {
    const day = start + index * DAY_MS;
    const date = utcDate(day);
    if (day < coverage.start || day > coverage.end) {
      return { ...date, kind: "unknown", count: null, worstImpact: null };
    }
    const tally = starts.get(day);
    return {
      ...date,
      kind: "known",
      count: tally?.count ?? 0,
      worstImpact: tally?.worstImpact ?? null,
    };
  });
}

export function summarizeCalendar(calendar: readonly CalendarDay[]) {
  const known = calendar.filter((day) => day.kind === "known");
  const first = known[0];
  const today = known.at(-1);
  if (first === undefined || today === undefined) {
    throw new Error("The history window must include today");
  }

  let worstDay = first;
  let calmStreak = 0;
  let longestCalmDays = 0;
  const calendarRows: KnownCalendarDay[] = [];
  for (const day of known) {
    if (day.count > worstDay.count) {
      worstDay = day;
    }
    if (day.count > 0) {
      calmStreak = 0;
      calendarRows.push(day);
    } else {
      calmStreak++;
      longestCalmDays = Math.max(longestCalmDays, calmStreak);
    }
  }

  const weekdays = WEEKDAYS.map((weekday): WeekdayShare => {
    const days = known.filter((day) => day.weekday === weekday);
    const incidentDays = days.filter((day) => day.count > 0).length;
    return {
      weekday,
      days: days.length,
      incidentDays,
      percent:
        days.length === 0
          ? null
          : Math.round((incidentDays * 100) / days.length),
    };
  });
  const scored = weekdays.filter(
    (share): share is ScoredWeekday => share.percent !== null,
  );
  const firstWeekday = scored[0];
  const todayWeekday = scored.find((share) => share.weekday === today.weekday);
  if (firstWeekday === undefined || todayWeekday === undefined) {
    throw new Error("The history window must include today's weekday");
  }
  const share = (a: ScoredWeekday, b: ScoredWeekday) =>
    a.incidentDays * b.days - b.incidentDays * a.days;
  let worstWeekday = firstWeekday;
  let bestWeekday = firstWeekday;
  for (const weekday of scored) {
    if (share(weekday, worstWeekday) > 0) {
      worstWeekday = weekday;
    }
    if (share(weekday, bestWeekday) < 0) {
      bestWeekday = weekday;
    }
  }

  return {
    first,
    today,
    worstDay,
    calendarRows: calendarRows.reverse(),
    incidentDays: calendarRows.length,
    longestCalmDays,
    weekdays,
    todayWeekday,
    worstWeekday,
    bestWeekday,
  };
}

import type { HistoryFeed, Impact, Incident, OpenIncidentsFeed } from "../data";
import { ANNUAL_NOTE, annualCounts } from "./annual";
import type { AnnualCount } from "./annual";
import { buildCalendar, summarizeCalendar } from "./calendar";
import type {
  CalendarDay,
  KnownCalendarDay,
  ScoredWeekday,
  WeekdayShare,
} from "./calendar";
import { DAY_MS, MINUTE_MS, WINDOW_DAYS, utcDayStart } from "./dates";
import { IMPACTS, IMPACT_LABELS } from "./impacts";
import { latestIncidents } from "./latest";
import type { LatestIncidents } from "./latest";
import { medianMinutes, openHours } from "./statistics";

export interface HistoryWindow {
  readonly start: string;
  readonly end: string;
  readonly days: number;
}

export interface ImpactCount {
  readonly impact: Impact;
  readonly label: string;
  readonly count: number;
  readonly percent: number;
}

export interface HistoryModel {
  readonly window: HistoryWindow;
  readonly count: number;
  readonly impactSplit: readonly ImpactCount[];
  readonly everyHours: number | null;
  readonly hoursOpen: number;
  readonly percentOpen: string;
  readonly incidentDays: number;
  readonly medianMinutes: number | null;
  readonly longestCalmDays: number;
  readonly weekdays: readonly WeekdayShare[];
  readonly todayWeekday: ScoredWeekday;
  readonly worstWeekday: ScoredWeekday;
  readonly bestWeekday: ScoredWeekday;
  readonly calendar: readonly CalendarDay[];
  readonly calendarRows: readonly KnownCalendarDay[];
  readonly worstDay: KnownCalendarDay;
  readonly today: KnownCalendarDay;
  readonly annual: readonly AnnualCount[];
  readonly annualNote: string;
  readonly latest: LatestIncidents;
  readonly countText: string;
  readonly timingText: string;
  readonly incidentDayText: string;
  readonly partialNotice: string | null;
  readonly since: string | null;
}

type AvailableHistory = Exclude<HistoryFeed, { kind: "unavailable" }>;

function uniqueIncidents(
  history: AvailableHistory,
  open: OpenIncidentsFeed,
): readonly Incident[] {
  const rows =
    history.kind === "full"
      ? history.pages.flatMap((page) => page.incidents)
      : history.incidents;
  const byCode = new Map<string, Incident>();
  for (const row of rows) {
    const earlier = byCode.get(row.code);
    if (
      earlier === undefined ||
      (earlier.resolvedAt === null && row.resolvedAt !== null)
    ) {
      byCode.set(row.code, row);
    }
  }

  if (history.kind === "full" && open.kind === "available") {
    for (const current of open.incidents) {
      const row = byCode.get(current.code);
      // The unresolved feed can add seconds to the same reported start.
      if (
        row?.resolvedAt === null &&
        Math.floor(row.startedAt / MINUTE_MS) ===
          Math.floor(current.startedAt / MINUTE_MS)
      ) {
        byCode.set(row.code, { ...row, startedAt: current.startedAt });
      }
    }
  }
  return [...byCode.values()];
}

function impactSplit(incidents: readonly Incident[]): readonly ImpactCount[] {
  const counts: Record<Impact, number> = {
    critical: 0,
    major: 0,
    minor: 0,
    none: 0,
  };
  for (const incident of incidents) {
    counts[incident.impact]++;
  }
  return IMPACTS.filter((impact) => counts[impact] > 0).map((impact) => ({
    impact,
    label: IMPACT_LABELS[impact],
    count: counts[impact],
    percent: Math.round((counts[impact] * 100) / incidents.length),
  }));
}

export function buildHistory(
  source: AvailableHistory,
  open: OpenIncidentsFeed,
  now: number,
): HistoryModel {
  const today = utcDayStart(now);
  const normalStart = today - (WINDOW_DAYS - 1) * DAY_MS;
  const throughToday = uniqueIncidents(source, open).filter(
    (incident) => utcDayStart(incident.startedAt) <= today,
  );
  const oldest = throughToday.reduce(
    (day, incident) => Math.min(day, utcDayStart(incident.startedAt)),
    Infinity,
  );
  const partial = source.kind === "partial";
  const start =
    partial && Number.isFinite(oldest)
      ? Math.max(normalStart, oldest)
      : normalStart;
  const inWindow = throughToday.filter(
    (incident) => utcDayStart(incident.startedAt) >= start,
  );
  const calendar = buildCalendar(normalStart, start, inWindow);
  const { first, ...summary } = summarizeCalendar(calendar);

  const days = (today - start) / DAY_MS + 1;
  const totalHours = days * 24;
  const count = inWindow.length;
  const everyHours = count === 0 ? null : Math.round(totalHours / count);
  const hoursOpen = openHours(inWindow, now);
  const percentOpen = ((hoursOpen * 100) / totalHours).toFixed(1);
  const since = partial ? `since ${first.shortDate}` : null;
  const period = since === null ? "the year" : `the window ${since}`;
  const cadence =
    everyHours === null
      ? ""
      : `That’s one every ${everyHours} hours on average. `;
  const incidentShare = summary.incidentDays / days;

  return {
    ...summary,
    window: { start: first.date, end: summary.today.date, days },
    count,
    calendar,
    impactSplit: impactSplit(inWindow),
    everyHours,
    hoursOpen,
    percentOpen,
    medianMinutes: medianMinutes(inWindow),
    annual: annualCounts(
      new Date(now).getUTCFullYear(),
      source.kind === "full" ? source.pages : null,
      throughToday,
    ),
    annualNote: ANNUAL_NOTE,
    latest: latestIncidents(inWindow),
    countText: `${count} ${count === 1 ? "incident" : "incidents"} ${since ?? "in 365 days"}.`,
    timingText: `${cadence}Incidents were open for ${hoursOpen} hours in total, ${percentOpen}% of ${period}.`,
    incidentDayText:
      incidentShare > 0.45 && incidentShare < 0.56
        ? "About every other day."
        : `${Math.round(incidentShare * 100)}% of ${period}.`,
    partialNotice: partial
      ? `Otto could only read back to ${first.shortDate}. Reload later for the full year.`
      : null,
    since,
  };
}

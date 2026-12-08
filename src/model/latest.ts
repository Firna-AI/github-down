import type { Incident } from "../data";
import { MINUTE_MS, utcDate, utcTime } from "./dates";
import { IMPACT_LABELS } from "./impacts";

export interface LatestIncident extends Incident {
  readonly dateLabel: string;
  readonly endDateLabel: string | null;
  readonly startTime: string;
  readonly endTime: string;
  readonly impactLabel: string;
  readonly durationMinutes: number | null;
  readonly durationText: string;
  readonly accessibleText: string;
}

export interface LatestIncidents {
  readonly rows: readonly LatestIncident[];
  readonly visibleCount: number;
  readonly showMoreText: string | null;
  readonly showFewerText: string;
  readonly timeZoneText: string;
}

function durationText(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const rest = String(minutes % 60).padStart(2, "0");
  return `${Math.floor(minutes / 60)} h ${rest} min`;
}

function latestRow(incident: Incident): LatestIncident {
  const { startedAt, resolvedAt } = incident;
  const startDate = utcDate(startedAt);
  const endDate = resolvedAt === null ? null : utcDate(resolvedAt);
  const endDateLabel =
    endDate !== null && endDate.date !== startDate.date
      ? endDate.dateLabel
      : null;
  const startTime = utcTime(startedAt);
  const endTime = resolvedAt === null ? "now" : utcTime(resolvedAt);
  const durationMinutes =
    resolvedAt === null
      ? null
      : Math.round((resolvedAt - startedAt) / MINUTE_MS);
  const impactLabel = IMPACT_LABELS[incident.impact];
  const impactText =
    incident.impact === "none" ? impactLabel : `${impactLabel} impact`;
  const timing =
    resolvedAt === null
      ? `started ${startTime} UTC, ongoing`
      : `${startTime} to ${endTime} UTC${endDateLabel === null ? "" : ` on ${endDateLabel}`}`;

  return {
    ...incident,
    dateLabel: startDate.dateLabel,
    endDateLabel,
    startTime,
    endTime,
    impactLabel,
    durationMinutes,
    durationText:
      durationMinutes === null ? "Ongoing" : durationText(durationMinutes),
    accessibleText: `${incident.name}. ${impactText}, ${startDate.dateLabel}, ${timing}. Opens githubstatus.com.`,
  };
}

export function latestIncidents(
  incidents: readonly Incident[],
): LatestIncidents {
  const rows = incidents
    .toSorted((a, b) => b.startedAt - a.startedAt)
    .slice(0, 40)
    .map(latestRow);
  const visibleCount = Math.min(10, rows.length);
  const extra = rows.length - visibleCount;
  return {
    rows,
    visibleCount,
    showMoreText: extra > 0 ? `Show ${extra} more` : null,
    showFewerText: "Show fewer",
    timeZoneText: "Times in UTC.",
  };
}

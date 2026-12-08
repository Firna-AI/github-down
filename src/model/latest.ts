import type { Incident } from "../data";
import { MINUTE_MS, utcDate, utcTime } from "./dates";
import { IMPACT_LABELS } from "./impacts";

interface IncidentPart {
  readonly display: string;
  readonly spoken: string;
}

export interface LatestIncident extends Incident {
  readonly parts: readonly [
    name: IncidentPart,
    impact: IncidentPart,
    date: IncidentPart,
    time: IncidentPart,
    duration: IncidentPart,
  ];
  readonly accessibleText: string;
}

export interface LatestIncidents {
  readonly rows: readonly LatestIncident[];
  readonly visibleCount: number;
  readonly showMoreText: string | null;
  readonly showFewerText: string;
  readonly timeZoneText: string;
}

function durationPart(minutes: number): IncidentPart {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const spokenMinutes = `${rest} ${rest === 1 ? "minute" : "minutes"}`;
  if (hours === 0) {
    return { display: `${minutes} min`, spoken: spokenMinutes };
  }
  const spokenHours = `${hours} ${hours === 1 ? "hour" : "hours"}`;
  return {
    display: `${hours} h ${String(rest).padStart(2, "0")} min`,
    spoken: rest === 0 ? spokenHours : `${spokenHours} ${spokenMinutes}`,
  };
}

function latestRow(incident: Incident): LatestIncident {
  const { startedAt, resolvedAt } = incident;
  const startDate = utcDate(startedAt);
  const endDate = resolvedAt === null ? null : utcDate(resolvedAt);
  const endDay =
    endDate !== null && endDate.date !== startDate.date
      ? ` on ${endDate.dateLabel}`
      : "";
  const startTime = utcTime(startedAt);
  const endTime = resolvedAt === null ? "now" : utcTime(resolvedAt);
  const impactLabel = IMPACT_LABELS[incident.impact];
  const parts: LatestIncident["parts"] = [
    { display: incident.name, spoken: incident.name },
    {
      display: impactLabel,
      spoken:
        incident.impact === "none" ? impactLabel : `${impactLabel} impact`,
    },
    { display: startDate.dateLabel, spoken: startDate.dateLabel },
    {
      display: `${startTime}–${endTime}`,
      spoken:
        resolvedAt === null
          ? `started ${startTime} UTC`
          : `${startTime} to ${endTime} UTC${endDay}`,
    },
    resolvedAt === null
      ? { display: "Ongoing", spoken: "ongoing" }
      : durationPart(Math.round((resolvedAt - startedAt) / MINUTE_MS)),
  ];
  const [name, ...details] = parts;

  return {
    ...incident,
    parts,
    accessibleText: `${name.spoken}. ${details.map((part) => part.spoken).join(", ")}. Opens githubstatus.com.`,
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

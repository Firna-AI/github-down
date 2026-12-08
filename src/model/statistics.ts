import type { Incident } from "../data";
import { HOUR_MS, MINUTE_MS } from "./dates";

export function openHours(incidents: readonly Incident[], now: number): number {
  const chronological = incidents.toSorted((a, b) => a.startedAt - b.startedAt);
  let total = 0;
  let coveredUntil = -Infinity;
  for (const incident of chronological) {
    const end = incident.resolvedAt ?? now;
    const uncoveredStart = Math.max(incident.startedAt, coveredUntil);
    if (end > uncoveredStart) {
      total += end - uncoveredStart;
      coveredUntil = end;
    }
  }
  return Math.round(total / HOUR_MS);
}

export function medianMinutes(incidents: readonly Incident[]): number | null {
  const durations = incidents
    .flatMap(({ startedAt, resolvedAt }) =>
      resolvedAt === null ? [] : [resolvedAt - startedAt],
    )
    .sort((a, b) => a - b);
  const lower = durations[Math.floor((durations.length - 1) / 2)];
  const upper = durations[Math.floor(durations.length / 2)];
  if (lower === undefined || upper === undefined) {
    return null;
  }
  return Math.round((lower + upper) / (2 * MINUTE_MS));
}

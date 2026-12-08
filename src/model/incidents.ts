import type { HistoryFeed, Incident, OpenIncidentsFeed } from "../data";
import { MINUTE_MS } from "./dates";

export type AvailableHistory = Exclude<HistoryFeed, { kind: "unavailable" }>;

export interface ReconciledIncident extends Incident {
  readonly listedAsUnresolved: boolean;
}

export function reconcileIncidents(
  history: AvailableHistory,
  open: OpenIncidentsFeed,
): readonly ReconciledIncident[] {
  const rows =
    history.kind === "full"
      ? history.pages.flatMap((page) => page.incidents)
      : history.incidents;
  const byCode = new Map<string, ReconciledIncident>();
  for (const row of rows) {
    const earlier = byCode.get(row.code);
    if (
      earlier === undefined ||
      (earlier.resolvedAt === null && row.resolvedAt !== null)
    ) {
      byCode.set(row.code, { ...row, listedAsUnresolved: false });
    }
  }

  if (open.kind === "available") {
    for (const current of open.incidents) {
      const row = byCode.get(current.code);
      // The unresolved feed can add seconds to the same reported start.
      const startedAt =
        row !== undefined &&
        Math.floor(row.startedAt / MINUTE_MS) !==
          Math.floor(current.startedAt / MINUTE_MS)
          ? row.startedAt
          : current.startedAt;
      byCode.set(current.code, {
        ...current,
        startedAt,
        resolvedAt: null,
        listedAsUnresolved: true,
      });
    }
  }
  return [...byCode.values()].sort((a, b) => b.startedAt - a.startedAt);
}

import { vi } from "vitest";

import type { StatusFetch } from "../index";
import aprilToJune from "./history-apr-jun.json";
import octoberToDecember from "./history-oct-dec.json";
import latestFixture from "./latest-incidents.json";

export const HISTORY_URLS = [1, 2, 3, 4, 5].map(
  (page) => `https://www.githubstatus.com/history.json?page=${page}`,
);
export const LATEST_URL = "https://www.githubstatus.com/api/v2/incidents.json";
export const UNRESOLVED_URL =
  "https://www.githubstatus.com/api/v2/incidents/unresolved.json";

export const unresolvedFixture = {
  incidents: latestFixture.incidents.filter(
    (incident) => incident.resolved_at === null,
  ),
};

export const smallHistoryPages = [
  octoberToDecember,
  { start_time: "2026-07-01T00:00:00Z", months: [] },
  aprilToJune,
  { start_time: "2026-01-01T00:00:00Z", months: [] },
  { start_time: "2025-10-01T00:00:00Z", months: [] },
];

export function jsonResponse(body: unknown) {
  return { ok: true, json: () => Promise.resolve(body) };
}

export function statusFetch(
  historyPages: readonly unknown[] = smallHistoryPages,
  unresolved: unknown = unresolvedFixture,
  latest: unknown = latestFixture,
) {
  const responses = new Map<string, unknown>([
    ...HISTORY_URLS.map((url, index): [string, unknown] => [
      url,
      historyPages[index],
    ]),
    [UNRESOLVED_URL, unresolved],
    [LATEST_URL, latest],
  ]);
  return vi.fn<StatusFetch>(async (url) => {
    if (!responses.has(url)) {
      throw new Error(`Unexpected test URL: ${url}`);
    }
    return jsonResponse(responses.get(url));
  });
}

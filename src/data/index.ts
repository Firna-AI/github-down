import { parseHistoryPage } from "./history";
import type { HistoryPage } from "./history";
import { GITHUB_STATUS_URL, parseIncidentFeed } from "./incidents";
import type { Incident } from "./incidents";
import { utcDayStart, utcWindowStart } from "./timestamps";

export { parseHistoryPage } from "./history";
export type { HistoryPage } from "./history";
export { GITHUB_STATUS_URL, parseIncidentFeed } from "./incidents";
export type { Impact, Incident } from "./incidents";

export interface HistoryCoverage {
  // Inclusive UTC timestamps. The start is always at midnight.
  readonly start: number;
  readonly end: number;
}

export type HistoryFeed =
  | {
      readonly kind: "full";
      readonly pages: readonly HistoryPage[];
      readonly coverage: HistoryCoverage;
    }
  | {
      readonly kind: "partial";
      readonly incidents: readonly Incident[];
      readonly coverage: HistoryCoverage;
    }
  | { readonly kind: "unavailable" };

export type OpenIncidentsFeed =
  | { readonly kind: "available"; readonly incidents: readonly Incident[] }
  | { readonly kind: "unavailable" };

export interface StatusData {
  readonly history: HistoryFeed;
  readonly openIncidents: OpenIncidentsFeed;
}

export type StatusFetch = (
  url: string,
  options: { signal: AbortSignal },
) => Promise<{ readonly ok: boolean; json(): Promise<unknown> }>;

const HISTORY_PAGES = [1, 2, 3, 4, 5];
const INCIDENTS_URL = `${GITHUB_STATUS_URL}api/v2/incidents`;
const TIMEOUT_MS = 10_000;

async function readFeed<T>(
  fetch: StatusFetch,
  url: string,
  parse: (value: unknown) => T,
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error("GitHub Status feed timed out"));
    }, TIMEOUT_MS);
  });
  const request = async () => {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error("GitHub Status feed returned an HTTP error");
    }
    return parse(await response.json());
  };

  try {
    return await Promise.race([request(), deadline]);
  } finally {
    clearTimeout(timer);
  }
}

async function loadHistory(
  fetch: StatusFetch,
  now: number,
): Promise<HistoryFeed> {
  try {
    const pages = await Promise.all(
      HISTORY_PAGES.map((page) =>
        readFeed(
          fetch,
          `${GITHUB_STATUS_URL}history.json?page=${page}`,
          parseHistoryPage,
        ),
      ),
    );
    const quarterIndex = (page: HistoryPage) => page.year * 4 + page.quarter;
    const [first] = pages;
    const last = pages.at(-1);
    if (
      first === undefined ||
      last === undefined ||
      pages.some(
        (page, index) => quarterIndex(page) !== quarterIndex(first) - index,
      )
    ) {
      throw new Error(
        "GitHub Status history has a missing or repeated quarter",
      );
    }
    const coverage = {
      start: Date.UTC(last.year, (last.quarter - 1) * 3, 1),
      end: Date.UTC(first.year, first.quarter * 3, 1) - 1,
    };
    if (coverage.start > utcWindowStart(now) || coverage.end < now) {
      throw new Error("GitHub Status history does not cover the window");
    }
    return { kind: "full", pages, coverage };
  } catch {
    try {
      const incidents = await readFeed(
        fetch,
        `${INCIDENTS_URL}.json`,
        parseIncidentFeed,
      );
      const oldest = incidents.reduce(
        (day, incident) => Math.min(day, utcDayStart(incident.startedAt)),
        Infinity,
      );
      const start = oldest <= utcDayStart(now) ? oldest : utcWindowStart(now);
      return { kind: "partial", incidents, coverage: { start, end: now } };
    } catch {
      return { kind: "unavailable" };
    }
  }
}

async function loadOpenIncidents(
  fetch: StatusFetch,
): Promise<OpenIncidentsFeed> {
  try {
    const incidents = await readFeed(
      fetch,
      `${INCIDENTS_URL}/unresolved.json`,
      parseIncidentFeed,
    );
    return { kind: "available", incidents };
  } catch {
    return { kind: "unavailable" };
  }
}

export async function loadGithubStatus(
  now: number,
  fetch: StatusFetch = (url, options) => globalThis.fetch(url, options),
): Promise<StatusData> {
  const [history, openIncidents] = await Promise.all([
    loadHistory(fetch, now),
    loadOpenIncidents(fetch),
  ]);
  return { history, openIncidents };
}

import { expect, it, vi } from "vitest";

import {
  HISTORY_URLS,
  LATEST_URL,
  UNRESOLVED_URL,
  statusFetch,
} from "./fixtures/status-fetch";
import { loadGithubStatus } from "./index";
import type { StatusFetch } from "./index";

const now = Date.parse("2026-12-02T19:43:09.690Z");

it.each(["2026-12-02T19:43:09.690Z", "2026-09-30T23:30Z"])(
  "loads all five history quarters and the unresolved feed without the fallback at %s",
  async (reference) => {
    const fetch = statusFetch();
    const result = await loadGithubStatus(Date.parse(reference), fetch);
    expect(result).toMatchObject({
      history: {
        kind: "full",
        coverage: {
          start: Date.parse("2025-10-01T00:00Z"),
          end: Date.parse("2026-12-31T23:59:59.999Z"),
        },
        pages: [
          { year: 2026, quarter: 4 },
          { year: 2026, quarter: 3 },
          { year: 2026, quarter: 2 },
          { year: 2026, quarter: 1 },
          { year: 2025, quarter: 4 },
        ],
      },
      openIncidents: {
        kind: "available",
        incidents: [{ code: "121bhnw0ptrb" }],
      },
    });
    expect(fetch.mock.calls.map(([url]) => url).sort()).toEqual(
      [...HISTORY_URLS, UNRESOLVED_URL].sort(),
    );
  },
);

it("discards every history page when one page has malformed content", async () => {
  const mock = statusFetch();
  const fetch: StatusFetch = (url, options) =>
    url === HISTORY_URLS[1]
      ? Promise.resolve({ ok: true, json: async () => ({ months: "invalid" }) })
      : mock(url, options);

  const result = await loadGithubStatus(now, fetch);
  expect(result.history).toMatchObject({
    kind: "partial",
    coverage: { start: Date.parse("2026-10-19T00:00Z"), end: now },
    incidents: [
      { code: "121bhnw0ptrb" },
      { code: "4vb3myg6142y" },
      { code: "8tzbpcnl75jp" },
    ],
  });
});

it("uses the fallback when pagination returns the same quarter twice", async () => {
  const mock = statusFetch();
  const fetch: StatusFetch = (url, options) =>
    mock(url === HISTORY_URLS[1] ? (HISTORY_URLS[0] ?? url) : url, options);

  expect((await loadGithubStatus(now, fetch)).history.kind).toBe("partial");
});

it.each([
  ["last", "2027-01-01T00:30Z"],
  ["first", "2026-09-29T23:30Z"],
])(
  "uses the fallback when the quarters miss the %s window day",
  async (_edge, reference) => {
    const result = await loadGithubStatus(Date.parse(reference), statusFetch());
    expect(result.history.kind).toBe("partial");
  },
);

it("reports unavailable history when a history page and the fallback fail", async () => {
  const mock = statusFetch();
  const fetch: StatusFetch = (url, options) => {
    if (url === HISTORY_URLS[2]) {
      return Promise.resolve({ ok: false, json: async () => ({}) });
    }
    if (url === LATEST_URL) {
      return Promise.reject(new TypeError("Network failed"));
    }
    return mock(url, options);
  };

  expect(await loadGithubStatus(now, fetch)).toMatchObject({
    history: { kind: "unavailable" },
    openIncidents: { kind: "available" },
  });
});

it("keeps full history when the unresolved feed rejects its response body", async () => {
  const mock = statusFetch();
  const fetch: StatusFetch = (url, options) =>
    url === UNRESOLVED_URL
      ? Promise.resolve({
          ok: true,
          json: () => Promise.reject(new SyntaxError("Invalid JSON")),
        })
      : mock(url, options);

  expect(await loadGithubStatus(now, fetch)).toMatchObject({
    history: { kind: "full" },
    openIncidents: { kind: "unavailable" },
  });
});

it("aborts a stalled response body at ten seconds and uses the fallback", async () => {
  vi.useFakeTimers();
  try {
    const mock = statusFetch();
    const stalledBody = vi.fn(() => new Promise<never>(() => {}));
    const stalledRequest = vi.fn<StatusFetch>(async () => ({
      ok: true,
      json: stalledBody,
    }));
    const fetch: StatusFetch = (url, options) =>
      url === HISTORY_URLS[0]
        ? stalledRequest(url, options)
        : mock(url, options);

    const finished = vi.fn();
    const result = loadGithubStatus(now, fetch).then(finished);
    await vi.advanceTimersByTimeAsync(9_999);
    expect(stalledBody).toHaveBeenCalledOnce();
    expect(finished).not.toHaveBeenCalled();
    expect(stalledRequest.mock.calls[0]?.[1].signal.aborted).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    await result;
    expect(stalledRequest.mock.calls[0]?.[1].signal.aborted).toBe(true);
    expect(finished).toHaveBeenCalledWith(
      expect.objectContaining({
        history: expect.objectContaining({ kind: "partial" }),
      }),
    );
  } finally {
    vi.useRealTimers();
  }
});

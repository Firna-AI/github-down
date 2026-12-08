import { describe, expect, it } from "vitest";

import aprilToJune from "./fixtures/history-apr-jun.json";
import equalTimes from "./fixtures/history-equal-times.json";
import maintenance from "./fixtures/history-maintenance.json";
import octoberToDecember from "./fixtures/history-oct-dec.json";
import latest from "./fixtures/latest-incidents.json";
import { parseHistoryPage, parseIncidentFeed } from "./index";

describe("parseHistoryPage", () => {
  it("reads the quarter, a resolution across midnight, and an unresolved start", () => {
    const page = parseHistoryPage(octoberToDecember);
    expect(page).toMatchObject({ year: 2026, quarter: 4 });
    expect(page.incidents).toMatchObject([
      {
        code: "121bhnw0ptrb",
        name: "Incident with Webhooks and Actions",
        impact: "critical",
        startedAt: Date.parse("2026-12-02T16:26:00Z"),
        resolvedAt: null,
        url: "https://www.githubstatus.com/incidents/121bhnw0ptrb",
      },
      {
        code: "4vb3myg6142y",
        startedAt: Date.parse("2026-12-02T12:37:00Z"),
        resolvedAt: Date.parse("2026-12-02T12:53:00Z"),
      },
      {
        code: "2kxnqcxcrr7f",
        startedAt: Date.parse("2026-10-05T23:47:00Z"),
        resolvedAt: Date.parse("2026-10-06T01:32:00Z"),
      },
    ]);
  });

  it("reads both dates of a multi-day incident listed in its resolution month", () => {
    expect(parseHistoryPage(aprilToJune).incidents).toMatchObject([
      {
        code: "x69zbgdyfzg0",
        startedAt: Date.parse("2026-04-28T14:17:00Z"),
        resolvedAt: Date.parse("2026-05-01T04:15:00Z"),
      },
    ]);
  });

  it("uses the earlier start year when a December incident is listed in January", () => {
    const incident = {
      code: "x69zbgdyfzg0",
      name: "Incomplete pull request results in repositories",
      impact: "minor",
      timestamp:
        "Dec <var data-var='date'>31</var>, <var data-var='time'>08:00</var> - Jan <var data-var='date'>2</var>, <var data-var='time'>08:00</var> UTC",
    };
    const page = parseHistoryPage({
      start_time: "2027-01-01T00:00:00Z",
      months: [{ name: "January", year: 2027, incidents: [incident] }],
    });
    expect(page.incidents).toMatchObject([
      {
        startedAt: Date.parse("2026-12-31T08:00:00Z"),
        resolvedAt: Date.parse("2027-01-02T08:00:00Z"),
      },
    ]);
  });

  it("keeps equal displayed timestamps at the same instant", () => {
    expect(parseHistoryPage(equalTimes).incidents).toMatchObject([
      {
        startedAt: Date.parse("2018-03-23T19:02:00Z"),
        resolvedAt: Date.parse("2018-03-23T19:02:00Z"),
      },
    ]);
  });

  it("leaves scheduled maintenance out of incident counts", () => {
    const page = parseHistoryPage(maintenance);
    expect(page).toEqual({ year: 2025, quarter: 2, incidents: [] });
  });

  it("rejects a month from outside the page quarter", () => {
    expect(() =>
      parseHistoryPage({
        ...octoberToDecember,
        start_time: "2026-07-01T00:00:00Z",
      }),
    ).toThrow("Invalid history month");
  });

  it("rejects an incident with an impossible date", () => {
    expect(() =>
      parseHistoryPage({
        start_time: "2026-04-01T00:00:00Z",
        months: [
          {
            name: "April",
            year: 2026,
            incidents: [
              {
                code: "x69zbgdyfzg0",
                name: "Incomplete pull request results in repositories",
                impact: "minor",
                timestamp:
                  "Apr <var data-var='date'>31</var>, <var data-var='time'>08:00</var> UTC",
              },
            ],
          },
        ],
      }),
    ).toThrow("Invalid UTC date or time");
  });
});

describe("parseIncidentFeed", () => {
  it("uses the JSON start and resolution instants with their full precision", () => {
    expect(parseIncidentFeed(latest)).toMatchObject([
      {
        code: "121bhnw0ptrb",
        startedAt: Date.parse("2026-12-02T16:26:01.677Z"),
        resolvedAt: null,
      },
      {
        code: "4vb3myg6142y",
        startedAt: Date.parse("2026-12-02T12:37:44.462Z"),
        resolvedAt: Date.parse("2026-12-02T12:53:24.370Z"),
      },
      {
        code: "8tzbpcnl75jp",
        startedAt: Date.parse("2026-10-19T15:49:25.828Z"),
        resolvedAt: Date.parse("2026-10-19T16:56:58.390Z"),
      },
    ]);
  });

  it("rejects a local timestamp with no UTC offset", () => {
    expect(() =>
      parseIncidentFeed({
        incidents: [
          {
            id: "121bhnw0ptrb",
            name: "Incident with Webhooks and Actions",
            impact: "critical",
            created_at: "2026-12-02T16:26:01.677",
            resolved_at: null,
          },
        ],
      }),
    ).toThrow("Expected an ISO timestamp with a UTC offset");
  });
});

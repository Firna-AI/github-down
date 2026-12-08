import { expect, it } from "vitest";

import { parseIncidentFeed } from "../data";
import type { HistoryFeed, Impact, Incident } from "../data";
import latestFixture from "../data/fixtures/latest-incidents.json";
import { buildSiteModel } from "./index";

const now = Date.parse("2026-12-01T20:15:00-05:00");

function incident(
  code: string,
  start: string,
  end: string | null,
  impact: Impact = "minor",
): Incident {
  return {
    code,
    name: code,
    url: `https://www.githubstatus.com/incidents/${code}`,
    impact,
    startedAt: Date.parse(start),
    resolvedAt: end === null ? null : Date.parse(end),
  };
}

function fullHistory(
  incidents: Incident[],
  older: Incident[] = [],
): HistoryFeed {
  return {
    kind: "full",
    coverage: {
      start: Date.parse("2025-10-01T00:00Z"),
      end: Date.parse("2026-12-31T23:59:59.999Z"),
    },
    pages: [
      { year: 2026, quarter: 4, incidents },
      { year: 2025, quarter: 4, incidents: older },
    ],
  };
}

it("counts unique starts on both UTC window edges and picks the earliest tied worst day", () => {
  const onStart = incident("edge", "2025-12-03T00:00Z", "2025-12-03T01:00Z");
  const onEnd = incident(
    "today",
    "2026-12-02T00:00Z",
    "2026-12-02T00:30Z",
    "critical",
  );
  const model = buildSiteModel(
    {
      history: fullHistory(
        [
          onEnd,
          incident("today2", "2026-12-02T00:10Z", "2026-12-02T00:20Z"),
          incident("tomorrow", "2026-12-03T00:00Z", "2026-12-03T01:00Z"),
        ],
        [
          incident("before", "2025-12-02T23:59Z", "2025-12-03T03:00Z"),
          onStart,
          incident("edge2", "2025-12-03T02:00Z", "2025-12-03T03:00Z", "none"),
          onEnd,
        ],
      ),
      openIncidents: { kind: "available", incidents: [] },
    },
    now,
  );

  expect(model).toMatchObject({
    kind: "full",
    history: {
      window: { start: "2025-12-03", end: "2026-12-02", days: 365 },
      count: 4,
      impactSplit: [
        { impact: "critical", count: 1 },
        { impact: "minor", count: 2 },
        { impact: "none", count: 1, label: "No impact" },
      ],
      incidentDays: 2,
      longestCalmDays: 363,
      worstDay: { date: "2025-12-03", count: 2, worstImpact: "minor" },
      today: { date: "2026-12-02", count: 2, worstImpact: "critical" },
      calendarRows: [{ date: "2026-12-02" }, { date: "2025-12-03" }],
      weekdays: [
        { weekday: "Monday", days: 52, incidentDays: 0, percent: 0 },
        { weekday: "Tuesday", days: 52, incidentDays: 0, percent: 0 },
        { weekday: "Wednesday", days: 53, incidentDays: 2, percent: 4 },
        { weekday: "Thursday", days: 52, incidentDays: 0, percent: 0 },
        { weekday: "Friday", days: 52, incidentDays: 0, percent: 0 },
        { weekday: "Saturday", days: 52, incidentDays: 0, percent: 0 },
        { weekday: "Sunday", days: 52, incidentDays: 0, percent: 0 },
      ],
      annual: expect.arrayContaining([
        { year: 2026, count: 2, label: "2026, so far" },
      ]),
    },
  });
});

it("merges intervals across UTC days and uses only resolved incidents for the median", () => {
  const model = buildSiteModel(
    {
      history: fullHistory([
        incident("a", "2026-12-01T23:00Z", "2026-12-02T02:00Z"),
        incident("b", "2026-12-02T01:00Z", "2026-12-02T06:00Z"),
        incident("c", "2026-12-02T05:00Z", null),
        incident("d", "2026-12-01T22:00Z", "2026-12-01T22:30Z"),
        incident("e", "2026-12-01T22:15Z", "2026-12-01T22:15Z"),
      ]),
      openIncidents: { kind: "unavailable" },
    },
    Date.parse("2026-12-02T08:00Z"),
  );

  expect(model).toMatchObject({
    history: {
      hoursOpen: 10,
      percentOpen: "0.1",
      medianMinutes: 105,
      latest: {
        rows: [
          { code: "c", resolvedAt: null },
          { code: "b" },
          { code: "a" },
          { code: "e" },
          { code: "d" },
        ],
        visibleCount: 5,
        showMoreText: null,
      },
    },
    forecast: { kind: "band", score: 2 },
  });
  if (model.kind === "unavailable") {
    throw new Error("Expected a history for the latest incidents");
  }
  const { rows } = model.history.latest;
  expect(rows.map(({ parts: [, , , , duration] }) => duration.display)).toEqual(
    ["Ongoing", "5 h 00 min", "3 h 00 min", "0 min", "30 min"],
  );
  expect(rows[0]?.parts[3].display).toBe("05:00–now");
  expect(rows[2]?.parts[2].display).toBe("Tue 1 Dec");
  expect(rows[2]?.parts[3].spoken).toBe("23:00 to 02:00 UTC on Wed 2 Dec");
});

it("includes the resolved duration in the latest incident link name", () => {
  const model = buildSiteModel(
    {
      history: fullHistory([
        incident("resolved", "2026-12-02T01:00Z", "2026-12-02T06:00Z"),
      ]),
      openIncidents: { kind: "available", incidents: [] },
    },
    now,
  );

  expect(model).toHaveProperty(
    "history.latest.rows.0.accessibleText",
    "resolved. Minor impact, Wed 2 Dec, 01:00 to 06:00 UTC, 5 hours. Opens githubstatus.com.",
  );
});

it("uses the fallback start for counts, score, copy, and calendar coverage", () => {
  const reference = Date.parse("2026-12-02T19:43:09.690Z");
  const model = buildSiteModel(
    {
      history: {
        kind: "partial",
        incidents: parseIncidentFeed(latestFixture),
        coverage: { start: Date.parse("2026-10-19T00:00Z"), end: reference },
      },
      openIncidents: { kind: "unavailable" },
    },
    reference,
  );

  expect(model).toMatchObject({
    kind: "partial",
    history: {
      window: { start: "2026-10-19", end: "2026-12-02", days: 45 },
      count: 3,
      incidentDays: 2,
      longestCalmDays: 43,
      everyHours: 360,
      hoursOpen: 5,
      percentOpen: "0.5",
      countText: "3 incidents since 19 Oct.",
      timingText:
        "That’s one every 360 hours on average. Incidents were open for 5 hours in total, 0.5% of the window since 19 Oct.",
      partialNotice:
        "Otto could only read back to 19 Oct. Reload later for the full year.",
      calendar: expect.arrayContaining([
        expect.objectContaining({
          date: "2026-10-18",
          kind: "unknown",
          count: null,
          worstImpact: null,
        }),
        expect.objectContaining({
          date: "2026-10-19",
          kind: "known",
          count: 1,
          worstImpact: "critical",
        }),
        expect.objectContaining({
          date: "2026-10-20",
          kind: "known",
          count: 0,
          worstImpact: null,
        }),
      ]),
      calendarRows: [{ date: "2026-12-02" }, { date: "2026-10-19" }],
    },
    forecast: {
      score: 14,
      band: { face: "zen" },
      line: "14% of Wednesdays since 19 Oct had at least one GitHub incident. That’s the whole model.",
      liveNotice: {
        before: "Otto can’t see open incidents right now. Check ",
        link: {
          text: "githubstatus.com",
          url: "https://www.githubstatus.com/",
        },
        after: ".",
      },
    },
  });
});

it("clamps fallback coverage to the rolling window and gives empty stats finite values", () => {
  const model = buildSiteModel(
    {
      history: {
        kind: "partial",
        coverage: { start: Date.parse("2025-12-02T00:00Z"), end: now },
        incidents: [incident("old", "2025-12-02T12:00Z", "2025-12-02T14:00Z")],
      },
      openIncidents: { kind: "available", incidents: [] },
    },
    now,
  );

  expect(model).toMatchObject({
    kind: "partial",
    history: {
      window: { start: "2025-12-03", end: "2026-12-02", days: 365 },
      count: 0,
      hoursOpen: 0,
      percentOpen: "0.0",
      everyHours: null,
      medianMinutes: null,
      longestCalmDays: 365,
      calendarRows: [],
      latest: { rows: [], visibleCount: 0 },
    },
    forecast: { score: 0, postmortemLabel: "Incident #1" },
  });
});

import { expect, it } from "vitest";

import { loadGithubStatus } from "../data";
import page1 from "../data/fixtures/snapshot/history-p1.json";
import page2 from "../data/fixtures/snapshot/history-p2.json";
import page3 from "../data/fixtures/snapshot/history-p3.json";
import page4 from "../data/fixtures/snapshot/history-p4.json";
import page5 from "../data/fixtures/snapshot/history-p5.json";
import { statusFetch } from "../data/fixtures/status-fetch";
import { buildSiteModel } from "./index";

it("computes the known 365-day totals from the December 2, 2026 snapshot", async () => {
  const now = Date.parse("2026-12-02T19:43:09.690Z");
  const data = await loadGithubStatus(
    now,
    statusFetch([page1, page2, page3, page4, page5]),
  );
  const model = buildSiteModel(data, now);

  expect(model).toMatchObject({
    kind: "full",
    history: {
      window: { start: "2025-12-03", end: "2026-12-02", days: 365 },
      count: 309,
      impactSplit: [
        { impact: "critical", count: 42 },
        { impact: "major", count: 54 },
        { impact: "minor", count: 201 },
        { impact: "none", count: 12 },
      ],
      incidentDays: 185,
      weekdays: [
        { weekday: "Monday", percent: 73 },
        { weekday: "Tuesday", percent: 69 },
        { weekday: "Wednesday", percent: 68 },
        { weekday: "Thursday", percent: 75 },
        { weekday: "Friday", percent: 44 },
        { weekday: "Saturday", percent: 10 },
        { weekday: "Sunday", percent: 15 },
      ],
      worstWeekday: { weekday: "Thursday", percent: 75 },
      bestWeekday: { weekday: "Saturday", percent: 10 },
      longestCalmDays: 8,
      worstDay: { date: "2026-02-09", count: 7 },
      medianMinutes: 74,
      hoursOpen: 682,
      percentOpen: "7.8",
      everyHours: 28,
      countText: "309 incidents in 365 days.",
      timingText:
        "That’s one every 28 hours on average. Incidents were open for 682 hours in total, 7.8% of the year.",
      annual: expect.arrayContaining([
        { year: 2026, count: 294, label: "2026, so far" },
      ]),
      latest: {
        visibleCount: 10,
        showMoreText: "Show 30 more",
        showFewerText: "Show fewer",
      },
    },
    forecast: {
      kind: "down",
      score: 100,
      weekdayScore: 68,
      band: { face: "panic" },
      incident: { code: "121bhnw0ptrb" },
      postmortemLabel: "Incident #310",
    },
  });
  expect(model).toHaveProperty("history.calendar.length", 365);
  expect(model).toHaveProperty("history.latest.rows.0.code", "121bhnw0ptrb");
  expect(model).toHaveProperty("history.latest.rows.39.code", "rn76zdy367m2");
  expect(model).toHaveProperty("history.latest.rows.length", 40);
});

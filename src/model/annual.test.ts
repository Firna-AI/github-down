import { expect, it } from "vitest";

import type { HistoryPage, Incident, StatusData } from "../data";
import { buildSiteModel } from "./index";

function incident(code: string, timestamp: string): Incident {
  const startedAt = Date.parse(timestamp);
  return {
    code,
    name: code,
    impact: "minor",
    url: `https://www.githubstatus.com/incidents/${code}`,
    startedAt,
    resolvedAt: startedAt,
  };
}

const february = incident("february", "2027-02-02T12:00Z");
const october = incident("october", "2027-10-02T12:00Z");
const january = incident("january", "2028-01-02T12:00Z");
const quarters: readonly HistoryPage[] = [
  { year: 2028, quarter: 1, incidents: [january] },
  { year: 2027, quarter: 4, incidents: [october] },
  { year: 2027, quarter: 3, incidents: [] },
  { year: 2027, quarter: 2, incidents: [february] },
  { year: 2027, quarter: 1, incidents: [february] },
];
const openIncidents: StatusData["openIncidents"] = {
  kind: "available",
  incidents: [],
};

it("counts a missing table year only when all four quarters are present", () => {
  const complete = buildSiteModel(
    {
      history: {
        kind: "full",
        pages: quarters,
        coverage: {
          start: Date.parse("2027-01-01T00:00Z"),
          end: Date.parse("2028-03-31T23:59:59.999Z"),
        },
      },
      openIncidents,
    },
    Date.parse("2028-02-01T12:00Z"),
  );
  expect(complete).toHaveProperty("history.annual.9", {
    year: 2027,
    count: 2,
    label: "2027",
  });
  expect(complete).toHaveProperty("history.annual.10", {
    year: 2028,
    count: 1,
    label: "2028, so far",
  });

  const incomplete = buildSiteModel(
    {
      history: {
        kind: "full",
        coverage: {
          start: Date.parse("2027-04-01T00:00Z"),
          end: Date.parse("2028-06-30T23:59:59.999Z"),
        },
        pages: [
          { year: 2028, quarter: 2, incidents: [] },
          ...quarters.slice(0, -1),
        ],
      },
      openIncidents,
    },
    Date.parse("2028-04-01T12:00Z"),
  );
  expect(incomplete).toHaveProperty("history.annual.9", {
    year: 2028,
    count: 1,
    label: "2028, so far",
  });
  expect(incomplete).not.toHaveProperty("history.annual.10");
});

it("shows the fixed full-year table with partial history", () => {
  const now = Date.parse("2028-02-01T12:00Z");
  const model = buildSiteModel(
    {
      history: {
        kind: "partial",
        incidents: [january, october],
        coverage: { start: Date.parse("2027-10-02T00:00Z"), end: now },
      },
      openIncidents,
    },
    now,
  );

  expect(model).toHaveProperty("history.annual", [
    { year: 2017, count: 49, label: "2017" },
    { year: 2018, count: 53, label: "2018" },
    { year: 2019, count: 41, label: "2019" },
    { year: 2020, count: 75, label: "2020" },
    { year: 2021, count: 91, label: "2021" },
    { year: 2022, count: 136, label: "2022" },
    { year: 2023, count: 165, label: "2023" },
    { year: 2024, count: 124, label: "2024" },
    { year: 2025, count: 207, label: "2025" },
  ]);
});

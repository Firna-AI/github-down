import { expect, it } from "vitest";

import { parseIncidentFeed } from "../data";
import type { StatusData } from "../data";
import latestFixture from "../data/fixtures/latest-incidents.json";
import { bandForScore, buildSiteModel, jokeForRespin } from "./index";

const now = Date.parse("2026-12-02T19:43:09.690Z");
const noEvents: StatusData = {
  history: {
    kind: "full",
    pages: [],
    coverage: {
      start: Date.parse("2025-10-01T00:00Z"),
      end: Date.parse("2026-12-31T23:59:59.999Z"),
    },
  },
  openIncidents: { kind: "available", incidents: [] },
};

it("uses the displayed rounded percent for the lower-inclusive band bounds", () => {
  expect(
    [0, 19, 19.6, 20, 39, 40, 59, 60, 79, 80, 100].map(
      (score) => bandForScore(score).face,
    ),
  ).toEqual([
    "zen",
    "zen",
    "side",
    "side",
    "side",
    "nervous",
    "nervous",
    "panic",
    "panic",
    "doom",
    "doom",
  ]);
});

it("rounds a half percent up with the dates that the fallback can cover", () => {
  const model = buildSiteModel(
    {
      ...noEvents,
      history: {
        kind: "partial",
        coverage: { start: Date.parse("2026-10-14T00:00Z"), end: now },
        incidents: parseIncidentFeed({
          incidents: [
            {
              id: "fixture",
              name: "Example incident",
              impact: "minor",
              created_at: "2026-10-14T12:00:00Z",
              resolved_at: "2026-10-14T13:00:00Z",
            },
          ],
        }),
      },
    },
    now,
  );
  expect(model).toMatchObject({
    forecast: {
      score: 13,
      line: "13% of Wednesdays since 14 Oct had at least one GitHub incident. That’s the whole model.",
    },
  });
});

it("ranks only covered weekdays when the fallback starts today", () => {
  const model = buildSiteModel(
    {
      ...noEvents,
      history: {
        kind: "partial",
        coverage: { start: Date.parse("2026-12-02T00:00Z"), end: now },
        incidents: parseIncidentFeed({
          incidents: latestFixture.incidents.filter(
            (incident) => incident.id === "4vb3myg6142y",
          ),
        }),
      },
    },
    now,
  );

  expect(model).toMatchObject({
    history: {
      window: { days: 1 },
      weekdays: expect.arrayContaining([
        { weekday: "Monday", days: 0, incidentDays: 0, percent: null },
        { weekday: "Wednesday", days: 1, incidentDays: 1, percent: 100 },
      ]),
      bestWeekday: { weekday: "Wednesday", percent: 100 },
      worstWeekday: { weekday: "Wednesday", percent: 100 },
    },
    forecast: {
      kind: "band",
      face: "doom",
      score: 100,
      postmortemLabel: "Incident #2",
    },
  });
});

it("uses the newest major or critical incident even when a minor incident starts later", () => {
  const model = buildSiteModel(
    {
      ...noEvents,
      openIncidents: {
        kind: "available",
        incidents: parseIncidentFeed({
          status: { indicator: "none" },
          incidents: [
            {
              id: "minor",
              name: "Minor incident",
              created_at: "2026-12-02T18:00:00Z",
              resolved_at: null,
              impact: "minor",
            },
            {
              id: "major",
              name: "Major incident",
              created_at: "2026-12-02T17:00:00Z",
              resolved_at: null,
              impact: "major",
            },
            ...latestFixture.incidents.filter(
              (incident) => incident.resolved_at === null,
            ),
          ],
        }),
      },
    },
    now,
  );

  expect(model).toMatchObject({
    forecast: {
      kind: "down",
      face: "down",
      score: 100,
      weekdayScore: 2,
      pill: "Splat · Right now",
      headline: "Splat.",
      oneLiner: "GitHub is down right now. So is Otto.",
      question: { verb: "breaks", replacement: "broke" },
      incident: { code: "major" },
      line: {
        before: "Open right now: ",
        link: {
          text: "Major incident",
          url: "https://www.githubstatus.com/incidents/major",
        },
        after: " (major), since 17:00 UTC on Wed 2 Dec.",
      },
      shareText: "Otto says GitHub is down right now.",
      announcement: "Otto landed on Down. GitHub is down right now.",
    },
  });
});

it("uses Wobbly for an open no-impact incident and keeps the weekday score", () => {
  const model = buildSiteModel(
    {
      ...noEvents,
      openIncidents: {
        kind: "available",
        incidents: parseIncidentFeed({
          incidents: [
            {
              id: "open",
              name: "An open incident",
              created_at: "2026-12-02T18:00:00Z",
              resolved_at: null,
              impact: "none",
            },
          ],
        }),
      },
    },
    now,
  );

  expect(model).toMatchObject({
    forecast: {
      kind: "wobbly",
      face: "wobbly",
      score: 2,
      eyebrow: "Otto’s forecast · Wed 2 Dec",
      pill: "Wobbly · Minor incident",
      headline: "A bit wobbly.",
      oneLiner: "A minor incident is open. Otto feels seasick.",
      incident: { code: "open" },
      question: { verb: "breaks", replacement: null },
      line: "2% of Wednesdays in the past year had at least one GitHub incident. That’s the whole model.",
      shareText: "Otto says there’s a 2% chance GitHub breaks today.",
      announcement:
        "Otto landed on Wobbly. Chance GitHub breaks today: 2 percent.",
    },
  });
});

it("keeps the neutral face when history fails even with an open critical incident", () => {
  const model = buildSiteModel(
    {
      history: { kind: "unavailable" },
      openIncidents: {
        kind: "available",
        incidents: parseIncidentFeed({
          incidents: latestFixture.incidents.filter(
            (incident) => incident.resolved_at === null,
          ),
        }),
      },
    },
    now,
  );

  expect(model).toMatchObject({
    kind: "unavailable",
    forecast: {
      face: "neutral",
      line: {
        before: "Otto can’t reach githubstatus.com right now. Check ",
        link: {
          text: "githubstatus.com",
          url: "https://www.githubstatus.com/",
        },
        after: " for the current status.",
      },
    },
  });
  expect(model).not.toHaveProperty("history");
  expect(model).not.toHaveProperty("forecast.score");
});

it("alternates Splat and general re-spin lines in mockup order", () => {
  expect(
    [1, 2, 3, 4, 9, 10].map((count) =>
      jokeForRespin({ face: "down", score: 100 }, count),
    ),
  ).toEqual([
    "Spinning a pancake doesn’t help. Otto checked.",
    "Same answer. Otto doesn’t do second opinions.",
    "Please don’t step on Otto.",
    "Otto reads the same backwards. So does his forecast.",
    "Spinning a pancake doesn’t help. Otto checked.",
    "Still 100%. Otto checked twice.",
  ]);
});

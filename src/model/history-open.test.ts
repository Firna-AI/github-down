import { expect, it } from "vitest";

import { parseHistoryPage, parseIncidentFeed } from "../data";
import type { HistoryFeed, Incident } from "../data";
import octoberToDecember from "../data/fixtures/history-oct-dec.json";
import latestFixture from "../data/fixtures/latest-incidents.json";
import { unresolvedFixture } from "../data/fixtures/status-fetch";
import { buildSiteModel } from "./index";

const now = Date.parse("2026-12-02T19:43:09.690Z");
const openCode = "121bhnw0ptrb";
const resolvedCode = "4vb3myg6142y";
const page = parseHistoryPage(octoberToDecember);
const earlierUnresolvedRows = unresolvedFixture.incidents.map((incident) => ({
  ...incident,
  created_at: "2026-12-01T23:59:30.000Z",
}));

function fullHistory(incidents: readonly Incident[]): HistoryFeed {
  return {
    kind: "full",
    pages: [{ ...page, incidents }],
    coverage: {
      start: Date.parse("2025-10-01T00:00Z"),
      end: Date.parse("2026-12-31T23:59:59.999Z"),
    },
  };
}

it("counts an unresolved incident missing from fallback history and lists it as ongoing", () => {
  const model = buildSiteModel(
    {
      history: {
        kind: "partial",
        coverage: { start: Date.parse("2026-12-02T00:00Z"), end: now },
        incidents: parseIncidentFeed({
          incidents: latestFixture.incidents.filter(
            (incident) => incident.id === resolvedCode,
          ),
        }),
      },
      openIncidents: {
        kind: "available",
        incidents: parseIncidentFeed({
          incidents: [
            ...unresolvedFixture.incidents,
            ...latestFixture.incidents
              .filter((incident) => incident.id === "8tzbpcnl75jp")
              .map((incident) => ({ ...incident, resolved_at: null })),
          ],
        }),
      },
    },
    now,
  );

  expect(model).toMatchObject({
    kind: "partial",
    history: {
      window: { start: "2026-12-02", days: 1 },
      count: 2,
      today: { date: "2026-12-02", count: 2, worstImpact: "critical" },
      calendar: expect.arrayContaining([
        expect.objectContaining({
          date: "2026-10-19",
          kind: "unknown",
          count: null,
        }),
      ]),
      latest: {
        rows: [{ code: openCode, resolvedAt: null }, { code: resolvedCode }],
      },
    },
    forecast: { kind: "down", incident: { code: openCode } },
  });
  expect(model).toHaveProperty(
    "history.latest.rows.0.parts.4.display",
    "Ongoing",
  );
});

it.each([
  ["2026-12-02T12:37:44.462Z", "2026-12-02T12:37:44.462Z"],
  ["2026-12-02T12:38:01.000Z", "2026-12-02T12:37:00.000Z"],
])(
  "uses the unresolved name and impact for a resolved history row with feed start %s",
  (start, expectedStart) => {
    const startedAt = Date.parse(expectedStart);
    const model = buildSiteModel(
      {
        history: fullHistory(
          page.incidents.filter(({ code }) => code === resolvedCode),
        ),
        openIncidents: {
          kind: "available",
          incidents: parseIncidentFeed({
            incidents: [
              {
                id: resolvedCode,
                name: "Updated incident name",
                impact: "major",
                created_at: start,
                resolved_at: null,
              },
            ],
          }),
        },
      },
      now,
    );

    expect(model).toMatchObject({
      history: {
        count: 1,
        latest: {
          rows: [
            {
              code: resolvedCode,
              name: "Updated incident name",
              impact: "major",
              startedAt,
              resolvedAt: null,
            },
          ],
        },
      },
      forecast: {
        kind: "down",
        incident: { code: resolvedCode, startedAt },
        line: { after: " (major), since 12:37 UTC on Wed 2 Dec." },
      },
    });
    expect(model).toHaveProperty(
      "history.latest.rows.0.parts.3.display",
      "12:37–now",
    );
    expect(model).toHaveProperty(
      "history.latest.rows.0.parts.4.display",
      "Ongoing",
    );
  },
);

it("shows the same UTC start in DOWN and Latest incidents when the feeds disagree across midnight", () => {
  const model = buildSiteModel(
    {
      history: fullHistory(page.incidents),
      openIncidents: {
        kind: "available",
        incidents: parseIncidentFeed({ incidents: earlierUnresolvedRows }),
      },
    },
    now,
  );

  expect(model).toHaveProperty("history.latest.rows.0.code", openCode);
  expect(model).toHaveProperty(
    "history.latest.rows.0.parts.2.display",
    "Wed 2 Dec",
  );
  expect(model).toHaveProperty(
    "history.latest.rows.0.parts.3.display",
    "16:26–now",
  );
  expect(model).toMatchObject({
    forecast: {
      kind: "down",
      incident: { code: openCode },
      line: { after: " (critical), since 16:26 UTC on Wed 2 Dec." },
    },
  });
});

it("names the first latest incident in DOWN when two severe incidents are open", () => {
  const history = page.incidents
    .filter(({ code }) => code === openCode || code === resolvedCode)
    .reverse();
  const otherUnresolvedRows = latestFixture.incidents
    .filter(({ id }) => id === resolvedCode)
    .map((incident) => ({ ...incident, impact: "major", resolved_at: null }));
  const model = buildSiteModel(
    {
      history: fullHistory(history),
      openIncidents: {
        kind: "available",
        incidents: parseIncidentFeed({
          incidents: [...otherUnresolvedRows, ...earlierUnresolvedRows],
        }),
      },
    },
    now,
  );

  expect(model).toMatchObject({
    history: { latest: { rows: [{ code: openCode }, { code: resolvedCode }] } },
    forecast: {
      kind: "down",
      incident: { code: openCode },
      line: { link: { text: "Incident with Webhooks and Actions" } },
    },
  });
});

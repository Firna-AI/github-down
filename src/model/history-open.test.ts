import { expect, it } from "vitest";

import { parseHistoryPage, parseIncidentFeed } from "../data";
import octoberToDecember from "../data/fixtures/history-oct-dec.json";
import latestFixture from "../data/fixtures/latest-incidents.json";
import { unresolvedFixture } from "../data/fixtures/status-fetch";
import { buildSiteModel } from "./index";

const now = Date.parse("2026-12-02T19:43:09.690Z");
const openCode = "121bhnw0ptrb";
const resolvedCode = "4vb3myg6142y";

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
    const page = parseHistoryPage(octoberToDecember);
    const model = buildSiteModel(
      {
        history: {
          kind: "full",
          pages: [
            {
              ...page,
              incidents: page.incidents.filter(
                ({ code }) => code === resolvedCode,
              ),
            },
          ],
          coverage: {
            start: Date.parse("2025-10-01T00:00Z"),
            end: Date.parse("2026-12-31T23:59:59.999Z"),
          },
        },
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
              startedAt: Date.parse(expectedStart),
              resolvedAt: null,
            },
          ],
        },
      },
      forecast: { kind: "down", incident: { code: resolvedCode } },
    });
    expect(model).toHaveProperty(
      "history.latest.rows.0.parts.4.display",
      "Ongoing",
    );
  },
);

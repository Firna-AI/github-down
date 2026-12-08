import type { HistoryPage, Incident } from "../data";

export interface AnnualCount {
  readonly year: number;
  readonly count: number;
  readonly label: string;
}

const PAST_COUNTS: ReadonlyArray<readonly [number, number]> = [
  [2017, 49],
  [2018, 53],
  [2019, 41],
  [2020, 75],
  [2021, 91],
  [2022, 136],
  [2023, 165],
  [2024, 124],
  [2025, 207],
];

export const ANNUAL_NOTE =
  "GitHub may have changed how finely it splits incidents over the years.";

export function annualCounts(
  year: number,
  pages: readonly HistoryPage[] | null,
  incidents: readonly Incident[],
): readonly AnnualCount[] {
  const counts = new Map(PAST_COUNTS.filter(([pastYear]) => pastYear < year));
  if (pages !== null) {
    const quarters = new Map<number, Set<HistoryPage["quarter"]>>();
    for (const page of pages) {
      const covered =
        quarters.get(page.year) ?? new Set<HistoryPage["quarter"]>();
      covered.add(page.quarter);
      quarters.set(page.year, covered);
    }
    const tally = new Map<number, number>();
    for (const incident of incidents) {
      const startYear = new Date(incident.startedAt).getUTCFullYear();
      tally.set(startYear, (tally.get(startYear) ?? 0) + 1);
    }
    for (const [pastYear, covered] of quarters) {
      if (
        pastYear >= 2017 &&
        pastYear < year &&
        covered.size === 4 &&
        !counts.has(pastYear)
      ) {
        counts.set(pastYear, tally.get(pastYear) ?? 0);
      }
    }
    if (year >= 2017) {
      counts.set(year, tally.get(year) ?? 0);
    }
  }
  return [...counts]
    .sort(([a], [b]) => a - b)
    .map(([entryYear, count]) => ({
      year: entryYear,
      count,
      label: entryYear === year ? `${entryYear}, so far` : String(entryYear),
    }));
}

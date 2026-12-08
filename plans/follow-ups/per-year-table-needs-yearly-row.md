# Per-year table needs its 2026 row

- **Severity:** Medium. **Effort:** Small. **Confidence:** High. **Harder later:** Yes.
- **Kind:** Post-merge task.
- **Added:** 2026-12-08, from branch `calummoore/github-down-tracker-oke2`, the design call "Incidents per year" of its plan.
- **Location:** `src/model/annual.ts`, the table `PAST_COUNTS` and the function `annualCounts`. `src/model/annual.test.ts`, the two annual tests. `docs/spec.md`, section "Incidents per year".
- **Reason:** The row of a year needs the full year, so the 2026 row is due between 1 January and 31 March 2027.

- **Terms:**
  - **History feed:** the undocumented feed `https://www.githubstatus.com/history.json?page=N`. Each page holds one calendar quarter, newest first.
  - **Per-year table:** `PAST_COUNTS` in `src/model/annual.ts`. It holds the fixed incident counts of the full past years.
  - **Partial history:** the page state when the history feed fails and the latest-incidents feed loads. Its chart shows only the years of the table.
- **Background:**
  - Outage Otto is a joke static page about GitHub incidents. Its history section has a bar chart of the incidents of each calendar year from 2017.
  - `annualCounts` in `src/model/annual.ts` builds the bars. Full past years come from the per-year table, which ends with 2025.
  - The table holds 2017: 49, 2018: 53, 2019: 41, 2020: 75, 2021: 91, 2022: 136, 2023: 165, 2024: 124, and 2025: 207. `docs/spec.md`, section "Incidents per year", lists the same counts.
  - The page reads history pages 1 to 5 on each load. In the feed as observed, page 1 holds the current quarter, and page N holds the quarter N − 1 quarters before it. The `start_time` of each page names its quarter.
  - The page counts the current year from these pages and the unresolved feed. It counts a past year that the table lacks only when the pages cover all four quarters of that year. Otherwise the chart leaves the year out.
  - From 1 January to 31 March, pages 2 to 5 hold the four quarters of the previous year, so the chart counts that year.
  - From 1 April, page 5 holds the second quarter of the previous year. The first quarter is missing, so the chart drops that year until the table has its row.
  - Two tests in `src/model/annual.test.ts` depend on the length of the table. The first checks list positions 9 and 10, and the second expects the exact table. Both use 2027 and 2028 as years that the table lacks.
  - Node cannot import the TypeScript source directly, and the project has no TypeScript runner except Vitest.
- **Task:**
  1. Between 1 January and 31 March 2027, open the live page, or run `npm run dev`. Check that the history shows no note that starts "Otto could only read back to". That note marks partial history.
  2. Read the 2026 count from the chart. Its text for screen readers lists each year, as in "Incidents per year: …, 2026: N, 2027, so far: M." The tooltip of the bar gives the same count.
  3. If the task runs after 31 March 2027, the chart has no 2026 bar. Then count 2026 with `parseHistoryPage` from `src/data/history.ts`, in a temporary Vitest file that you do not commit. Run it with `npm test -- <file name>`.
     - Fetch the pages of the four quarters of 2026 and the page of the next quarter. A page can list an incident under its resolution month.
     - Count each incident code once, by its UTC start year. `parseHistoryPage` already leaves out scheduled maintenance.
  4. Add `[2026, <count>]` as the last row of `PAST_COUNTS`.
  5. Add the same year and count to the list in `docs/spec.md`, section "Incidents per year".
  6. Update the expected values in `src/model/annual.test.ts`. When the table gets a row for 2027 or 2028, move the test years past the last row of the table.
  7. Run `npm run check`.
  8. The task repeats each year. In the same branch, replace this item with the task for the 2027 row. Move each year and each date on by one, and give it a new **Added** date.
- **Impact if no action:** From 1 April 2027, the chart has no bar for 2026, and the page does not say why.
- **Needs:** Nothing beyond one page load with the full history between 1 January and 31 March 2027.
- **Done when:** `PAST_COUNTS` and the list in `docs/spec.md` hold the 2026 row, and `npm run check` passes. This file then holds the task for the 2027 row.

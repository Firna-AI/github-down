# Outage Otto site

Status: Active. On branch `calummoore/github-down-tracker-oke2`, no pull request yet. The pull request that completes the work deletes this plan, as the `plans` skill says.

Outage Otto is a joke website. It counts GitHub incidents in the last 365
days, shows their history, and gives a score for "will GitHub break
today?". Otto, an original octopus, spins on load and lands on one face for
each score band. He has one face for a minor incident that is open now,
and one for GitHub being down now. The site is a static page. The browser
reads the public githubstatus.com feeds directly. The change does not cover
a deployment, a scheduled snapshot, share images, or a social bot.

Contract owners:

- The [product spec](../docs/spec.md).
- The [README](../README.md).

## Decisions

- 2026-12-02, user: "come up with different variants and directions".
  A brainstorm gave six directions. Mockups of all six, three directions by
  GPT-6.2 Astra, and five style variants of A followed. They live under
  `.context/github-down-site/mockups/`.
- 2026-12-03, user: "lets just go with original A". Chosen: direction A,
  "Spin the Octopus", in its original look. Left out: B Octo-Slots, C the
  parody profile, D the weather report, E the tarot oracle, F the crowd
  status page, the Astra directions, and the style variants. Reason: the
  user liked A best.
- 2026-12-03, user: "can he be like splat for down". The DOWN face is the
  splat: Otto falls and squashes flat with a "500" sign.
- 2026-12-08, user: "ok, make the site", in reply to a message that said
  the A mockups already apply the recommendations for the mascot, for
  "down", and for the score. I read this as acceptance of the mockup as
  shown:
  - Mascot: Otto, an original octopus, not GitHub's Octocat. Left out: an
    original unicorn, a cat-octopus look-alike, the real Octocat. Reason:
    GitHub's brand and Octodex rules forbid adapted and self-drawn
    octocats.
  - What counts: the headline counts every incident (309 on 2026-12-02)
    with the impact split. DOWN shows for an open major or critical
    incident. Wobbly shows for an open minor incident. Left out: major and
    critical only, and a time-based count. Reason: honest and still funny.
  - Score: the share of the same UTC weekday in the last 365 days with at
    least one incident. Left out for now: an hourly rate, a random score,
    and labelled joke modifiers. Reason: the mockup's "That's the whole
    model." line. The hourly rate stays a small later change.

## Design calls

My calls, 2026-12-08:

- Faces: take "a" of the `a-states` mockup for the five bands and Wobbly,
  and take "b", the splat, for DOWN. Reason: the user chose the original
  A and asked for the splat.
- Stack: Vite, strict TypeScript, no UI framework, Vitest, ESLint with
  `typescript-eslint`, and Prettier. Reason: the mockup is plain DOM, SVG,
  and CSS, and one page needs no framework.
- Data: the browser fetches `history.json?page=1..5` for the 365-day
  history, and `api/v2/incidents/unresolved.json` for the live state. Each
  sends `Access-Control-Allow-Origin: *` (checked 2026-12-08). Left out:
  `api/v2/summary.json`, because its status indicator never decides the
  state and its open incidents repeat the unresolved feed. When the history feed fails, the page falls back to
  `api/v2/incidents.json` and says that the history is partial. Reason: no
  server and no cost. The history feed is undocumented, so it needs the
  fallback.
- Live state: an unresolved incident decides DOWN or Wobbly, not the
  overall status indicator. Reason: on 2026-12-02 the page said "All
  Systems Operational" during an open critical incident.
- Time: "today" and the weekday use UTC, and the page says so.
- No preview switcher on the live site. The mockup keeps it.
- Incidents per year: keep the mockup's chart. Full past years come from a
  fixed table in the code, and the current year counts live. Left out:
  dropping the chart, and reading all 40 history pages on each visit.
  Reason: the user approved the mockup with the chart. The table needs a
  new row each year, recorded as a follow-up item.
- The docs implementor's calls in `docs/spec.md`: the loading spin, the
  10-second feed limit, history failing as a whole, the shorter window and
  note for partial history, the neutral face when no data loads, and the
  joke-line order.
- Hosting: a static host outside GitHub, such as Cloudflare Pages. Reason:
  the site must stay up when GitHub breaks. The deployment waits for the
  user.
- 2026-12-08, user: "can we deploy to cloudflare?" Deployed with the org
  secret `cloudflare_read_write`, which the user pre-approved.
- 2026-12-08, my call: serve the site with Cloudflare Workers static assets,
  the Worker `outage-otto` at `outage-otto.firna.workers.dev`, through a
  four-line `wrangler.jsonc` and `npm run deploy`. Reason: `wrangler pages
  project create` now makes a Worker, and Cloudflare recommends Workers for
  new static sites. Left out: the `@cloudflare/vite-plugin` that Wrangler
  added on its own, because a static site needs no Worker code, and the
  plugin would change the dev server.
- 2026-12-09, user: "can you set it to auto deploy on merge to main". The
  user chose Cloudflare Workers Builds over a GitHub Actions workflow and
  connected the repository in the Cloudflare dashboard. Builds run
  `npm ci && npm run check`, then `npx wrangler deploy`, on `main`.
  `.node-version` pins Node 24. Reason: no credential is stored in GitHub.
- **Dependency:** `wrangler` ^4.172.1, npm dev package.
  - **Need:** Upload `dist/` to Cloudflare. No existing tool deploys to
    Cloudflare, and the upload API is too large to own.
  - **Candidates:** `npx wrangler` without a pinned version would make each
    deploy depend on the latest release. A GitHub Action would break when
    GitHub does.
  - **Signals:** Released 2026-12-08. Cloudflare Workers team. npm audit
    found none.
  - **Brings:** about 200 packages in the dev tree, including `workerd` and
    `esbuild` prebuilt binaries. None ship to the site.
  - **Artifact needs:** None.
  - **Licence:** MIT OR Apache-2.0. Dev tool only, so no shipped notices.
  - **Consumers inherit:** None.
- The mockup is committed as one static HTML file under `docs/mockups/`,
  without Mokly. Reason: the repository has one page and no catalogue
  tooling.

Milestone 3 design calls, 2026-12-08:

- Query the five history pages and the unresolved feed in parallel. Read
  the latest feed on history failure. A repeated or missing quarter also
  triggers the fallback because the pages must cover the window.
- Use the dates in a history timestamp for the start and resolution. A
  feed month can contain an incident that started in the previous month.
  The JSON feeds supply exact instants when used. For a matching open
  history row, use the seconds from the unresolved feed if the minutes
  agree. Equal history times without a second date have zero displayed
  minutes. A known scheduled maintenance entry does not count as an incident.
- Deduplicate by incident code. Keep a resolution if one page reports it.
  Break weekday ties in Monday-to-Sunday order. A weekday with zero
  covered days has no share. With zero incidents, omit the cadence and
  return an unavailable median. An empty fallback keeps the normal bounds.
- Fix the snapshot test clock to the recorded capture of history page 1.
  Keep all incident rows from the five window pages in the test fixtures.
  Keep only the fields that the parsers read.
- Prettier checks code and project files. Markdown and mockup files keep
  their existing format. npm writes a compact lockfile. The snapshot
  fixtures keep one incident per line to fit the file length limit.

Milestone 4 design calls, 2026-12-08:

- Build the page with typed DOM and SVG builders, and port Otto's art
  element by element. Use no `innerHTML`. Reason: no data goes through a
  markup parser, and each module owns its elements.
- When the data is not in 0.73 s after the first spin starts, Otto keeps
  spinning at a steady speed. He finishes the turn and lands about 1 s
  after the data. Earlier data lands exactly as in the mockup. Reason: the
  wait looks like a lively spin, and Otto always lands facing front. Live
  loads had the data in before the wait starts.
- "Spin again" stays focusable while Otto spins, and it ignores clicks.
  Reason: keyboard focus stays on the button.
- "Share the forecast" works from the first landing on, also during a
  re-spin. Reason: a re-spin does not change the forecast.
- The history and the latest incidents show when the data is in. Reason:
  the spec allows no numbers before the data, and empty cards look broken.
- The eyebrow shows today's date before the data is in. It comes from the
  model's forecast for no data. Reason: the mockup shows the date at once,
  and the page does not format dates itself.
- Partial history: the calendar title names the shorter window, unknown
  days are outlined squares, and a note says "Unknown days, before 3 Oct".
  Reason: the spec renames each text that names the year, and unknown days
  must not look calm.
- The note "2026 to 8 Dec" beside the chart shows only when the chart has
  the current year. A tile without a median shows "–". An empty list of
  latest incidents shows the count sentence. Reason: no misleading text in
  rare states.
- The tooltip hides when the page scrolls. Reason: the mockup's tooltip is
  fixed to the window and stayed behind after a scroll.
- The smoke test drives Chrome over the DevTools protocol with a harness
  under `.context/`, and stubs githubstatus.com for each state. Reason: the
  product has no preview modes, and screenshots in virtual time do not run
  the spin.

- **Dependency:** `vite` ^8.4.2, npm dev package.
  - **Need:** Development server and static browser build. The chosen stack
    needs module resolution and bundling that a static file server cannot do.
  - **Candidates:** A static server with separate compiler and bundle steps
    would duplicate the build pipeline.
  - **Signals:** Released 2026-12-08. Last source commit 2026-12-08.
    312 million weekly npm downloads. Vite team. npm audit found none.
  - **Brings:** 41 transitive packages in the lockfile and 14 on this host,
    including shared packages. Rolldown and Lightning CSS load bundled
    binaries. macOS can load the optional fsevents addon against its system
    frameworks. Windows has an optional prebuilt process start time addon.
  - **Artifact needs:** None.
  - **Licence:** MIT. Transitive licences are Apache-2.0, BSD-3-Clause, ISC,
    MIT, and MPL-2.0. No shipped notices.
  - **Consumers inherit:** None. Build hosts use the project's Node 24.

- **Dependency:** `typescript` ~6.0.3, npm dev package.
  - **Need:** Check strict TypeScript. Node type stripping cannot check types.
  - **Candidates:** TypeScript 7.0.2 exceeds the supported peer range of
    `typescript-eslint`.
  - **Signals:** Released 2026-04-16. Last source commit 2026-12-08.
    480 million weekly npm downloads. Microsoft TypeScript team. npm audit
    found none.
  - **Brings:** Zero transitive packages and no native libraries.
  - **Artifact needs:** None.
  - **Licence:** Apache-2.0. No shipped notices.
  - **Consumers inherit:** None.

- **Dependency:** `vitest` ^5.1.2, npm dev package.
  - **Need:** Run the chosen test suite. Reuse Vite resolution for TypeScript
    and JSON modules and use Vitest's fake timers for the request deadline.
  - **Candidates:** `node:test` would need separate resolution for the source
    imports and would replace the runner from the plan.
  - **Signals:** Released 2026-11-25. Last source commit 2026-12-08.
    206 million weekly npm downloads. Vitest team. npm audit found none.
  - **Brings:** 22 transitive packages, including shared packages. No extra
    native libraries.
  - **Artifact needs:** None.
  - **Licence:** MIT. Transitive licences are Apache-2.0 and MIT. No shipped notices.
  - **Consumers inherit:** None. The test runner uses the Vite dev package.

- **Dependency:** `eslint` ^10.16.0, npm dev package.
  - **Need:** Run the project's JavaScript and TypeScript lint rules.
    TypeScript diagnostics do not enforce those rules.
  - **Candidates:** The TypeScript compiler covers type errors only. Biome
    would replace the selected lint and format tools.
  - **Signals:** Released 2026-11-27. Last source commit 2026-12-08.
    225 million weekly npm downloads. ESLint team. npm audit found none.
  - **Brings:** 77 transitive packages, including shared packages. No native libraries.
  - **Artifact needs:** None.
  - **Licence:** MIT. Transitive licences are Apache-2.0, BSD-2-Clause,
    BSD-3-Clause, BlueOak-1.0.0, ISC, and MIT. No shipped notices.
  - **Consumers inherit:** None.

- **Dependency:** `@eslint/js` ^10.0.1, npm dev package.
  - **Need:** Load ESLint's recommended set of core rules in the flat config.
  - **Candidates:** A hand-written core rule list would need separate
    maintenance and could omit recommended checks.
  - **Signals:** Released 2026-02-06. Last source commit 2026-12-08.
    190 million weekly npm downloads. ESLint team. npm audit found none.
  - **Brings:** Zero transitive packages and no native libraries.
  - **Artifact needs:** None.
  - **Licence:** MIT. No shipped notices.
  - **Consumers inherit:** None. The config uses ESLint 10.

- **Dependency:** `typescript-eslint` ^8.75.0, npm dev package.
  - **Need:** Parse TypeScript in ESLint and apply the recommended TypeScript rules.
  - **Candidates:** Separate parser and plugin packages would need the same
    upstream code with more direct dependencies and config.
  - **Signals:** Released 2026-12-07. Last source commit 2026-12-08.
    129 million weekly npm downloads. typescript-eslint team. npm audit found none.
  - **Brings:** 27 transitive packages, including shared packages. No native libraries.
  - **Artifact needs:** None.
  - **Licence:** MIT. Transitive licences are Apache-2.0, BlueOak-1.0.0,
    ISC, and MIT. No shipped notices.
  - **Consumers inherit:** None. The plugin uses the ESLint and TypeScript dev packages.

- **Dependency:** `prettier` ^3.10.2, npm dev package.
  - **Need:** Check and write the selected format for TypeScript, HTML, and JSON.
  - **Candidates:** ESLint style rules would not format HTML and JSON in
    the same pass.
  - **Signals:** Released 2026-12-03. Last source commit 2026-12-08.
    207 million weekly npm downloads. Prettier team. npm audit found none.
  - **Brings:** Zero transitive packages and no native libraries.
  - **Artifact needs:** None.
  - **Licence:** MIT. No shipped notices.
  - **Consumers inherit:** None.

## Milestone 1: Mockups

Tags: mockup

Depends on: none

The approved mockup already exists. This milestone commits it as the
reference for the UI.

- [x] Copy the `a-states` mockup and its data snapshot to
      `docs/mockups/outage-otto/`. Smoke-test it at desktop and mobile
      width.
- [x] Update the design and the TODOs of this plan for each problem that
      the mockup shows.

## Milestone 2: Documentation

Depends on: 1

- [x] Write `docs/spec.md`: the page, the data sources, the counts, the
      score, the bands, Wobbly and DOWN rules, UTC, the fallback, and the
      footer text. Give it a status line, because it is ahead of the code.
- [x] Write `README.md` and `AGENTS.md` with the commands and the gate.

## Milestone 3: Project, data, and model

Depends on: 2

- [x] Set up Vite, strict TypeScript, ESLint, Prettier, Vitest, and the
      `npm run check` gate.
- [x] Add the githubstatus.com client with parsers from `unknown`.
- [x] Add the model: the 365-day window, the impact split, the calendar,
      hours under an open incident, the weekday chance, today's score, the
      band, and the Wobbly and DOWN state.
- [x] Add unit tests with small fixtures cut from the real feeds.

## Milestone 4: Page

Tags: ui

Depends on: 3

- [x] Port the hero from the mockup: Otto, the spin, the faces, the
      percentage, the band pill, the copy, "Spin again", and "Share".
- [x] Port the history: the count and split, the tiles, the calendar, the
      incidents per year, and the latest incidents.
- [x] Add the loading, error, and partial-history states, and the footer.
- [x] Smoke-test in Chrome at 1440x900 and 390x844 against live data.

Evidence: `.context/outage-otto-site/m4/`.

## Milestone 5: Verification, commit, review, and pull request

Depends on: every other milestone

- [x] Run the complete gate named in `AGENTS.md`.
- [x] Commit with Conventional Commits and push the branch.
- [x] Review the complete local diff against `origin/main` with the
      `implementation-review` skill after the push. Report the findings,
      then apply the fix rule: fix the `fix now` findings, record
      follow-up items under `plans/follow-ups/` for the rest, re-review
      once, and report.
- [ ] Delete this plan when the `plans` skill says, under "Deleting the
      plan".
- [ ] Open the pull request. Its description gives the decisions and the
      design calls of this plan with their dates, a permalink to this plan,
      and the follow-up items that the change adds.

## Post-merge follow-up (non-blocking)

- [x] Deploy to a static host outside GitHub and smoke-test the live URL.

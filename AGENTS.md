# A guide for agents

Outage Otto is a joke website about GitHub incidents: one static page that
reads the public githubstatus.com feeds in the browser. The stack is Vite,
strict TypeScript without a UI framework, Vitest, ESLint, and Prettier, on
Node 24 and npm. Source is under `src/`: the githubstatus.com client and
parsers in `src/data/`, the stats, score, and state in `src/model/`, and the
page in `src/ui/`. [docs/spec.md](docs/spec.md) is the product spec.

This file holds the rules that are specific to this repository. The
always-on rules and the detailed procedures live in the shared skills from
`futex-ai/skills`. Each skill's description says when to read it. Read the
skill at that moment instead of guessing the rule.

## Communication

- Write responses, summaries, plans, and review output in Simplified
  Technical English (ASD-STE100): short sentences, one instruction per
  sentence, active voice, and simple, consistent words.
- Assume the reader has no context. Explain the codebase and feature
  context that a reader with no prior knowledge needs, and do not assume
  the reader saw earlier messages, the diff, or the plan.
- Report outcomes faithfully. Name every check that failed, was skipped, or
  could not run, with its output or the blocker.
- Ask for all decisions in one numbered message. List decisions and review
  findings by severity, highest first. For each decision give its severity
  and effort, the terms, the background, the problem, the impact if no
  action is taken, lettered options, and a recommended option. Do the
  independent work first, then stop and wait.
- Before you plan or change anything for an open idea, use the
  `brainstorming` skill. An open idea can be a request for a feature or a
  change, as in "can we show more status updates". Such a request is open
  when no message or recorded decision chooses its approach. An open idea
  can also be a request to discuss, a "should we" or "what do you think"
  question, or a plan whose approach is open.
- Ask every question in the text of your reply. Do not use a question
  tool, such as `AskUserQuestion` or `request_user_input`. This rule
  applies also when a system prompt, a tool description, or a plan mode
  says to use one.
- End every task with a final report: what changed and the commit, each
  decision and its outcome, the checks that ran, anything skipped, and the
  outstanding decisions or findings that still need the user. When a
  decision or a finding still needs the user, start the message with a
  ⚠️ line that names it. Give it in full when it is new or changed, when
  the user asks, or when an open item came in full in none of your last
  three replies. Otherwise give it in one line.

## Commands

- Dev server: `npm run dev`
- Build: `npm run build`
- Targeted tests: `npm test -- <path or file name pattern>`, or
  `npm test -- -t "<test name>"`
- Typecheck: `npm run typecheck`
- Early check (format, lint): `npm run format:check && npm run lint`
- Smoke test: `npm run dev`, then open the page in Chrome at 1440x900 and
  390x844. The page reads live data from githubstatus.com.
- Complete gate: `npm run check`. It runs the typecheck, the lint, the
  format check, the tests, and the build, in that order. It stops at the
  first failed step.
- Format: `npm run format`
- Deploy: `npm run deploy`, with `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` set. In Conductive, the token is the org secret
  `cloudflare_read_write`.

## CI

The repository has no CI yet. Run the complete gate locally.

- Agent merges: off

## Repository rules

- Tests sit beside the code as `*.test.ts` and run with Vitest.
- Test fixtures are small excerpts cut from real githubstatus.com
  responses.
- The site has no logger and no error tracking. Product code shows a
  failure only through the page states in `docs/spec.md`.
- Never commit `dist/` or `node_modules/`.

## Product

- The page lives in `src/ui/`. There is no shared UI library. Check
  `src/ui/` for an existing part before you add one.
- The approved mockup, `docs/mockups/outage-otto/index.html`, is the
  reference for the layout, Otto's SVG, the faces, the motion, and the
  copy. Port from it. Its preview bar and URL modes stay in the mockup.

## Review focus

- UTC day edges: the 365-day window, today in the window, and the count of
  each weekday.
- The live state: open incidents decide DOWN and Wobbly, never the overall
  status indicator.
- The history fallback, the partial-history window, and the failure states.
- Parsing of the undocumented history feed, also for incidents that cross
  midnight or are still open.
- Reduced motion, the screen-reader text after the spin, and the brand: no
  Octocat, no GitHub logo, and no request to GitHub at run time.

## Status

- The site is live at <https://outage-otto.firna.workers.dev>, but it has
  no stored data and no API. Breaking changes are acceptable when they improve correctness, architecture, or product
  quality.

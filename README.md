# Outage Otto

Outage Otto is a joke website about GitHub incidents. It counts the
incidents of the last 365 days, shows their history, and gives a score for
"Will GitHub break today?". Otto, an original octopus, spins on load and
lands on a face for the score. When GitHub is down right now, Otto goes
splat.

Not affiliated with GitHub. For entertainment only. Data:
[githubstatus.com](https://www.githubstatus.com/).

## Features

- Today's score: the share of the same UTC weekday in the last 365 days
  that had at least one GitHub incident. Five bands, from Zen to Doom.
- Live state: an open major or critical incident shows DOWN, the splat. Any
  other open incident shows Wobbly.
- History: the count by impact, key numbers, a calendar of the year, and
  the latest incidents with links to githubstatus.com.
- No server: the browser reads the public githubstatus.com feeds directly.

The [product spec](docs/spec.md) holds the rules. The approved mockup,
[`docs/mockups/outage-otto/index.html`](docs/mockups/outage-otto/index.html),
holds the layout, the faces, and the copy. Open it in a browser. Its preview
bar shows each state.

## Get started

You need Node 24 and npm.

```sh
npm install
npm run dev
```

Open the URL that Vite prints, by default <http://localhost:5173>. The page
reads live data from githubstatus.com, so it needs a network connection.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the Vite dev server. |
| `npm run build` | Builds the static site into `dist/`. |
| `npm run typecheck` | Checks the types with strict TypeScript. |
| `npm run lint` | Runs ESLint. |
| `npm run format` | Formats the files with Prettier. |
| `npm run format:check` | Checks the format and changes nothing. |
| `npm test` | Runs the unit tests once with Vitest. |
| `npm run check` | Runs the complete gate: typecheck, lint, format check, tests, and build. |

Run `npm run check` before you push. It stops at the first failed step.

## Code

The stack is Vite and strict TypeScript, with plain DOM, SVG, and CSS. There
is no UI framework.

- `src/data/`: the githubstatus.com client, and the parsers for its feeds.
- `src/model/`: the window, the counts, the score, the band, and the live
  state.
- `src/ui/`: the page, Otto in SVG, his faces, and the history.

Tests sit beside the code as `*.test.ts`.

## Deploy

The site runs on Cloudflare Workers static assets at
<https://outage-otto.firna.workers.dev>. It is hosted outside GitHub, so that
it stays up when GitHub breaks.

Each push to `main` deploys the site. Cloudflare Workers Builds runs
`npm ci && npm run check`, then `npx wrangler deploy`, on Node 24 from
`.node-version`. A failed check stops the deploy.

To deploy by hand, `npm run deploy` builds `dist/` and uploads it with Wrangler, which reads
`wrangler.jsonc`. Wrangler needs a Cloudflare API token in
`CLOUDFLARE_API_TOKEN` and the account ID in `CLOUDFLARE_ACCOUNT_ID`.

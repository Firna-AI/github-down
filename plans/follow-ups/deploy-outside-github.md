# Site is not deployed outside GitHub

- **Severity:** Medium. **Effort:** Medium. **Confidence:** High. **Harder later:** No.
- **Kind:** Post-merge task.
- **Added:** 2026-12-08, from branch `calummoore/github-down-tracker-oke2`, the post-merge section of its plan.
- **Location:** `README.md:66`, section "Deploy". `docs/spec.md:3`, the status line. `docs/spec.md`, section "Hosting". `AGENTS.md:98`, section "Status". `CLAUDE.md` is a link to `AGENTS.md`.
- **Reason:** The deployment needs the merged site on `main`, the user's choice of host, and the user's credentials for that host.

- **Terms:**
  - **Static host:** a service that serves fixed files over HTTPS, such as Cloudflare Pages.
  - **Smoke test:** a short check of the main page states in a real browser.
- **Background:**
  - Outage Otto is a joke static page about GitHub incidents. `npm run build` writes the site to `dist/` as static files. The page reads the githubstatus.com feeds in the browser and needs no server.
  - `docs/spec.md`, section "Hosting", requires a host outside GitHub, such as Cloudflare Pages. The site must stay up when GitHub breaks, and GitHub Pages and GitHub Actions break with GitHub.
  - The same section says that at run time the page loads nothing from GitHub. It reads only githubstatus.com.
  - Each githubstatus.com feed sends `Access-Control-Allow-Origin: *`, so the page can read the feeds from any origin.
  - "Share the forecast" uses `navigator.share` and `navigator.clipboard`. Browsers give them only to a secure context, so the host must serve HTTPS.
  - The share text ends with the page URL, which `src/ui/hero/hero.ts` builds from `location.origin` and `location.pathname`.
  - `package.json` requires Node 24 for the build.
  - `README.md`, section "Deploy", says "The site is not deployed yet." `AGENTS.md`, section "Status", says that the project is not in production and not deployed.
  - The status line at the top of `docs/spec.md` says that the spec is ahead of the code for the hosting.
- **Task:**
  1. Ask the user to choose the static host and to give access to it.
  2. Set up the host to run `npm ci` and `npm run build` with Node 24, and to serve the `dist/` folder over HTTPS. Do not serve the site from GitHub Pages or with GitHub Actions.
  3. Deploy, and record the live URL.
  4. Smoke-test the live URL in Chrome at 1440x900 and at 390x844. Otto spins and lands, the history and the latest incidents show, and the footer says "Not affiliated with GitHub. For entertainment only. Data: githubstatus.com".
  5. Press "Share the forecast", and check that the shared or copied text ends with the live URL.
  6. In the network panel of Chrome, check that each request goes to the host of the site or to `www.githubstatus.com`. No request may go to a GitHub host.
  7. Write the live URL in `README.md`, section "Deploy". Remove or narrow the status line at the top of `docs/spec.md`.
  8. Ask the user whether the "Status" section of `AGENTS.md` changes, because it says that the project is not deployed.
- **Impact if no action:** Nobody can use the site, and the hosting requirement of `docs/spec.md` stays unmet.
- **Needs:** The merged change on `main`, the user's choice of host, and the user's credentials or access to the host account.
- **Done when:** The live URL serves the page over HTTPS from a host outside GitHub. The smoke test passes at both sizes, with no request to a GitHub host. `README.md` names the live URL. The status line at the top of `docs/spec.md` no longer says that the spec is ahead of the code for the hosting.

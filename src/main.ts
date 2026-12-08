import { loadGithubStatus } from "./data";
import type { StatusData } from "./data";
import { buildSiteModel } from "./model";
import type { SiteModel } from "./model";
import { createPage } from "./ui/page";

const NO_DATA: StatusData = {
  history: { kind: "unavailable" },
  openIncidents: { kind: "unavailable" },
};

// The page shows a failure only as a page state of the spec, so a model that
// cannot be built shows the same state as feeds that cannot be read.
function siteModel(data: StatusData, now: number): SiteModel {
  try {
    return buildSiteModel(data, now);
  } catch {
    return buildSiteModel(NO_DATA, now);
  }
}

const now = Date.now();
const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
// The eyebrow names only today's date, so it shows before the data is in.
const page = createPage(document.body, {
  reducedMotion,
  eyebrow: siteModel(NO_DATA, now).forecast.eyebrow,
});
void loadGithubStatus(now).then(
  (data) => page.show(siteModel(data, now)),
  () => page.show(siteModel(NO_DATA, now)),
);

import { GITHUB_STATUS_URL } from "../data";
import type { Incident, OpenIncidentsFeed } from "../data";
import { bandForScore } from "./bands";
import type { Band, BandId } from "./bands";
import { utcDate, utcTime } from "./dates";
import type { HistoryModel } from "./history";
import type { ReconciledIncident } from "./incidents";

export interface LinkedText {
  readonly before: string;
  readonly link: { readonly text: string; readonly url: string };
  readonly after: string;
}

export interface ForecastQuestion {
  readonly before: string;
  readonly verb: string;
  readonly replacement: "broke" | null;
  readonly after: string;
}

export const FORECAST_QUESTION: ForecastQuestion = {
  before: "Chance GitHub ",
  verb: "breaks",
  replacement: null,
  after: " today:",
};

interface ForecastCopy {
  readonly eyebrow: string;
  readonly question: ForecastQuestion;
  readonly score: number;
  readonly weekdayScore: number;
  readonly band: Band;
  readonly pill: string;
  readonly headline: string;
  readonly oneLiner: string;
  readonly postmortemLabel: string;
  readonly shareText: string;
  readonly announcement: string;
}

export type Forecast = ForecastCopy &
  (
    | {
        readonly kind: "band";
        readonly face: BandId;
        readonly line: string;
        readonly liveNotice: LinkedText | null;
      }
    | {
        readonly kind: "wobbly";
        readonly face: "wobbly";
        readonly line: string;
        readonly incident: Incident;
      }
    | {
        readonly kind: "down";
        readonly face: "down";
        readonly score: 100;
        readonly line: LinkedText;
        readonly incident: Incident;
      }
  );

export interface UnavailableForecast {
  readonly kind: "unavailable";
  readonly face: "neutral";
  readonly eyebrow: string;
  readonly question: ForecastQuestion;
  readonly line: LinkedText;
}

const statusLink = { text: "githubstatus.com", url: GITHUB_STATUS_URL };

export function unavailableForecast(now: number): UnavailableForecast {
  return {
    kind: "unavailable",
    face: "neutral",
    eyebrow: `Otto’s forecast · ${utcDate(now).dateLabel}`,
    question: FORECAST_QUESTION,
    line: {
      before: "Otto can’t reach githubstatus.com right now. Check ",
      link: statusLink,
      after: " for the current status.",
    },
  };
}

export function buildForecast(
  history: HistoryModel,
  incidentsNewestFirst: readonly ReconciledIncident[],
  openFeedStatus: OpenIncidentsFeed["kind"],
): Forecast {
  const { weekday, percent: weekdayScore } = history.todayWeekday;
  const band = bandForScore(weekdayScore);
  const common = {
    eyebrow: `Otto’s forecast · ${history.today.dateLabel}`,
    weekdayScore,
    band,
    postmortemLabel: `Incident #${history.count + 1}`,
  };
  const open = incidentsNewestFirst.filter(
    ({ listedAsUnresolved }) => listedAsUnresolved,
  );
  const severe = open.find(
    ({ impact }) => impact === "major" || impact === "critical",
  );
  if (severe !== undefined) {
    return {
      ...common,
      kind: "down",
      face: "down",
      score: 100,
      pill: "Splat · Right now",
      headline: "Splat.",
      oneLiner: "GitHub is down right now. So is Otto.",
      question: { ...FORECAST_QUESTION, replacement: "broke" },
      incident: severe,
      line: {
        before: "Open right now: ",
        link: { text: severe.name, url: severe.url },
        after: ` (${severe.impact}), since ${utcTime(severe.startedAt)} UTC on ${utcDate(severe.startedAt).dateLabel}.`,
      },
      shareText: "Otto says GitHub is down right now.",
      announcement: "Otto landed on Down. GitHub is down right now.",
    };
  }

  const period = history.since ?? "in the past year";
  const line = `${weekdayScore}% of ${weekday}s ${period} had at least one GitHub incident. That’s the whole model.`;
  const shareText = `Otto says there’s a ${weekdayScore}% chance GitHub breaks today.`;
  const announcement = (name: string) =>
    `Otto landed on ${name}. Chance GitHub breaks today: ${weekdayScore} percent.`;
  const scoreForecast = {
    ...common,
    score: weekdayScore,
    question: FORECAST_QUESTION,
    line,
    shareText,
  };
  const latest = open[0];
  if (latest !== undefined) {
    return {
      ...scoreForecast,
      kind: "wobbly",
      face: "wobbly",
      pill: "Wobbly · Minor incident",
      headline: "A bit wobbly.",
      oneLiner: "A minor incident is open. Otto feels seasick.",
      incident: latest,
      announcement: announcement("Wobbly"),
    };
  }

  return {
    ...scoreForecast,
    kind: "band",
    face: band.face,
    pill: band.pill,
    headline: band.headline,
    oneLiner: band.oneLiner,
    announcement: announcement(band.name),
    liveNotice:
      openFeedStatus === "unavailable"
        ? {
            before: "Otto can’t see open incidents right now. Check ",
            link: statusLink,
            after: ".",
          }
        : null,
  };
}

import type { StatusData } from "../data";
import { buildForecast, unavailableForecast } from "./forecast";
import type { Forecast, UnavailableForecast } from "./forecast";
import { buildHistory } from "./history";
import type { HistoryModel } from "./history";
import { reconcileIncidents } from "./incidents";

export type { AnnualCount } from "./annual";
export { bandForScore } from "./bands";
export type { Band, BandId } from "./bands";
export type {
  CalendarDay,
  KnownCalendarDay,
  ScoredWeekday,
  WeekdayShare,
} from "./calendar";
export type { UtcDate, Weekday } from "./dates";
export { FORECAST_QUESTION } from "./forecast";
export type {
  Forecast,
  ForecastQuestion,
  LinkedText,
  UnavailableForecast,
} from "./forecast";
export type { HistoryModel, HistoryWindow, ImpactCount } from "./history";
export { IMPACT_LABELS } from "./impacts";
export { jokeForRespin } from "./jokes";
export type { LatestIncident, LatestIncidents } from "./latest";

export type SiteModel =
  | { readonly kind: "unavailable"; readonly forecast: UnavailableForecast }
  | {
      readonly kind: "full" | "partial";
      readonly forecast: Forecast;
      readonly history: HistoryModel;
    };

export function buildSiteModel(data: StatusData, now: number): SiteModel {
  if (data.history.kind === "unavailable") {
    return { kind: "unavailable", forecast: unavailableForecast(now) };
  }
  const incidents = reconcileIncidents(data.history, data.openIncidents);
  const history = buildHistory(data.history, incidents, now);
  return {
    kind: data.history.kind,
    history,
    forecast: buildForecast(history, incidents, data.openIncidents.kind),
  };
}

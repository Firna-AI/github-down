export const MINUTE_MS = 60_000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;
export const WINDOW_DAYS = 365;

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export interface UtcDate {
  readonly date: string;
  readonly weekday: Weekday;
  readonly weekdayIndex: number;
  readonly shortDate: string;
  readonly dateLabel: string;
  readonly fullDateLabel: string;
}

const shortMonth = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

export function utcDayStart(timestamp: number): number {
  return Math.floor(timestamp / DAY_MS) * DAY_MS;
}

export function utcDate(timestamp: number): UtcDate {
  const date = new Date(timestamp);
  const weekdayIndex = (date.getUTCDay() + 6) % 7;
  const weekday = WEEKDAYS[weekdayIndex];
  if (weekday === undefined) {
    throw new RangeError("Expected a finite UTC timestamp");
  }
  const shortDate = `${date.getUTCDate()} ${shortMonth.format(date)}`;
  const dateLabel = `${weekday.slice(0, 3)} ${shortDate}`;
  return {
    date: date.toISOString().slice(0, 10),
    weekday,
    weekdayIndex,
    shortDate,
    dateLabel,
    fullDateLabel: `${dateLabel} ${date.getUTCFullYear()}`,
  };
}

export function utcTime(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(11, 16);
}

export const DAY_MS = 86_400_000;
export const WINDOW_DAYS = 365;

const ISO_TIMESTAMP =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export function utcDayStart(timestamp: number): number {
  return Math.floor(timestamp / DAY_MS) * DAY_MS;
}

export function utcWindowStart(timestamp: number): number {
  return utcDayStart(timestamp) - (WINDOW_DAYS - 1) * DAY_MS;
}

export function utcTimestamp(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second = 0,
): number {
  const timestamp = Date.UTC(year, month, day, hour, minute, second);
  const date = new Date(timestamp);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month ||
    date.getUTCDate() !== day ||
    date.getUTCHours() !== hour ||
    date.getUTCMinutes() !== minute ||
    date.getUTCSeconds() !== second
  ) {
    throw new Error("Invalid UTC date or time");
  }
  return timestamp;
}

export function readIsoTimestamp(value: unknown): number {
  const match = typeof value === "string" ? ISO_TIMESTAMP.exec(value) : null;
  if (match === null) {
    throw new Error("Expected an ISO timestamp with a UTC offset");
  }
  const [text, year, month, day, hour, minute, second] = match;
  utcTimestamp(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  );
  const timestamp = Date.parse(text);
  if (!Number.isFinite(timestamp)) {
    throw new Error("Invalid UTC offset");
  }
  return timestamp;
}

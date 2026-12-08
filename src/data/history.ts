import { isArray, isRecord, readIncidentFields } from "./incidents";
import type { Incident } from "./incidents";
import { DAY_MS, readIsoTimestamp, utcTimestamp } from "./timestamps";

export interface HistoryPage {
  readonly year: number;
  readonly quarter: 1 | 2 | 3 | 4;
  readonly incidents: readonly Incident[];
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const STAMP =
  /^(?:([A-Z][a-z]{2}) <var data-var=(?:'date'|"date")>(\d{1,2})<\/var>, )?<var data-var=(?:'time'|"time")>(\d{2}):(\d{2})<\/var>$/;

function readStamp(text: string) {
  const match = STAMP.exec(text);
  if (match === null) {
    throw new Error("Invalid incident timestamp markup");
  }
  const [, name, day, hour, minute] = match;
  const month = MONTHS.findIndex((label) => label.slice(0, 3) === name);
  if (name !== undefined && month === -1) {
    throw new Error("Invalid incident timestamp month");
  }
  return {
    date: name === undefined ? null : { month, day: Number(day) },
    hour: Number(hour),
    minute: Number(minute),
  };
}

function readHistoryTimes(
  value: unknown,
  year: number,
  month: number,
): Pick<Incident, "startedAt" | "resolvedAt"> {
  if (typeof value !== "string" || !value.endsWith(" UTC")) {
    throw new Error("Expected a history timestamp in UTC");
  }
  const [first, last, extra] = value.slice(0, -4).split(" - ");
  if (first === undefined || extra !== undefined) {
    throw new Error("Invalid incident time range");
  }
  const start = readStamp(first);
  if (start.date === null) {
    throw new Error("Missing incident start date");
  }
  const end = last === undefined ? null : readStamp(last);
  const startDate = start.date;
  const endDate = end?.date ?? startDate;
  const crossesYear = endDate.month < startDate.month;
  // The history page can list a multi-day incident under its resolution month.
  const startYear = crossesYear && month < startDate.month ? year - 1 : year;
  const startedAt = utcTimestamp(
    startYear,
    startDate.month,
    startDate.day,
    start.hour,
    start.minute,
  );
  if (end === null) {
    return { startedAt, resolvedAt: null };
  }

  const endYear = startYear + Number(crossesYear);
  let resolvedAt = utcTimestamp(
    endYear,
    endDate.month,
    endDate.day,
    end.hour,
    end.minute,
  );
  if (end.date === null && resolvedAt < startedAt) {
    resolvedAt += DAY_MS;
  }
  if (resolvedAt < startedAt) {
    throw new Error("Incident resolution predates its start");
  }
  return { startedAt, resolvedAt };
}

export function parseHistoryPage(value: unknown): HistoryPage {
  if (!isRecord(value) || !isArray(value.months)) {
    throw new Error("Expected a history months array");
  }
  const start = new Date(readIsoTimestamp(value.start_time));
  const year = start.getUTCFullYear();
  const startMonth = start.getUTCMonth();
  const quarter = startMonth / 3 + 1;
  if (
    (quarter !== 1 && quarter !== 2 && quarter !== 3 && quarter !== 4) ||
    start.getTime() !== Date.UTC(year, startMonth, 1)
  ) {
    throw new Error("Expected a calendar quarter start");
  }

  const months = new Set<number>();
  const incidents = value.months.flatMap((entry) => {
    if (!isRecord(entry) || entry.year !== year || !isArray(entry.incidents)) {
      throw new Error("Invalid history month");
    }
    const month = MONTHS.findIndex((name) => name === entry.name);
    if (month < startMonth || month >= startMonth + 3 || months.has(month)) {
      throw new Error("Invalid history month");
    }
    months.add(month);
    return entry.incidents.flatMap((item) => {
      if (!isRecord(item)) {
        throw new Error("Expected a history incident object");
      }
      const incident = readIncidentFields(item, "code");
      if (incident === null) {
        return [];
      }
      return [
        { ...incident, ...readHistoryTimes(item.timestamp, year, month) },
      ];
    });
  });
  return { year, quarter, incidents };
}

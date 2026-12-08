import type { CalendarDay } from "../../model";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export interface PlacedDay {
  readonly day: CalendarDay;
  readonly index: number;
  readonly week: number;
  // 0 is Monday, 6 is Sunday.
  readonly row: number;
}

export interface CalendarBlock {
  readonly firstWeek: number;
  readonly weeks: number;
}

export interface CalendarGrid {
  readonly blocks: readonly CalendarBlock[];
  readonly labelWidth: number;
  readonly pitch: number;
  readonly gap: number;
  readonly cell: number;
}

export interface MonthLabel {
  readonly text: string;
  readonly column: number;
}

// Places the days of the window in week columns, Monday at the top.
export function placeDays(days: readonly CalendarDay[]): readonly PlacedDay[] {
  const offset = days[0]?.weekdayIndex ?? 0;
  return days.map((day, index) => ({
    day,
    index,
    week: Math.floor((index + offset) / 7),
    row: day.weekdayIndex,
  }));
}

// Fits the weeks into the width: one block of weeks, or two below 640 px.
export function fitCalendar(width: number, weekCount: number): CalendarGrid {
  const narrow = width < 640;
  const blockCount = narrow ? 2 : 1;
  const perBlock = Math.ceil(weekCount / blockCount);
  const labelWidth = narrow ? 24 : 30;
  const pitch = Math.min(22, Math.floor((width - labelWidth - 8) / perBlock));
  const gap = pitch >= 16 ? 4 : pitch >= 11 ? 3 : 2;
  const blocks = Array.from({ length: blockCount }, (_, block) => {
    const firstWeek = block * perBlock;
    return {
      firstWeek,
      weeks: Math.min(weekCount, firstWeek + perBlock) - firstWeek,
    };
  });
  return { blocks, labelWidth, pitch, gap, cell: pitch - gap };
}

export function inBlock(day: PlacedDay, block: CalendarBlock): boolean {
  return (
    day.week >= block.firstWeek && day.week < block.firstWeek + block.weeks
  );
}

// A month name over the week of each first day of a month, and over the
// first day of the window. Names closer than three weeks are left out.
export function monthLabels(
  days: readonly PlacedDay[],
  block: CalendarBlock,
): readonly MonthLabel[] {
  const labels: MonthLabel[] = [];
  let lastColumn = -9;
  for (const placed of days) {
    if (!inBlock(placed, block)) {
      continue;
    }
    if (placed.day.date.endsWith("-01") || placed.index === 0) {
      const column = placed.week - block.firstWeek;
      const text = MONTHS[Number(placed.day.date.slice(5, 7)) - 1];
      if (column - lastColumn >= 3 && text !== undefined) {
        labels.push({ text, column });
        lastColumn = column;
      }
    }
  }
  return labels;
}

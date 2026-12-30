import type { DatePrecision, FlexibleDate } from "./types";

const DAYS_PER_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function isLeapYear(year: number): boolean {
  return Number.isInteger(year) && year >= 1 && year <= 9999 &&
    year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

/** Create a UTC date without JavaScript's special handling of years 0 through 99. */
export function createUTCDate(year: number, monthIndex: number, day = 1): Date {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, monthIndex, day);
  return date;
}

/** Return the number of days in a 1-based month. Invalid month values return 0. */
export function getDaysInMonth(month: number, year: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12 ||
      !Number.isInteger(year) || year < 1 || year > 9999) return 0;
  if (month === 2 && isLeapYear(year)) return 29;
  return DAYS_PER_MONTH[month - 1];
}

/** Validate a partial date without inventing missing fields. Yearless dates use leap year 2000. */
export function isValidFlexibleDate(value: FlexibleDate): boolean {
  if (value.precision === "year") {
    return Number.isInteger(value.year) && value.year >= 1 && value.year <= 9999;
  }

  if (!Number.isInteger(value.month) || value.month < 1 || value.month > 12) return false;

  if (value.precision === "month") return true;

  if (value.precision === "month-year") {
    return Number.isInteger(value.year) && value.year >= 1 && value.year <= 9999;
  }

  if (!Number.isInteger(value.day) || value.day < 1) return false;

  const year = value.precision === "day-month-year" ? value.year : 2000;
  if (!Number.isInteger(year) || year < 1 || year > 9999) return false;

  return value.day <= getDaysInMonth(value.month, year);
}

export function formatFlexibleDate(value: FlexibleDate, locale = "en-US"): string {
  if (value.precision === "year") return String(value.year);

  const monthAnchor = createUTCDate(2000, value.month - 1);
  const month = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(monthAnchor);

  switch (value.precision) {
    case "month": return month;
    case "month-year": return `${month} ${value.year}`;
    case "day-month": return `${value.day} ${month}`;
    case "day-month-year": return `${value.day} ${month} ${value.year}`;
  }
}

export function getFirstWeekday(month: number, year: number, weekStartsOn: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12 ||
      !Number.isInteger(year) || year < 1 || year > 9999 ||
      !Number.isInteger(weekStartsOn) || weekStartsOn < 0 || weekStartsOn > 6) return 0;
  const weekday = createUTCDate(year, month - 1, 1).getUTCDay();
  return (weekday - weekStartsOn + 7) % 7;
}

export function formatCalendarDay(day: number, month: number, year: number, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: "UTC" })
    .format(createUTCDate(year, month - 1, day));
}

export function precisionLabel(precision: DatePrecision): string {
  const labels: Record<DatePrecision, string> = {
    "day-month-year": "Day, month and year",
    "month-year": "Month and year",
    "day-month": "Day and month",
    month: "Month only",
    year: "Year only"
  };
  return labels[precision];
}

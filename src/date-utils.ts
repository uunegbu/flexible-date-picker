import type { DatePrecision, FlexibleDate } from "./types";

export const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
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

  const daysInMonth = new Date(Date.UTC(year, value.month, 0)).getUTCDate();
  return value.day <= daysInMonth;
}

export function formatFlexibleDate(value: FlexibleDate, locale = "en-US"): string {
  const monthName = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" });
  if (value.precision === "year") return String(value.year);

  // UTC dates are used only as formatting anchors. The returned value retains its original precision.
  const monthAnchor = new Date(Date.UTC(2000, value.month - 1, 1));
  const month = monthName.format(monthAnchor);

  switch (value.precision) {
    case "month": return month;
    case "month-year": return `${month} ${value.year}`;
    case "day-month": return `${value.day} ${month}`;
    case "day-month-year": return `${value.day} ${month} ${value.year}`;
  }
}

export function getDaysInMonth(month: number, year: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function getFirstWeekday(month: number, year: number, weekStartsOn: number): number {
  const weekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  return (weekday - weekStartsOn + 7) % 7;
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

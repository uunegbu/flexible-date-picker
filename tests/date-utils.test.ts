import { describe, expect, it } from "vitest";
import { formatCalendarDay, formatFlexibleDate, getDaysInMonth, getFirstWeekday, isLeapYear, isValidFlexibleDate } from "../src/date-utils";

describe("partial date validation", () => {
  it("validates a complete date", () => {
    expect(isValidFlexibleDate({ precision: "day-month-year", day: 29, month: 2, year: 2024 })).toBe(true);
    expect(isValidFlexibleDate({ precision: "day-month-year", day: 29, month: 2, year: 2023 })).toBe(false);
  });

  it("validates early years without Date.UTC's 1900 offset", () => {
    expect(isValidFlexibleDate({ precision: "day-month-year", day: 29, month: 2, year: 4 })).toBe(true);
    expect(isValidFlexibleDate({ precision: "day-month-year", day: 29, month: 2, year: 100 })).toBe(false);
    expect(isValidFlexibleDate({ precision: "day-month-year", day: 28, month: 2, year: 1 })).toBe(true);
  });

  it("allows February 29 as a yearless recurring date", () => {
    expect(isValidFlexibleDate({ precision: "day-month", day: 29, month: 2 })).toBe(true);
    expect(isValidFlexibleDate({ precision: "day-month", day: 30, month: 2 })).toBe(false);
  });

  it("validates month-only, month-year and year-only values", () => {
    expect(isValidFlexibleDate({ precision: "month", month: 6 })).toBe(true);
    expect(isValidFlexibleDate({ precision: "month-year", month: 6, year: 2026 })).toBe(true);
    expect(isValidFlexibleDate({ precision: "year", year: 2026 })).toBe(true);
  });

  it("rejects out-of-range values", () => {
    expect(isValidFlexibleDate({ precision: "month", month: 13 })).toBe(false);
    expect(isValidFlexibleDate({ precision: "year", year: 0 })).toBe(false);
  });
});

describe("formatting", () => {
  it("keeps the selected precision visible", () => {
    expect(formatFlexibleDate({ precision: "day-month", day: 15, month: 6 }, "en-US")).toBe("15 June");
    expect(formatFlexibleDate({ precision: "month-year", month: 6, year: 2026 }, "en-US")).toBe("June 2026");
    expect(formatFlexibleDate({ precision: "year", year: 2026 })).toBe("2026");
  });

  it("formats early-year calendar days correctly", () => {
    expect(formatCalendarDay(1, 1, 4, "en-US")).toContain("January");
    expect(formatCalendarDay(1, 1, 4, "en-US")).toContain("4");
  });
});

describe("calendar helpers", () => {
  it("recognizes Gregorian leap years", () => {
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(4)).toBe(true);
    expect(isLeapYear(100)).toBe(false);
  });

  it("calculates month lengths for early years", () => {
    expect(getDaysInMonth(2, 4)).toBe(29);
    expect(getDaysInMonth(2, 100)).toBe(28);
    expect(getDaysInMonth(2, 2000)).toBe(29);
    expect(getDaysInMonth(13, 2026)).toBe(0);
  });

  it("calculates weekday offsets without year coercion", () => {
    expect(getFirstWeekday(1, 4, 0)).toBe(4);
  });
});

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { createUTCDate, formatCalendarDay, formatFlexibleDate, getDaysInMonth, getFirstWeekday, isValidFlexibleDate, precisionLabel } from "./date-utils";
import { DATE_PRECISIONS } from "./types";
import type { DatePickerProps, DatePrecision, FlexibleDate } from "./types";
import "./style.css";

const MONTH_NAMES = (locale: string) => Array.from({ length: 12 }, (_, i) =>
  new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(createUTCDate(2000, i))
);
const WEEKDAY_NAMES = (locale: string, weekStartsOn: number) => {
  const names = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(createUTCDate(2023, 0, i + 1))
  );
  return [...names.slice(weekStartsOn), ...names.slice(0, weekStartsOn)];
};

function precisionOf(value: FlexibleDate | null | undefined, fallback: DatePrecision): DatePrecision {
  return value?.precision ?? fallback;
}

export function DatePicker({
  value,
  defaultValue = null,
  onChange,
  allowedPrecisions = [...DATE_PRECISIONS],
  mode = "user-selectable",
  initialPrecision = "day-month-year",
  minYear = 1900,
  maxYear = 2100,
  locale = "en-US",
  weekStartsOn = 0,
  placeholder = "Select a date",
  disabled = false,
  clearable = true,
  className = "",
  id,
  name,
  "aria-label": ariaLabel = "Choose date"
}: DatePickerProps) {
  if (!Number.isInteger(minYear) || !Number.isInteger(maxYear) ||
      minYear < 1 || maxYear > 9999 || minYear > maxYear) {
    throw new RangeError("DatePicker requires minYear and maxYear to be integers between 1 and 9999, with minYear <= maxYear.");
  }
  if (!Number.isInteger(weekStartsOn) || weekStartsOn < 0 || weekStartsOn > 6) {
    throw new RangeError("DatePicker weekStartsOn must be an integer between 0 and 6.");
  }

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<FlexibleDate | null>(defaultValue);
  const selected = isControlled ? value ?? null : internalValue;
  const safePrecisions = allowedPrecisions.length ? allowedPrecisions : [initialPrecision];
  const fallbackPrecision = safePrecisions.includes(initialPrecision) ? initialPrecision : safePrecisions[0];
  const [precision, setPrecision] = useState<DatePrecision>(precisionOf(selected, fallbackPrecision));
  const today = new Date();
  const [visibleMonth, setVisibleMonth] = useState(selected && "month" in selected ? selected.month : today.getMonth() + 1);
  const [visibleYear, setVisibleYear] = useState(selected && "year" in selected ? selected.year : Math.min(maxYear, Math.max(minYear, today.getFullYear())));
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const generatedId = useId();
  const dialogId = `${id ?? generatedId}-dialog`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const restoreFocusOnCloseRef = useRef(false);

  useEffect(() => {
    if (selected) {
      setPrecision(selected.precision);
      if ("month" in selected) setVisibleMonth(selected.month);
      if ("year" in selected) setVisibleYear(Math.min(maxYear, Math.max(minYear, selected.year)));
    }
  }, [selected]);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      const firstControl = rootRef.current?.querySelector<HTMLElement>(".fdp-popover button, .fdp-popover select");
      firstControl?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (restoreFocusOnCloseRef.current) triggerRef.current?.focus();
      restoreFocusOnCloseRef.current = false;
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        restoreFocusOnCloseRef.current = true;
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const months = useMemo(() => MONTH_NAMES(locale), [locale]);
  const weekdays = useMemo(() => WEEKDAY_NAMES(locale, weekStartsOn), [locale, weekStartsOn]);
  const years = useMemo(() => Array.from({ length: maxYear - minYear + 1 }, (_, i) => maxYear - i), [minYear, maxYear]);

  const commit = (next: FlexibleDate) => {
    if (!isValidFlexibleDate(next)) return;
    if ("year" in next && (next.year < minYear || next.year > maxYear)) return;
    if (!isControlled) setInternalValue(next);
    setPrecision(next.precision);
    onChange?.(next);
    restoreFocusOnCloseRef.current = true;
    setOpen(false);
  };

  const clear = () => {
    if (!isControlled) setInternalValue(null);
    onChange?.(null);
  };

  const changePrecision = (next: DatePrecision) => {
    if (!safePrecisions.includes(next)) return;
    setPrecision(next);
  };

  const moveMonth = (delta: number) => {
    if (precision === "day-month") {
      setVisibleMonth((current) => ((current - 1 + delta + 12) % 12) + 1);
      return;
    }
    const totalMonths = visibleYear * 12 + visibleMonth - 1 + delta;
    const nextYear = Math.floor(totalMonths / 12);
    const nextMonth = totalMonths - nextYear * 12 + 1;
    if (nextYear >= minYear && nextYear <= maxYear) {
      setVisibleMonth(nextMonth);
      setVisibleYear(nextYear);
    }
  };

  const chooseDay = (day: number) => {
    if (precision === "day-month-year") commit({ precision, day, month: visibleMonth, year: visibleYear });
    else if (precision === "day-month") commit({ precision, day, month: visibleMonth });
  };

  const handleGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      restoreFocusOnCloseRef.current = true;
      setOpen(false);
    }
  };

  // Yearless dates use leap year 2000 as a neutral calendar anchor, so 29 February remains selectable.
  const calendarYear = precision === "day-month" ? 2000 : visibleYear;
  const firstOffset = getFirstWeekday(visibleMonth, calendarYear, weekStartsOn);
  const dayCount = getDaysInMonth(visibleMonth, calendarYear);
  const showDayGrid = precision === "day-month-year" || precision === "day-month";
  const selectedText = selected ? formatFlexibleDate(selected, locale) : "";

  return (
    <div className={`fdp-root ${className}`} ref={rootRef}>
      <div className="fdp-control">
        <button
          ref={triggerRef}
          id={id}
          type="button"
          className="fdp-trigger"
          aria-label={ariaLabel}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? dialogId : undefined}
          disabled={disabled}
          onClick={() => setOpen((current) => !current)}
        >
          <span className={selected ? "fdp-value" : "fdp-placeholder"}>{selectedText || placeholder}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" className="fdp-calendar-icon"><path d="M7 2v4m10-4v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" /></svg>
        </button>
        {clearable && selected && !disabled && <button type="button" className="fdp-clear" aria-label="Clear date" onClick={clear}>×</button>}
      </div>
      {name && <input type="hidden" name={name} value={selected ? JSON.stringify(selected) : ""} />}
      {open && (
        <section id={dialogId} className="fdp-popover" role="dialog" aria-modal="false" aria-label="Date selection" onKeyDown={handleGridKeyDown}>
          {mode === "user-selectable" && safePrecisions.length > 1 && (
            <label className="fdp-precision-label">
              <span>Selection type</span>
              <select aria-label="Date precision" value={precision} onChange={(event) => changePrecision(event.target.value as DatePrecision)}>
                {safePrecisions.map((item) => <option key={item} value={item}>{precisionLabel(item)}</option>)}
              </select>
            </label>
          )}

          {(precision === "day-month-year" || precision === "day-month") && (
            <div className="fdp-calendar-heading">
              <button type="button" className="fdp-nav" aria-label="Previous month" onClick={() => moveMonth(-1)}>‹</button>
              <strong>{months[visibleMonth - 1]}{precision !== "day-month" ? ` ${visibleYear}` : ""}</strong>
              <button type="button" className="fdp-nav" aria-label="Next month" onClick={() => moveMonth(1)}>›</button>
            </div>
          )}

          {showDayGrid && (
            <>
              <div className="fdp-weekdays" aria-hidden="true">{weekdays.map((day, index) => <span key={index}>{day}</span>)}</div>
              <div className="fdp-days" role="group" aria-label={`${months[visibleMonth - 1]} calendar`}>
                {Array.from({ length: firstOffset }, (_, index) => <span key={`empty-${index}`} className="fdp-day-empty" aria-hidden="true" />)}
                {Array.from({ length: dayCount }, (_, index) => {
                  const day = index + 1;
                  const active = selected && "day" in selected && selected.day === day && selected.month === visibleMonth &&
                    (selected.precision === "day-month" || ("year" in selected && selected.year === visibleYear));
                  return (
                    <button key={day} type="button" aria-label={formatCalendarDay(day, visibleMonth, calendarYear, locale)} aria-pressed={Boolean(active)} className={active ? "fdp-day fdp-day-active" : "fdp-day"} onClick={() => chooseDay(day)}>{day}</button>
                  );
                })}
              </div>
            </>
          )}

          {precision === "month-year" && (
            <div className="fdp-month-grid">
              {months.map((month, index) => <button type="button" key={month} aria-label={month} aria-pressed={visibleMonth === index + 1} className={visibleMonth === index + 1 ? "fdp-option fdp-option-active" : "fdp-option"} onClick={() => commit({ precision, month: index + 1, year: visibleYear })}>{month.slice(0, 3)}</button>)}
            </div>
          )}

          {precision === "month" && (
            <div className="fdp-month-grid">
              {months.map((month, index) => <button type="button" key={month} aria-label={month} aria-pressed={selected?.precision === "month" && selected.month === index + 1} className={selected?.precision === "month" && selected.month === index + 1 ? "fdp-option fdp-option-active" : "fdp-option"} onClick={() => commit({ precision, month: index + 1 })}>{month.slice(0, 3)}</button>)}
            </div>
          )}

          {precision === "year" && (
            <div className="fdp-year-grid">
              {years.map((year) => <button type="button" key={year} aria-pressed={selected?.precision === "year" && selected.year === year} className={selected?.precision === "year" && selected.year === year ? "fdp-option fdp-option-active" : "fdp-option"} onClick={() => commit({ precision, year })}>{year}</button>)}
            </div>
          )}

          {(precision === "day-month-year" || precision === "month-year") && (
            <div className="fdp-footer">
              <span>{precision === "month-year" ? "Choose a month" : "Choose a day"}</span>
              <label className="fdp-year-select">Year <select aria-label="Calendar year" value={visibleYear} onChange={(event) => setVisibleYear(Number(event.target.value))}>{years.map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
            </div>
          )}
          {precision === "day-month" && <div className="fdp-footer"><span>Year not required</span></div>}
        </section>
      )}
    </div>
  );
}

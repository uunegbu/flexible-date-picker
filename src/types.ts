export const DATE_PRECISIONS = [
  "day-month-year",
  "month-year",
  "day-month",
  "month",
  "year"
] as const;

export type DatePrecision = (typeof DATE_PRECISIONS)[number];

export type FlexibleDate =
  | { precision: "day-month-year"; day: number; month: number; year: number }
  | { precision: "month-year"; month: number; year: number }
  | { precision: "day-month"; day: number; month: number }
  | { precision: "month"; month: number }
  | { precision: "year"; year: number };

export type DatePickerMode = "fixed" | "user-selectable";

export interface DatePickerProps {
  value?: FlexibleDate | null;
  defaultValue?: FlexibleDate | null;
  onChange?: (value: FlexibleDate | null) => void;
  /** Precisions users are allowed to select. Defaults to all supported precisions. */
  allowedPrecisions?: DatePrecision[];
  /** fixed uses initialPrecision; user-selectable lets the user switch precision. */
  mode?: DatePickerMode;
  initialPrecision?: DatePrecision;
  minYear?: number;
  maxYear?: number;
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
  className?: string;
  id?: string;
  name?: string;
  "aria-label"?: string;
}

# Flexible Date Picker

A React + TypeScript date picker for **complete and partial dates**. Choose exactly how much date information your users need to provide.

Unlike conventional date pickers, this library does not require every selection to contain a day, month, and year. It preserves the precision the user selected and never silently fills missing fields.

## Supported precision

| Precision | Example | Value |
| --- | --- | --- |
| Day, month, year | 15 June 2026 | `{ precision: "day-month-year", day: 15, month: 6, year: 2026 }` |
| Month and year | June 2026 | `{ precision: "month-year", month: 6, year: 2026 }` |
| Day and month | 15 June | `{ precision: "day-month", day: 15, month: 6 }` |
| Month only | June | `{ precision: "month", month: 6 }` |
| Year only | 2026 | `{ precision: "year", year: 2026 }` |

Month values are 1-based (January = 1). The value is a discriminated union, not a JavaScript `Date`, so omitted fields stay omitted.

## Installation

### Option 1: Install directly from GitHub (available now)

The package has **not been published to npm yet**. Until it is published, install the current version directly from the GitHub repository:

```bash
npm install git+https://github.com/uunegbu/flexible-date-picker.git#main
```

This repository install runs the package's `prepare` script to build the library before it is added to your app. The app must have React 18 or later installed.

To install from a specific commit instead of tracking the latest `main` branch, replace `main` with the commit SHA:

```bash
npm install git+https://github.com/uunegbu/flexible-date-picker.git#<commit-sha>
```

### Option 2: Install from npm (after publication)

Once the package is published, install it using:

```bash
npm install @uzochukwuunegbu/flexible-date-picker
```

## Quick start

Import the component and its stylesheet:

```tsx
import { useState } from "react";
import { DatePicker, type FlexibleDate } from "@uzochukwuunegbu/flexible-date-picker";
import "@uzochukwuunegbu/flexible-date-picker/style.css";

export function Example() {
  const [date, setDate] = useState<FlexibleDate | null>(null);

  return (
    <DatePicker
      value={date}
      onChange={setDate}
      mode="user-selectable"
      allowedPrecisions={[
        "day-month-year",
        "month-year",
        "day-month",
        "month",
        "year"
      ]}
    />
  );
}
```

## Developer-controlled precision

Set `mode="fixed"` and choose one `initialPrecision` when users should not switch formats:

```tsx
<DatePicker
  mode="fixed"
  initialPrecision="month-year"
  onChange={(value) => console.log(value)}
/>
```

Limit which formats users can choose:

```tsx
<DatePicker
  mode="user-selectable"
  initialPrecision="month-year"
  allowedPrecisions={["month-year", "month", "year"]}
  onChange={setDate}
/>
```

## API

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `FlexibleDate \| null` | uncontrolled | Controlled value |
| `defaultValue` | `FlexibleDate \| null` | `null` | Initial uncontrolled value |
| `onChange` | `(value: FlexibleDate \| null) => void` | — | Called after selection or clear |
| `mode` | `"fixed" \| "user-selectable"` | `"user-selectable"` | Whether users can change precision |
| `initialPrecision` | `DatePrecision` | `"day-month-year"` | Initial selection format |
| `allowedPrecisions` | `DatePrecision[]` | all | Formats available to the user |
| `minYear` / `maxYear` | `number` | 1900 / 2100 | Inclusive year range. Both must be integers from 1 to 9999, with `minYear <= maxYear`. |
| `locale` | `string` | `"en-US"` | Locale for month and weekday names |
| `weekStartsOn` | `0 \| 1 \| ... \| 6` | `0` | First day of week (Sunday = 0) |
| `placeholder` | `string` | `"Select a date"` | Empty input text |
| `disabled` | `boolean` | `false` | Disable the picker |
| `clearable` | `boolean` | `true` | Show a clear control |
| `name` | `string` | — | Form field name; submits the structured value as JSON |
| `className` | `string` | — | Root class name |

## Working with values

Use `formatFlexibleDate` to display a selected value and `isValidFlexibleDate` to validate values received from external sources.

```ts
import {
  formatFlexibleDate,
  isValidFlexibleDate,
  type FlexibleDate
} from "@uzochukwuunegbu/flexible-date-picker";

const birthday: FlexibleDate = {
  precision: "day-month",
  day: 15,
  month: 6
};

formatFlexibleDate(birthday); // "15 June"
isValidFlexibleDate(birthday); // true
```

A yearless 29 February is valid as a recurring calendar date. The calendar uses leap year 2000 as its neutral display anchor for day/month selections. Calendar calculations also handle years 1–99 without JavaScript date-constructor year coercion. The dialog moves focus into the picker when opened and restores focus to its trigger when closed with Escape or after a selection.

## Theming

Override CSS custom properties on the picker or a parent element:

```css
.my-date-field {
  --fdp-accent: #6d28d9;
  --fdp-accent-contrast: #ffffff;
  --fdp-border: #d8dee8;
  --fdp-background: #ffffff;
  --fdp-surface: #ffffff;
  --fdp-text: #172033;
  --fdp-muted: #788397;
  --fdp-hover: #f1f5f9;
}
```

## Development

```bash
npm install
npm run typecheck
npm test
npm run build
```

## Project status

Early development (0.1.0). The initial implementation focuses on single-value selection and the five precision formats above. Range selection, richer keyboard navigation, accessibility audits, and framework adapters are planned follow-up work.

## License

MIT. See [LICENSE](./LICENSE).

# Engineering Review: Initial Release

**Review date:** 30 December 2026  
**Reviewed branch:** `feature/initial-library`  
**Pull request:** [#1](https://github.com/uunegbu/flexible-date-picker/pull/1)  
**Review scope:** TypeScript API, date arithmetic, React state, calendar interactions, accessibility, packaging, tests, and CI.

## Executive result

The first implementation had a sound core model: date values are represented as a discriminated union, and omitted date parts are not fabricated. The review identified correctness and usability gaps that have now been addressed in the feature branch.

**Recommendation:** Keep the pull request open until the CI workflow completes successfully and the package build is verified. This review does not approve merging to `main`.

## Findings and changes

### 1. Date arithmetic for years 1–99

**Finding:** JavaScript's multi-argument `Date.UTC` treats year values from 0 through 99 as 1900 through 1999. The original validation and calendar helpers could therefore calculate leap years and month lengths incorrectly for early years.

**Change:** Added a UTC date constructor based on `setUTCFullYear`. Month-length and weekday calculations now use that helper or explicit Gregorian month-length rules. Added coverage for years 1, 4, 100, and 2000.

### 2. Year range validation

**Finding:** Invalid `minYear` / `maxYear` combinations could create invalid year lists, and the configured bounds were not enforced when committing a year-bearing value.

**Change:** The component now rejects invalid year ranges and prevents selections outside the configured inclusive bounds. Initial calendar years are clamped to the configured range.

### 3. Accessibility and focus behaviour

**Finding:** Day buttons had only numeric accessible names, multiple picker instances could generate colliding fallback dialog IDs, and focus restoration needed to distinguish Escape/selection from outside clicks.

**Change:** Added full-date accessible names to day buttons, pressed states for selected month/year/day options, unique generated dialog IDs, focus entry when the dialog opens, and focus restoration after Escape or selection. Outside clicks no longer steal focus back from the element the user clicked.

### 4. Calendar navigation

**Finding:** Month navigation relied on `Date.UTC`, inheriting the early-year coercion issue. The month/year selection view also showed a day-calendar navigation header that did not match its month-grid interaction.

**Change:** Month navigation now uses integer month arithmetic, and month/year selection presents the month grid with its year selector.

### 5. Regression coverage

Added tests for:
- Gregorian leap-year and early-year calculations.
- Month lengths and weekday offsets.
- Accessible day labels and yearless 29 February selection.
- Controlled value clearing.
- Focus movement and Escape dismissal.
- Configured year bounds.
- Multiple picker instances.

## Remaining verification

The current environment could not reach GitHub or the npm registry, so the following commands have **not** been executed locally:

```bash
npm install
npm run typecheck
npm test
npm run build
```

A GitHub Actions workflow is included to run these checks on pushes and pull requests. At the time of this review, the GitHub integration returned no workflow runs or status checks for the latest branch commit. Therefore, no green CI result is claimed.

## Release blockers

1. Obtain successful GitHub Actions results for typecheck, tests, and build.
2. Inspect and resolve any failures reported by CI.
3. Confirm the built package contains the declared JavaScript, declaration, and CSS export paths.
4. Only then consider merging PR #1 and preparing the npm release.

## Explicitly out of scope

This first release is a single-value picker. Date ranges, time selection, framework adapters, advanced arrow-key grid navigation, and a full accessibility audit remain future work.

# Feature Documentation: Register

## Overview

The register feature is intended to let subject clerks record request letters and their works. The Estimate No helper is implemented; the letter, works, reference data and workflow screens are not yet built.

## Roles and access

| Role | Can |
| --- | --- |
| subject_clerk | Use the Estimate No helper in the planned register flow; the flow is not yet built. |

## How It Works

### Estimate No formatting and validation

1. `formatEstimateNo` formats section, year, serial, institute, fund, division and division serial. It pads both serials to at least three digits and uppercases the fund code.
2. `parseEstimateNo` reads canonical Estimate Nos and returns their parts, or `null` when the string does not match the format.
3. `validateEstimateNo` checks the format and rejects zero year or serial values. It does not check uniqueness or whether the parts match a work; those checks belong in the database when the register migration is built.
4. `instituteInitials` builds initials from institute name words and keeps connecting words such as “of” lowercase after the first word.

## Data

| Table / view | Purpose | Key columns |
| --- | --- | --- |
| None yet | The helper is pure TypeScript and does not access the database. | Not applicable |

## Rules and Validation

- The canonical form is `NWPEng/{E|H|O}/{year}/{serial}/{institute}/{FUND}/{Div} {division serial}`.
- The year must be positive. Serial and division serial must be positive and contain at least three digits when formatted.
- Estimate No uniqueness and matching its work fields are not yet implemented; the database must enforce them when register tables are added.

## Code Reference

| Part | Location |
| --- | --- |
| Estimate No helpers | `src/lib/estimate-no/index.ts` |
| Unit tests | `src/lib/estimate-no/index.test.ts` |
| Pages, actions, reference data and migrations | Not yet built |

## Functional Purpose

The helper replaces manual construction of Estimate Nos from the department’s original spreadsheet rule and catches malformed values before registration. Database validation is still required before works can be saved.

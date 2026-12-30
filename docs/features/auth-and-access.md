# Feature Documentation: Auth and Access

## Overview

Staff sign in at `/login` with their email and password. Supabase Auth checks the credentials. Failed attempts show a generic error. A successful attempt confirms the password step. Two-step verification is required before accessing protected pages.

## Roles and access

| Role | Database access after two-step verification |
| --- | --- |
| Active staff | Read their own profile and the shared division and fund lists. Look up numeric settings. |
| Subject clerks | Also read their own fund assignments. |
| Admins | Also read all staff profiles, all fund assignments, and the settings table. |

## How It Works

1. The database checks that the user completed two-step verification and has an active profile.
2. Row-level security applies the user's role and, where relevant, checks whether the record belongs to them.
3. Database triggers record every insert, update, and delete on the five public foundation tables.

## Data

| Table | Purpose |
| --- | --- |
| `profiles` | Stores each staff member's name, role, office, division, and active status. |
| `profile_funds` | Links staff profiles to funds. |
| `divisions`, `funds` | Store the shared division and fund lists. |
| `settings` | Stores shared values such as the Rs 5 million Head Office check threshold. |
| `audit.log` | Records the operation, time, user when available, and the row before and after each change. |

## Rules and Validation

- Head Office profiles have no division. Divisional Engineer office profiles require a division.
- Application accounts have read-only access to the public foundation tables, subject to row-level security.
- The audit table is private. The database triggers write its entries.

## Code Reference

| Part | Location |
| --- | --- |
| Foundation tables and access rules | `supabase/migrations/*_auth_*.sql` |
| Permission and audit tests | `supabase/tests/auth_foundation_test.sql` |
| Generated database types | `src/types/database.ts` |

## Functional Purpose

The register and estimate workflow can use the same staff records, access rules, and settings. The audit log provides a history of changes to those records.
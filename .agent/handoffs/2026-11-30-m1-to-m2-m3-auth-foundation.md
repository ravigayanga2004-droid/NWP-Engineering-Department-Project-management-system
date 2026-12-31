# Handoff – Auth foundation

2026-11-30 · From Member 1 · To Members 2 and 3 · Status Open

## What is ready

The Week 1 migrations add staff roles and profiles, division and fund lists,
settings, access policies, and the shared audit trigger. The work is on
`feat/auth-foundation` and awaits merge into `dev`.

## What you need to do

After the merge, rebuild your local development database and regenerate
the TypeScript types. Use the access helpers from the Phase 1 contracts.
Attach `audit.log_change()` to each new business table in your slice.

## Files

- `supabase/migrations/20261127152634_auth_foundation.sql`
- `supabase/migrations/20261129135503_auth_access.sql`
- `supabase/tests/auth_foundation_test.sql`
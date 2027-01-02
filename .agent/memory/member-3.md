# Memory – Estimate screens and SQL draft

Last updated 2026-12-31 20:12 Asia/Colombo · Branch `feat/estimate-week-1-2` · PR targeting `dev`

## What was built

Read-only DE and HO inboxes and work details in `src/app/(app)`, status exports in `src/features/estimates/index.ts`, scope tests, translations and [feature notes](../../docs/features/estimate-workflow.md).

## Decisions made

Keep [draft SQL](../../docs/features/estimate-draft.sql) outside active migrations. Apply division and fund scope to mock links too. Awaiting HO check is still EUP.

## Problems solved

Use loading boundaries for session reads. Render sample previews independently while MFA screens are missing. A lookup failure and an empty inbox display different messages.

## Current state

Lint, typecheck, 18 unit tests, build, audit, homepage E2E, 15 auth database tests and isolated Supabase reset passed. Temporary PostgreSQL checks used a stub register. Inspected responsive sample layouts and checked signed-out redirects. Figma comparison and actual staff sessions remain outstanding.

## Next session starts with

Check the [handoff](../handoffs/2026-12-31-m3-to-m2-m4-estimates.md) and Member 2's register RLS before turning the draft into a timestamped migration with pgTAP coverage.

## Open questions

OQ-12 site mapping and pending HO access on works. Member 1 needs to review the message loader and provide the MFA flow.

# Handoff – works-list messages in the i18n config

2026-12-30 · From Member 4 · To Member 1 · Status Open

## What changed in your folder

`src/i18n/request.ts` now also loads `messages/<locale>/works-list.json` under the
`works-list` namespace. Nothing else in the file changed.

## What you need to do

Check that you are happy with the change. While reviewing the sign-in work we also noticed:

- `requireUser()` redirects to `/login?error=no-access`, but `/login` does not read `error`,
  so a deactivated user sees an empty sign-in form with no explanation.
- `src/app/layout.tsx` always sets `lang="en"`. Use the active locale when the language
  switcher is added.
- `/login` has no end-to-end test yet.

## Files

- `src/i18n/request.ts`
- `messages/{en,si,ta}/works-list.json`

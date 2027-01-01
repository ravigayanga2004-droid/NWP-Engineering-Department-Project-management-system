# Current state

Team-wide status, newest first. One dated line or short block per change that other members need to know (migration merged, contract changed, blocker, environment ready). Personal session notes go in `.agent/memory/member-<N>.md` via `/remember save`.

## 2026-12-31

- Member 3 on `feat/estimate-week-1-2` — read-only inboxes and sample work details, shared status helpers and an [inactive SQL draft](../docs/features/estimate-draft.sql). Pending [Member 1 translation review](handoffs/2026-12-31-m3-to-m1-estimates.md) and [Member 2/4 interface confirmation](handoffs/2026-12-31-m3-to-m2-m4-estimates.md). No live schema change.

## 2026-12-30

- The app is now named **Project Management System**: it covers schools, hospitals and all other department projects. The works list uses `site_name` and has a Section filter. Member 2: see OQ-12 before writing the `ref` migration.
- Merged into `dev` and `main`: Member 1's `auth` migrations and `/login` (PRs #11, #17, #18). Members 2 and 3: run `npm run db:reset && npm run db:types`. `/mfa/*` and the `(app)` layout do not exist yet, so no protected page can be opened.
- Works list filters, mock data and translations are in `src/features/works-list` (Member 4). The `/works` page itself is not built yet.
- CI was red on `dev` and `main` because of `npm audit`. Fixed with patched lockfile versions and `overrides` for `exceljs` (`unzipper`, `uuid`). Do not run `npm audit fix --force`: it downgrades `exceljs`.
- Still to do (Member 4): branch protection on `dev`/`main`, real GitHub handles in CODEOWNERS, `staging` branch, Supabase secrets.

## 2026-11-30

- Member 1 finished the Week 1 auth database foundation on
  `feat/auth-foundation`. Merged into `dev` (PR #11).
  Members 2 and 3 should rebuild their local databases after the merge.

## 2026-11-20

- Repo scaffolded on `chore/scaffold-nextjs` (PR #1 into `main`): Next.js 16.4.6, Supabase clients, `requireUser()`, CI (`pr.yml` → `checks.yml`, `db-deploy.yml`), CODEOWNERS, nwp-* and workflow skills. Not merged yet.
- No migrations exist yet. Member 1's `auth` migration is the first (week 1, critical path).
- `dev` and `staging` branches, Supabase projects and Vercel project are not created yet (Member 4).
- Figma designs for Phase 1 screens: https://www.figma.com/design/scdj35S8ZQipZ9aM12foIY
- Business rules from the old workbook formulas recorded in `docs/analysis/workbook-formulas.md` and `docs/phase-1/contracts.md`.

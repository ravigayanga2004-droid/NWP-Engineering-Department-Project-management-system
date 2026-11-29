# Current state

Team-wide status, newest first. One dated line or short block per change that other members need to know (migration merged, contract changed, blocker, environment ready). Personal session notes go in `.agent/memory/member-<N>.md` via `/remember save`.

## 2026-11-30

- Member 1 finished the Week 1 auth database foundation on
  `feat/auth-foundation`. The branch is pending review and merge into `dev`.
  Members 2 and 3 should rebuild their local databases after the merge.

## 2026-11-20

- Repo scaffolded on `chore/scaffold-nextjs` (PR #1 into `main`): Next.js 16.4.6, Supabase clients, `requireUser()`, CI (`pr.yml` → `checks.yml`, `db-deploy.yml`), CODEOWNERS, nwp-* and workflow skills. Not merged yet.
- No migrations exist yet. Member 1's `auth` migration is the first (week 1, critical path).
- `dev` and `staging` branches, Supabase projects and Vercel project are not created yet (Member 4).
- Figma designs for Phase 1 screens: https://www.figma.com/design/scdj35S8ZQipZ9aM12foIY
- Business rules from the old workbook formulas recorded in `docs/analysis/workbook-formulas.md` and `docs/phase-1/contracts.md`.


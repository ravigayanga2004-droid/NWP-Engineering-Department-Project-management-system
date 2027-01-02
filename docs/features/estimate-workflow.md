# Feature Documentation: Estimate workflow

## Overview

These read-only screens demonstrate how a work moves from the Divisional Engineer (DE) office to Head Office (HO) for a check, then back to the requester. All works on these screens are fictional. Staff sign-in, MFA and role checks still apply.

## Roles and access

| Role | Can view |
| --- | --- |
| DE technical officer or engineer | Their division's inbox and work details |
| HO technical officer | Pending HO checks and their details |
| Subject clerk | Work details for assigned funds |
| Head engineer | All sample work details |
| Admin, designer, draughtsman | No sample works. There are no staff assignments in the samples. |

## How It Works

1. Open `/inbox/de`. Outstanding estimates appear in due-date order, with undated works last. A Kurunegala user can open `/works/mock-9`. Overdue dates use the Sri Lanka calendar day.
2. Open `/inbox/ho-check` as an HO technical officer. The oldest pending submission comes first. For example, `/works/mock-3` shows the budget and the estimate separately.
3. Open a work to see design tasks, progress and previous status changes. A work stays at EUP during HO review and after approval. Once preparation and any required review are complete, the estimate leaves both queues. It reaches EP when sent to the requester.

## Data

| Source | Use |
| --- | --- |
| `profiles`, `divisions`, `profile_funds`, `funds` | Signed-in user's role and scope |
| `src/features/estimates/mock.ts` | Fictional works, estimate dates and amounts |
| [SQL draft](estimate-draft.sql) | Proposed design tasks, estimate versions, status history, rank and overview. Excluded from active migrations. |

## Rules and Validation

The server checks scope before displaying a work, including direct URLs. An inaccessible ID looks like a missing record. The DE queue uses forwarding and preparation dates. The HO queue uses actual submission and check dates. The budget never routes a work.

**Not yet built** — real register reads, task assignment, submissions, uploads, approval, return, cancellation and sending. The future database functions must compare the DE estimate with `ho_check_threshold` (currently Rs 5 million), including equality. The draft requires Member 2's register and policy integration tests before activation. Member 1's MFA screens are still needed for a full browser sign-in.

## Code Reference

| Part | Location |
| --- | --- |
| Routes | `src/app/(app)/inbox/`, `src/app/(app)/works/[id]/` |
| Scope and queue rules | `src/features/estimates/queries.ts`, `workflow.ts` |
| Shared badge and reporting helpers | `src/features/estimates/index.ts` |
| Tests | `src/features/estimates/workflow.test.ts` |

## Functional Purpose

Staff can identify which office has a work, distinguish the original budget from the DE estimate and follow the work's history without comparing register entries by hand.

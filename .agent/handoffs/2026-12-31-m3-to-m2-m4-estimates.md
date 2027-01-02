# Handoff – Estimate workflow interfaces

2026-12-31 · From Member 3 · To Members 2 and 4 · Status Open

Please confirm the existing [contract](../../docs/phase-1/contracts.md) before database integration. No signatures changed.

- Member 2 — confirm `forward_to_de(p_work_id, p_forwarded_on, p_expected_on)`, `getWorkRegistration(workId)`, and the complete ordered status enum. The [SQL draft](../../docs/features/estimate-draft.sql) assumes works RLS scopes clerks by fund and DE staff by division. Coordinate pending HO work access without circular policies between works and estimates. Confirm OQ-12 before mapping site names.
- Member 4 — import `StatusBadge`, `statusLabel`, `statusRank` and `FUNNEL_STAGES` from `@/features/estimates`. Pass `waitingHoCheck={row.waiting_ho_check}` alongside `status`. The badge uses next-intl in a server component or under a client provider. The standalone label helper returns English. CAN ranks null, REG ranks 0. Funnel values are minimum ranks.
- Sample detail links exist for mock-1, mock-2, mock-3, mock-4, mock-9, mock-10 and mock-16 only, subject to role and scope. The future overview follows the contract. Please confirm how the list will join site, division and fund labels.

The draft stays outside active migrations until the register lands. The remaining RPCs are `submit_estimate`, `check_estimate`, `send_to_sender` and `cancel_work` as specified in section 3.

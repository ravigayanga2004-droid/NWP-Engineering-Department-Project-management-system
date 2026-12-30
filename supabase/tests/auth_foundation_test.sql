BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET LOCAL search_path = public, extensions;

SELECT plan(15);

INSERT INTO auth.users (id, email) VALUES
    ('00000000-0000-4000-8000-000000000101', 'week1-clerk1@example.test'),
    ('00000000-0000-4000-8000-000000000102', 'week1-clerk2@example.test'),
    ('00000000-0000-4000-8000-000000000103', 'week1-admin@example.test'),
    ('00000000-0000-4000-8000-000000000104', 'week1-inactive@example.test');

INSERT INTO public.profiles (user_id, full_name, role, office, active) VALUES
    ('00000000-0000-4000-8000-000000000101', 'Week 1 test clerk 1', 'subject_clerk', 'HO', true),
    ('00000000-0000-4000-8000-000000000102', 'Week 1 test clerk 2', 'subject_clerk', 'HO', true),
    ('00000000-0000-4000-8000-000000000103', 'Week 1 test admin', 'admin', 'HO', true),
    ('00000000-0000-4000-8000-000000000104', 'Week 1 test inactive', 'designer', 'HO', false);

INSERT INTO public.profile_funds (user_id, fund_id)
SELECT '00000000-0000-4000-8000-000000000101'::uuid, id
FROM public.funds
WHERE code = 'PSDG'
UNION ALL
SELECT '00000000-0000-4000-8000-000000000102'::uuid, id
FROM public.funds
WHERE code = 'CBG';

-- Verify the audit entries for an insert, an update, and a delete.
INSERT INTO public.settings (key, value) VALUES ('week1_audit_test', '1');
UPDATE public.settings SET value = '2' WHERE key = 'week1_audit_test';
DELETE FROM public.settings WHERE key = 'week1_audit_test';

SELECT results_eq(
    $$SELECT operation, old_row -> 'value', new_row -> 'value'
      FROM audit.log
      WHERE schema_name = 'public'
        AND table_name = 'settings'
        AND COALESCE(new_row, old_row) ->> 'key' = 'week1_audit_test'
      ORDER BY id$$,
    $$VALUES ('INSERT'::text, NULL::jsonb, '1'::jsonb),
             ('UPDATE', '1'::jsonb, '2'::jsonb),
             ('DELETE', '2'::jsonb, NULL::jsonb)$$,
    'Audit log records the before and after values'
);

SET LOCAL ROLE authenticated;

-- Admin before completing two-step verification.
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000103","aal":"aal1"}';

SELECT is(
    (SELECT count(*) FROM public.profiles),
    0::bigint,
    'Admin without MFA sees no profiles'
);
SELECT is(
    (SELECT count(*) FROM public.settings),
    0::bigint,
    'Admin without MFA sees no settings'
);
SELECT is(
    (SELECT count(*) FROM public.divisions),
    0::bigint,
    'Admin without MFA sees no divisions'
);

-- Same admin after completing two-step verification.
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000103","aal":"aal2"}';

SELECT is(
    (SELECT count(*) FROM public.profiles WHERE full_name LIKE 'Week 1 test %'),
    4::bigint,
    'Admin with MFA sees all four test profiles'
);
SELECT is(
    (SELECT value FROM public.settings WHERE key = 'ho_check_threshold'),
    '5000000'::jsonb,
    'Admin with MFA can read the settings table'
);
SELECT is(
    (SELECT count(*) FROM public.profile_funds
     WHERE user_id IN (
         '00000000-0000-4000-8000-000000000101',
         '00000000-0000-4000-8000-000000000102'
     )),
    2::bigint,
    'Admin with MFA sees both test fund assignments'
);

-- Active subject clerk after completing two-step verification.
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000101","aal":"aal2"}';

SELECT ok(
    public.is_role('admin', 'subject_clerk'),
    'Clerk matches one of the allowed roles'
);
SELECT is(
    public.is_role('admin'),
    false,
    'Clerk fails the admin-only role check'
);
SELECT is(
    public.setting_numeric('ho_check_threshold'),
    5000000::numeric,
    'Clerk can look up the numeric threshold'
);
SELECT results_eq(
    $$SELECT user_id FROM public.profiles$$,
    $$VALUES ('00000000-0000-4000-8000-000000000101'::uuid)$$,
    'Clerk sees only their own profile'
);
SELECT results_eq(
    $$SELECT f.code
      FROM public.profile_funds AS pf
      JOIN public.funds AS f ON f.id = pf.fund_id$$,
    $$VALUES ('PSDG'::text)$$,
    'Clerk sees only their own fund assignment'
);
SELECT ok(
    EXISTS (SELECT 1 FROM public.divisions WHERE code = 'Kul'),
    'Active clerk with MFA can read the division list'
);
SELECT is(
    (SELECT count(*) FROM public.settings),
    0::bigint,
    'Clerk sees no rows in the settings table directly'
);

-- Inactive staff member after completing two-step verification.
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000104","aal":"aal2"}';

SELECT is(
    (SELECT count(*) FROM public.funds),
    0::bigint,
    'Inactive user sees no funds even with MFA'
);

RESET ROLE;
SELECT * FROM finish();
ROLLBACK;
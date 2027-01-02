BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET LOCAL search_path = public, extensions;

SELECT plan(12);

INSERT INTO auth.users (id, email) VALUES
    ('00000000-0000-4000-8000-000000000201', 'ref-clerk@example.test'),
    ('00000000-0000-4000-8000-000000000202', 'ref-admin@example.test'),
    ('00000000-0000-4000-8000-000000000203', 'ref-inactive@example.test');

INSERT INTO public.profiles (user_id, full_name, role, office, active) VALUES
    ('00000000-0000-4000-8000-000000000201', 'Reference test clerk', 'subject_clerk', 'HO', true),
    ('00000000-0000-4000-8000-000000000202', 'Reference test admin', 'admin', 'HO', true),
    ('00000000-0000-4000-8000-000000000203', 'Reference test inactive', 'admin', 'HO', false);

SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000201","aal":"aal2"}';

SELECT is(
    (SELECT count(*) FROM public.sections),
    3::bigint,
    'MFA-authenticated staff can read every section'
);
SELECT is(
    (SELECT count(*) FROM public.institutes),
    4::bigint,
    'MFA-authenticated staff can read institute references'
);
SELECT throws_ok(
    $$INSERT INTO public.programs (name) VALUES ('Clerk blocked program')$$,
    '42501',
    NULL,
    'subject clerks cannot write reference data'
);

SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000202","aal":"aal2"}';

SELECT throws_ok(
    $$INSERT INTO public.sections (code, name) VALUES ('X', 'Synthetic section')$$,
    '23514',
    NULL,
    'database rejects unsupported section codes'
);
SELECT throws_ok(
    $$INSERT INTO public.programs (name) VALUES ('   ')$$,
    '23514',
    NULL,
    'database rejects blank program names'
);
SELECT throws_ok(
    $$INSERT INTO public.sections (code, name) VALUES ('E', 'Synthetic duplicate')$$,
    '23505',
    NULL,
    'database enforces unique section codes'
);

INSERT INTO public.programs (name) VALUES ('Synthetic test program');
SELECT is(
    (SELECT count(*) FROM public.programs WHERE name = 'Synthetic test program'),
    1::bigint,
    'MFA-authenticated admins can create reference values'
);
UPDATE public.programs
SET name = 'Synthetic updated program'
WHERE name = 'Synthetic test program';
SELECT is(
    (SELECT count(*) FROM public.programs WHERE name = 'Synthetic updated program'),
    1::bigint,
    'MFA-authenticated admins can update reference values'
);
DELETE FROM public.programs WHERE name = 'Synthetic updated program';
SELECT is(
    (SELECT count(*) FROM public.programs WHERE name = 'Synthetic updated program'),
    0::bigint,
    'MFA-authenticated admins can delete reference values'
);

RESET ROLE;

SELECT is(
    (SELECT count(*) FROM audit.log
     WHERE table_name = 'programs'
       AND changed_by = '00000000-0000-4000-8000-000000000202'
       AND operation IN ('INSERT', 'UPDATE', 'DELETE')),
    3::bigint,
    'reference changes are audited'
);

SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000201","aal":"aal1"}';
SELECT is(
    (SELECT count(*) FROM public.sections),
    0::bigint,
    'staff without MFA cannot read reference data'
);

SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-4000-8000-000000000203","aal":"aal2"}';
SELECT is(
    (SELECT count(*) FROM public.sections),
    0::bigint,
    'inactive users cannot read reference data'
);

RESET ROLE;
SELECT * FROM finish();
ROLLBACK;

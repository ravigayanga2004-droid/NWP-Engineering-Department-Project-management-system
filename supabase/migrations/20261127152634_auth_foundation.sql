CREATE TABLE public.divisions(
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE,
    name text NOT NULL
);

ALTER TABLE public.divisions ENABLE ROW LEVEL SECURITY;

INSERT INTO public.divisions (code,name) VALUES
    ('Kul','Kuliyapitiya'),
    ('Kur','Kurunegala'),
    ('Mah', 'Maho'),
    ('Rid', 'Ridigama'),
    ('War', 'Wariyapola'),
    ('Put', 'Puttalam'),
    ('Wen', 'Wennappuwa');


CREATE TABLE public.settings(
    key text PRIMARY KEY,
    value jsonb NOT NULL
);

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

INSERT INTO public.settings (key,value) VALUES
    ('ho_check_threshold', to_jsonb(5000000)),
    ('estimation_fee_rate_don', to_jsonb(0.01)),
    ('retention_days_repair', to_jsonb(180)),
    ('retention_days_new', to_jsonb(365));


CREATE TABLE public.funds (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE,
    name text NOT NULL
);

ALTER TABLE public.funds ENABLE ROW LEVEL SECURITY;

INSERT INTO public.funds (code, name)
VALUES
    ('PSDG', 'PSDG'),
    ('CBG', 'CBG'),
    ('PCSL', 'PCSL'),
    ('NSBS', 'NSBS'),
    ('REC', 'REC'),
    ('GEMP', 'GEMP'),
    ('SESSIP', 'SESSIP'),
    ('DON', 'DON'),
    ('OTHER', 'OTHER'),
    ('OTHER-D', 'OTHER-D'),
    ('OTHER-S', 'OTHER-S'),
    ('SPORTS', 'SPORTS');


CREATE TYPE public.app_role AS ENUM(
    'subject_clerk',
    'designer',
    'draughtsman',
    'ho_to',
    'de_to',
    'de_engineer',
    'head_engineer',
    'admin'
);

CREATE TABLE public.profiles(
    user_id uuid PRIMARY KEY REFERENCES auth.users(id),
    full_name text NOT NULL,
    role public.app_role NOT NULL,
    office text NOT NULL,
    division_id uuid REFERENCES public.divisions(id),
    active boolean NOT NULL,

    CONSTRAINT profile_office_division_check CHECK (
        (office = 'HO' AND division_id IS NULL)
        OR (office != 'HO' AND division_id IS NOT NULL)
    )
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;


CREATE TABLE public.profile_funds(
    user_id uuid REFERENCES public.profiles (user_id),
    fund_id uuid REFERENCES public.funds (id),
    PRIMARY KEY(user_id,fund_id)
);

ALTER TABLE public.profile_funds ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.mfa_ok()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT COALESCE((auth.jwt() ->> 'aal') = 'aal2', false);
$$;

REVOKE EXECUTE ON FUNCTION public.mfa_ok() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mfa_ok() TO authenticated;

CREATE FUNCTION public.current_app_role()
RETURNS public.app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT profile.role
    FROM public.profiles AS profile
    WHERE public.mfa_ok()
      AND profile.user_id = auth.uid()
      AND profile.active;
$$;

CREATE FUNCTION public.current_division()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT profile.division_id
    FROM public.profiles AS profile
    WHERE public.mfa_ok()
      AND profile.user_id = auth.uid()
      AND profile.active
      AND profile.office = 'DE';
$$;

REVOKE EXECUTE ON FUNCTION public.current_app_role() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.current_division() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_app_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_division() TO authenticated;

CREATE FUNCTION public.has_fund(fund_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profile_funds AS assignment
        WHERE public.current_app_role() = 'subject_clerk'
          AND assignment.user_id = auth.uid()
          AND assignment.fund_id = $1
    );
$$;

REVOKE EXECUTE ON FUNCTION public.has_fund(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_fund(uuid) TO authenticated;
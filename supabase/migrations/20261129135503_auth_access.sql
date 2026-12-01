CREATE FUNCTION public.is_role(VARIADIC roles public.app_role[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT COALESCE(public.current_app_role() = ANY(roles), false);
$$;

REVOKE EXECUTE ON FUNCTION public.is_role(public.app_role[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_role(public.app_role[]) TO authenticated;


CREATE FUNCTION public.setting_numeric(key text)
RETURNS numeric
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT CASE
        WHEN pg_catalog.jsonb_typeof(s.value) = 'number' THEN s.value::numeric
    END
    FROM public.settings AS s
    WHERE s.key = $1
      AND public.current_app_role() IS NOT NULL;
$$;

REVOKE EXECUTE ON FUNCTION public.setting_numeric(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.setting_numeric(text) TO authenticated;


CREATE SCHEMA audit;

REVOKE ALL ON SCHEMA audit FROM PUBLIC, anon, authenticated, service_role;

CREATE TABLE audit.log (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    changed_at timestamptz NOT NULL DEFAULT now(),
    changed_by uuid,
    schema_name text NOT NULL,
    table_name text NOT NULL,
    operation text NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
    old_row jsonb,
    new_row jsonb
);

ALTER TABLE audit.log ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE audit.log FROM PUBLIC, anon, authenticated, service_role;


CREATE FUNCTION audit.log_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO audit.log (
        changed_by, schema_name, table_name, operation, old_row, new_row
    )
    VALUES (
        auth.uid(),
        TG_TABLE_SCHEMA,
        TG_TABLE_NAME,
        TG_OP,
        CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN pg_catalog.to_jsonb(OLD) END,
        CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN pg_catalog.to_jsonb(NEW) END
    );

    RETURN NULL;
END;
$$;

REVOKE EXECUTE ON FUNCTION audit.log_change() FROM PUBLIC, anon, authenticated, service_role;


CREATE TRIGGER audit_profiles
    AFTER INSERT OR UPDATE OR DELETE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION audit.log_change();


CREATE TRIGGER audit_profile_funds
    AFTER INSERT OR UPDATE OR DELETE ON public.profile_funds
    FOR EACH ROW EXECUTE FUNCTION audit.log_change();

CREATE TRIGGER audit_divisions
    AFTER INSERT OR UPDATE OR DELETE ON public.divisions
    FOR EACH ROW EXECUTE FUNCTION audit.log_change();

CREATE TRIGGER audit_funds
    AFTER INSERT OR UPDATE OR DELETE ON public.funds
    FOR EACH ROW EXECUTE FUNCTION audit.log_change();

CREATE TRIGGER audit_settings
    AFTER INSERT OR UPDATE OR DELETE ON public.settings
    FOR EACH ROW EXECUTE FUNCTION audit.log_change();


REVOKE ALL ON TABLE public.divisions, public.funds, public.settings
    FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.divisions, public.funds, public.settings
    TO authenticated;

CREATE POLICY "divisions: active staff read"
    ON public.divisions FOR SELECT TO authenticated
    USING (
        public.mfa_ok()
        AND public.current_app_role() IS NOT NULL
    );

CREATE POLICY "funds: active staff read"
    ON public.funds FOR SELECT TO authenticated
    USING (
        public.mfa_ok()
        AND public.current_app_role() IS NOT NULL
    );

CREATE POLICY "settings: admins read"
    ON public.settings FOR SELECT TO authenticated
    USING (
        public.mfa_ok()
        AND public.is_role('admin')
    );

REVOKE ALL ON TABLE public.profiles, public.profile_funds
    FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.profiles, public.profile_funds
    TO authenticated;

CREATE POLICY "profiles: active staff read own profile"
    ON public.profiles FOR SELECT TO authenticated
    USING (
        public.mfa_ok()
        AND active
        AND user_id = (SELECT auth.uid())
    );

CREATE POLICY "profiles: admins read all profiles"
    ON public.profiles FOR SELECT TO authenticated
    USING (
        public.mfa_ok()
        AND public.is_role('admin')
    );

CREATE POLICY "profile_funds: subject clerks read own assignments"
    ON public.profile_funds FOR SELECT TO authenticated
    USING (
        public.mfa_ok()
        AND public.is_role('subject_clerk')
        AND user_id = (SELECT auth.uid())
    );

CREATE POLICY "profile_funds: admins read all assignments"
    ON public.profile_funds FOR SELECT TO authenticated
    USING (
        public.mfa_ok()
        AND public.is_role('admin')
    );


ALTER TABLE public.profiles
    DROP CONSTRAINT profile_office_division_check,
    ADD CONSTRAINT profile_office_division_check CHECK (
        (office = 'HO' AND division_id IS NULL)
        OR (office = 'DE' AND division_id IS NOT NULL)
    );
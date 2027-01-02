CREATE TABLE public.sections (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE CHECK (code IN ('E', 'H', 'O')),
    name text NOT NULL UNIQUE CHECK (char_length(btrim(name)) BETWEEN 1 AND 160)
);

CREATE TABLE public.institutes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL UNIQUE CHECK (code ~ '^[A-Za-z]{2,16}$'),
    name text NOT NULL UNIQUE CHECK (char_length(btrim(name)) BETWEEN 1 AND 160)
);

CREATE TABLE public.programs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL UNIQUE CHECK (char_length(btrim(name)) BETWEEN 1 AND 160)
);

CREATE TABLE public.district_secretariats (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 160),
    division_id uuid NOT NULL REFERENCES public.divisions(id),
    UNIQUE (division_id, name)
);

INSERT INTO public.sections (code, name) VALUES
    ('E', 'Education'),
    ('H', 'Health'),
    ('O', 'Other Department');

INSERT INTO public.institutes (code, name) VALUES
    ('CM', 'Chief Ministry'),
    ('PED', 'Provincial Education Department'),
    ('MOE', 'Ministry of Education'),
    ('DoSD', 'Department of Sports Development');

ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institutes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.district_secretariats ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
    public.sections,
    public.institutes,
    public.programs,
    public.district_secretariats
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.sections,
    public.institutes,
    public.programs,
    public.district_secretariats
TO authenticated;

CREATE POLICY "sections: active staff read"
    ON public.sections FOR SELECT TO authenticated
    USING (public.mfa_ok() AND public.current_app_role() IS NOT NULL);
CREATE POLICY "sections: admins insert"
    ON public.sections FOR INSERT TO authenticated
    WITH CHECK (public.mfa_ok() AND public.is_role('admin'));
CREATE POLICY "sections: admins update"
    ON public.sections FOR UPDATE TO authenticated
    USING (public.mfa_ok() AND public.is_role('admin'))
    WITH CHECK (public.mfa_ok() AND public.is_role('admin'));
CREATE POLICY "sections: admins delete"
    ON public.sections FOR DELETE TO authenticated
    USING (public.mfa_ok() AND public.is_role('admin'));

CREATE POLICY "institutes: active staff read"
    ON public.institutes FOR SELECT TO authenticated
    USING (public.mfa_ok() AND public.current_app_role() IS NOT NULL);
CREATE POLICY "institutes: admins insert"
    ON public.institutes FOR INSERT TO authenticated
    WITH CHECK (public.mfa_ok() AND public.is_role('admin'));
CREATE POLICY "institutes: admins update"
    ON public.institutes FOR UPDATE TO authenticated
    USING (public.mfa_ok() AND public.is_role('admin'))
    WITH CHECK (public.mfa_ok() AND public.is_role('admin'));
CREATE POLICY "institutes: admins delete"
    ON public.institutes FOR DELETE TO authenticated
    USING (public.mfa_ok() AND public.is_role('admin'));

CREATE POLICY "programs: active staff read"
    ON public.programs FOR SELECT TO authenticated
    USING (public.mfa_ok() AND public.current_app_role() IS NOT NULL);
CREATE POLICY "programs: admins insert"
    ON public.programs FOR INSERT TO authenticated
    WITH CHECK (public.mfa_ok() AND public.is_role('admin'));
CREATE POLICY "programs: admins update"
    ON public.programs FOR UPDATE TO authenticated
    USING (public.mfa_ok() AND public.is_role('admin'))
    WITH CHECK (public.mfa_ok() AND public.is_role('admin'));
CREATE POLICY "programs: admins delete"
    ON public.programs FOR DELETE TO authenticated
    USING (public.mfa_ok() AND public.is_role('admin'));

CREATE POLICY "district_secretariats: active staff read"
    ON public.district_secretariats FOR SELECT TO authenticated
    USING (public.mfa_ok() AND public.current_app_role() IS NOT NULL);
CREATE POLICY "district_secretariats: admins insert"
    ON public.district_secretariats FOR INSERT TO authenticated
    WITH CHECK (public.mfa_ok() AND public.is_role('admin'));
CREATE POLICY "district_secretariats: admins update"
    ON public.district_secretariats FOR UPDATE TO authenticated
    USING (public.mfa_ok() AND public.is_role('admin'))
    WITH CHECK (public.mfa_ok() AND public.is_role('admin'));
CREATE POLICY "district_secretariats: admins delete"
    ON public.district_secretariats FOR DELETE TO authenticated
    USING (public.mfa_ok() AND public.is_role('admin'));

CREATE TRIGGER audit_sections
    AFTER INSERT OR UPDATE OR DELETE ON public.sections
    FOR EACH ROW EXECUTE FUNCTION audit.log_change();
CREATE TRIGGER audit_institutes
    AFTER INSERT OR UPDATE OR DELETE ON public.institutes
    FOR EACH ROW EXECUTE FUNCTION audit.log_change();
CREATE TRIGGER audit_programs
    AFTER INSERT OR UPDATE OR DELETE ON public.programs
    FOR EACH ROW EXECUTE FUNCTION audit.log_change();
CREATE TRIGGER audit_district_secretariats
    AFTER INSERT OR UPDATE OR DELETE ON public.district_secretariats
    FOR EACH ROW EXECUTE FUNCTION audit.log_change();

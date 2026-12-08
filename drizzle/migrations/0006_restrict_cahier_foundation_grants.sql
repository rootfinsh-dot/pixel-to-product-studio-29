REVOKE ALL ON public.normative_references FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.normative_references TO authenticated;
GRANT ALL ON public.normative_references TO service_role;
REVOKE ALL ON public.cahier_versions FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.cahier_versions TO authenticated;
GRANT ALL ON public.cahier_versions TO service_role;
REVOKE ALL ON public.ai_usage FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.ai_usage TO service_role;

COMMENT ON TABLE public.ai_usage IS 'Private server-managed monthly AI analysis counters; client roles have no direct table privileges.';
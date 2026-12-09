CREATE TABLE public.ai_usage (
  user_id UUID NOT NULL,
  period_start DATE NOT NULL,
  analysis_count INTEGER NOT NULL DEFAULT 0 CHECK (analysis_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, period_start)
);

GRANT ALL ON public.ai_usage TO service_role;

ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.ai_usage IS 'Private server-managed monthly AI analysis counters; no direct client access.';

CREATE OR REPLACE FUNCTION public.consume_ai_analysis(p_user_id UUID, p_limit INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_period DATE := date_trunc('month', timezone('UTC', now()))::date;
  v_count INTEGER;
BEGIN
  IF p_user_id IS NULL OR (p_limit IS NOT NULL AND p_limit < 0) THEN
    RAISE EXCEPTION 'Invalid AI usage arguments';
  END IF;

  INSERT INTO public.ai_usage (user_id, period_start, analysis_count, updated_at)
  VALUES (p_user_id, v_period, 1, now())
  ON CONFLICT (user_id, period_start) DO UPDATE
    SET analysis_count = public.ai_usage.analysis_count + 1,
        updated_at = now()
    WHERE p_limit IS NULL OR public.ai_usage.analysis_count < p_limit
  RETURNING analysis_count INTO v_count;

  RETURN v_count IS NOT NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_ai_analysis(UUID, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_ai_analysis(UUID, INTEGER) TO service_role;

COMMENT ON FUNCTION public.consume_ai_analysis(UUID, INTEGER) IS 'Server-only atomic monthly AI allowance consumption; NULL limit means unlimited.';
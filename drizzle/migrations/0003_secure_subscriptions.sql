GRANT SELECT ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own subscriptions" ON public.subscriptions FOR SELECT TO authenticated USING (user_id = auth.uid());

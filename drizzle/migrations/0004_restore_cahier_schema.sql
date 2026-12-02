CREATE TABLE public.cahiers_decharges (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
 project_id uuid NOT NULL, user_id uuid NOT NULL, source_document_id uuid,
 title text NOT NULL, summary text, general_information text, objectives text, scope text,
 functional_requirements text, technical_requirements text, constraints text, timeline text,
 deliverables text, analysis_status text DEFAULT 'pending',
 created_at timestamp DEFAULT now() NOT NULL, updated_at timestamp DEFAULT now() NOT NULL
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cahiers_decharges TO authenticated;
GRANT ALL ON public.cahiers_decharges TO service_role;
ALTER TABLE public.cahiers_decharges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own project specifications" ON public.cahiers_decharges FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.user_id = auth.uid()));
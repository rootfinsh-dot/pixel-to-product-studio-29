-- Preserve each logical document in an owner-scoped group and keep every uploaded revision.
CREATE TABLE public.document_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.document_groups TO authenticated;
GRANT ALL ON public.document_groups TO service_role;
ALTER TABLE public.document_groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read own document groups" ON public.document_groups FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "create own document groups" ON public.document_groups FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND EXISTS (
    SELECT 1 FROM public.projects p WHERE p.id = project_id AND p.user_id = auth.uid()
  ));
ALTER TABLE public.documents ADD COLUMN version_group_id uuid;
ALTER TABLE public.documents ADD COLUMN version_number integer;
INSERT INTO public.document_groups (id, project_id, user_id, created_at)
SELECT id, project_id, user_id, created_at FROM public.documents;
UPDATE public.documents SET version_group_id = id, version_number = 1;
ALTER TABLE public.documents ALTER COLUMN version_group_id SET NOT NULL;
ALTER TABLE public.documents ALTER COLUMN version_number SET DEFAULT 1;
ALTER TABLE public.documents ALTER COLUMN version_number SET NOT NULL;
ALTER TABLE public.documents ADD CONSTRAINT documents_version_group_fkey
  FOREIGN KEY (version_group_id) REFERENCES public.document_groups(id) ON DELETE CASCADE;
ALTER TABLE public.documents ADD CONSTRAINT documents_version_number_positive CHECK (version_number > 0);
CREATE POLICY "delete empty document groups" ON public.document_groups FOR DELETE TO authenticated
  USING (user_id = auth.uid() AND NOT EXISTS (
    SELECT 1 FROM public.documents d WHERE d.version_group_id = document_groups.id
  ));
CREATE UNIQUE INDEX documents_group_version_unique ON public.documents(version_group_id, version_number);
CREATE INDEX documents_version_group_idx ON public.documents(version_group_id);

CREATE FUNCTION public.validate_document_version_group() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF auth.role() <> 'service_role' AND NOT EXISTS (
    SELECT 1 FROM public.document_groups g
    WHERE g.id = NEW.version_group_id
      AND g.project_id = NEW.project_id
      AND g.user_id = auth.uid()
      AND NEW.user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Document version group must belong to the signed-in user and project';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER validate_document_version_group
  BEFORE INSERT OR UPDATE OF version_group_id, project_id, user_id ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.validate_document_version_group();

COMMENT ON TABLE public.document_groups IS 'Owner-scoped logical documents; each stored document row is one immutable uploaded version.';

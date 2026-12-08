ALTER TABLE public.cahiers_decharges
 ADD COLUMN domain text,
 ADD COLUMN country_code text,
 ADD COLUMN language text NOT NULL DEFAULT 'fr',
 ADD COLUMN document_status text NOT NULL DEFAULT 'draft',
 ADD COLUMN project_inputs jsonb NOT NULL DEFAULT '{}'::jsonb,
 ADD COLUMN structured_parts jsonb NOT NULL DEFAULT '{}'::jsonb,
 ADD COLUMN normative_matrix jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.cahiers_decharges
 ADD CONSTRAINT cahier_domain_valid CHECK (domain IS NULL OR domain IN ('batiment','travaux_publics','ferroviaire')),
 ADD CONSTRAINT cahier_country_valid CHECK (country_code IS NULL OR country_code ~ '^[A-Z]{2}$'),
 ADD CONSTRAINT cahier_language_valid CHECK (language IN ('fr','en','ar')),
 ADD CONSTRAINT cahier_status_valid CHECK (document_status IN ('draft','reviewing','ready_for_validation')),
 ADD CONSTRAINT cahier_inputs_object CHECK (jsonb_typeof(project_inputs) = 'object'),
 ADD CONSTRAINT cahier_parts_object CHECK (jsonb_typeof(structured_parts) = 'object'),
 ADD CONSTRAINT cahier_matrix_array CHECK (jsonb_typeof(normative_matrix) = 'array');
COMMENT ON COLUMN public.cahiers_decharges.document_status IS 'Professional validation is unavailable until a verified authorization workflow is implemented; no automatic compliance claim.';
CREATE INDEX cahiers_owner_project_idx ON public.cahiers_decharges(user_id,project_id);

CREATE TABLE public.normative_references (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 reference_code text NOT NULL UNIQUE,
 title text NOT NULL,
 issuer text NOT NULL,
 domains text[] NOT NULL,
 country_codes text[] NOT NULL DEFAULT '{}',
 edition text,
 source_url text NOT NULL,
 source_note text NOT NULL,
 identity_status text NOT NULL DEFAULT 'unverified',
 validity_status text NOT NULL DEFAULT 'unknown',
 identity_checked_on date,
 validity_checked_on date,
 license_note text NOT NULL DEFAULT 'Metadata only; access to full standards may require a license.',
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (identity_status IN ('unverified','publication_confirmed')),
 CHECK (validity_status IN ('unknown','current','replaced','withdrawn')),
 CHECK (source_url ~ '^https://'),
 CHECK (identity_status <> 'publication_confirmed' OR identity_checked_on IS NOT NULL),
 CHECK (validity_status = 'unknown' OR validity_checked_on IS NOT NULL)
);
GRANT SELECT ON public.normative_references TO authenticated;
GRANT ALL ON public.normative_references TO service_role;
ALTER TABLE public.normative_references ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed in reference reading" ON public.normative_references FOR SELECT TO authenticated USING (true);

CREATE TABLE public.cahier_versions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 cahier_id uuid NOT NULL REFERENCES public.cahiers_decharges(id) ON DELETE CASCADE,
 user_id uuid NOT NULL,
 version_number integer NOT NULL CHECK (version_number > 0),
 snapshot jsonb NOT NULL CHECK (jsonb_typeof(snapshot) = 'object'),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(cahier_id,version_number)
);
GRANT SELECT, INSERT ON public.cahier_versions TO authenticated;
GRANT ALL ON public.cahier_versions TO service_role;
ALTER TABLE public.cahier_versions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own cahier versions" ON public.cahier_versions FOR SELECT TO authenticated USING (
 user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.cahiers_decharges c JOIN public.projects p ON p.id=c.project_id WHERE c.id=cahier_id AND c.user_id=auth.uid() AND p.user_id=auth.uid())
);
CREATE POLICY "Append own cahier versions" ON public.cahier_versions FOR INSERT TO authenticated WITH CHECK (
 user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.cahiers_decharges c JOIN public.projects p ON p.id=c.project_id WHERE c.id=cahier_id AND c.user_id=auth.uid() AND p.user_id=auth.uid())
);
CREATE INDEX cahier_versions_owner_idx ON public.cahier_versions(user_id);

INSERT INTO public.normative_references (reference_code,title,issuer,domains,country_codes,edition,source_url,source_note,identity_status,identity_checked_on) VALUES
 ('EN 1990–EN 1999','EN Eurocodes','CEN — présentation par la Commission européenne (JRC)',ARRAY['batiment','travaux_publics','ferroviaire'],'{}',NULL,'https://eurocodes.jrc.ec.europa.eu/en-eurocodes','Famille de normes : sélectionner la partie, édition et annexe nationale. Cette source ne confirme pas une édition applicable.','publication_confirmed',CURRENT_DATE),
 ('INF TSI — EU 1299/2014','Infrastructure TSI','Commission européenne — présentation par ERA',ARRAY['ferroviaire'],'{}','1299/2014 — amendements à vérifier','https://www.era.europa.eu/domains/technical-specifications-interoperability/infrastructure-tsi_en','Portée européenne : vérifier le texte consolidé, les transitions et la juridiction. Aucune application automatique en Algérie.','publication_confirmed',CURRENT_DATE),
 ('DZ Loi 23-12','Loi du 5 août 2023 fixant les règles générales relatives aux marchés publics','République algérienne — Journal officiel',ARRAY['batiment','travaux_publics','ferroviaire'],ARRAY['DZ'],'2023','https://www.joradp.dz/FTP/jo-francais/2023/F2023051.pdf','Publication au JORA n°51 du 6 août 2023. Amendements, textes d’application et statut actuel à vérifier.','publication_confirmed',CURRENT_DATE),
 ('DTR BC 2.48 — RPA 2024','Règles parasismiques algériennes RPA 2024','Ministère de l’Habitat — présentation par CTC',ARRAY['batiment','travaux_publics'],ARRAY['DZ'],'2024','https://ctc-dz.org/actu-detail/27','CTC confirme l’arrêté du 24 juin 2024 et sa publication au JORA n°62 du 8 septembre 2024. Vérifier le texte officiel, la portée et les évolutions ultérieures.','publication_confirmed',CURRENT_DATE);
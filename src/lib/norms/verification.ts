import type { Tables } from "@/integrations/supabase/types";
import type { z } from "zod";
import type { normativeLink } from "../cahier-schema";

export type NormativeReference = Tables<"normative_references">;

// Publication, current edition and project applicability are independent checks.
// A catalogue entry is not permission to generate a verified normative requirement.
export function canCiteAsVerified(
  reference: NormativeReference,
  link: z.infer<typeof normativeLink>,
): boolean {
  return reference.id === link.referenceId
    && reference.identity_status === "publication_confirmed"
    && reference.identity_checked_on !== null
    && reference.validity_status === "current"
    && reference.validity_checked_on !== null
    && Boolean(reference.edition?.trim())
    && reference.source_url.startsWith("https://")
    && link.applicability === "confirmed"
    && Boolean(link.evidenceUrl?.startsWith("https://"))
    && link.reviewNote.trim().length > 0
    && link.requirementKind !== "undetermined";
}
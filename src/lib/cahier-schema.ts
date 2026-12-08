import { z } from "zod";

export const cahierDomain = z.enum(["batiment", "travaux_publics", "ferroviaire"]);
export const cahierLanguage = z.enum(["fr", "en", "ar"]);
// Validation by a qualified professional needs its own verified authorization workflow.
export const cahierStatus = z.enum(["draft", "reviewing", "ready_for_validation"]);
export const cahierPart = z.enum(["general", "administrative", "technical", "site", "quality", "annexes"]);

const suppliedText = z.string().trim().max(10000);
export const projectInputs = z.object({
  description: suppliedText.optional(),
  specialty: suppliedText.optional(),
  location: suppliedText.optional(),
  client: suppliedText.optional(),
  designer: suppliedText.optional(),
  works: suppliedText.optional(),
  performances: suppliedText.optional(),
  geotechnicalData: suppliedText.optional(),
  topographicData: suppliedText.optional(),
  quantities: suppliedText.optional(),
  materials: suppliedText.optional(),
  executionPeriod: suppliedText.optional(),
  budget: suppliedText.optional(),
  siteConstraints: suppliedText.optional(),
  safetyEnvironmentQuality: suppliedText.optional(),
  acceptanceAndWarranty: suppliedText.optional(),
  documentIds: z.array(z.string().uuid()).max(100).default([]),
}).strict();

export const cahierSection = z.object({
  content: z.string().max(200000),
  provenance: z.enum(["provided", "generated", "edited"]),
  sourceDocumentIds: z.array(z.string().uuid()).max(100).default([]),
  missingInformation: z.array(suppliedText).max(100).default([]),
}).strict();

export const normativeLink = z.object({
  referenceId: z.string().uuid(),
  part: cahierPart,
  clause: z.string().trim().min(1).max(500),
  requirementKind: z.enum(["mandatory", "contractual", "recommended", "undetermined"]),
  applicability: z.enum(["unverified", "confirmed", "not_applicable"]),
  evidenceUrl: z.string().url().startsWith("https://").nullable(),
  reviewNote: suppliedText,
}).strict().refine(
  (link) => link.applicability !== "confirmed" || (link.evidenceUrl !== null && link.reviewNote.length > 0),
  { message: "Une applicabilité confirmée nécessite une source et une justification." },
);

export const cahierSnapshot = z.object({
  title: z.string().trim().min(1).max(300),
  domain: cahierDomain,
  // Country is a jurisdiction, not a synonym for an engineering framework.
  countryCode: z.string().regex(/^[A-Z]{2}$/),
  language: cahierLanguage.default("fr"),
  status: cahierStatus.default("draft"),
  inputs: projectInputs.default({}),
  parts: z.object({
    general: cahierSection.optional(),
    administrative: cahierSection.optional(),
    technical: cahierSection.optional(),
    site: cahierSection.optional(),
    quality: cahierSection.optional(),
    annexes: cahierSection.optional(),
  }).strict().default({}),
  normativeMatrix: z.array(normativeLink).max(500).default([]),
}).strict();

export type CahierSnapshot = z.infer<typeof cahierSnapshot>;
import { describe, expect, it } from "vitest";
import { cahierSnapshot, normativeLink } from "./cahier-schema";
import { canCiteAsVerified, type NormativeReference } from "./norms/verification";

const draft = { title: "Projet de test", domain: "batiment", countryCode: "DZ" };
const reference: NormativeReference = {
  id: "00000000-0000-4000-8000-000000000001",
  reference_code: "TEST — référence fictive pour tests seulement",
  title: "Test", issuer: "Test", domains: ["batiment"], country_codes: ["DZ"],
  edition: "test", source_url: "https://example.com/test", source_note: "Test",
  identity_status: "publication_confirmed", identity_checked_on: "2026-12-08",
  validity_status: "current", validity_checked_on: "2026-12-08",
  license_note: "Test", created_at: "2026-12-08T00:00:00Z",
};
const link = normativeLink.parse({
  referenceId: reference.id, part: "technical", clause: "3.1",
  requirementKind: "contractual", applicability: "confirmed",
  evidenceUrl: "https://example.com/project", reviewNote: "Applicabilité établie pour ce projet de test.",
});

describe("Cahier engineering foundations", () => {
  it.each(["batiment", "travaux_publics", "ferroviaire"])("accepts the %s domain", (domain) => {
    expect(cahierSnapshot.parse({ ...draft, domain }).domain).toBe(domain);
  });
  it("keeps absent technical data absent instead of inventing defaults", () => {
    const parsed = cahierSnapshot.parse(draft);
    expect(parsed.inputs.materials).toBeUndefined();
    expect(parsed.inputs.budget).toBeUndefined();
    expect(parsed.parts).toEqual({});
    expect(parsed.status).toBe("draft");
  });
  it("does not accept automatic professional validation", () => {
    expect(cahierSnapshot.safeParse({ ...draft, status: "validated" }).success).toBe(false);
  });
  it("separates country from a normative framework", () => {
    expect(cahierSnapshot.safeParse({ ...draft, countryCode: "france_eurocodes" }).success).toBe(false);
  });
  it.each(["fr", "en", "ar"])("supports storing the %s document language", (language) => {
    expect(cahierSnapshot.parse({ ...draft, language }).language).toBe(language);
  });
  it("rejects confirmed applicability without evidence", () => {
    expect(normativeLink.safeParse({ ...link, evidenceUrl: null }).success).toBe(false);
    expect(normativeLink.safeParse({ ...link, reviewNote: "" }).success).toBe(false);
  });
  it("allows verification only when publication, validity and applicability are established", () => {
    expect(canCiteAsVerified(reference, link)).toBe(true);
  });
  it("never treats confirmed publication as verified current validity", () => {
    expect(canCiteAsVerified({ ...reference, validity_status: "unknown" }, link)).toBe(false);
  });
  it("rejects missing edition, wrong reference and unverified project applicability", () => {
    expect(canCiteAsVerified({ ...reference, edition: null }, link)).toBe(false);
    expect(canCiteAsVerified({ ...reference, id: "another-reference" }, link)).toBe(false);
    expect(canCiteAsVerified(reference, { ...link, applicability: "unverified" })).toBe(false);
  });
  it.each(["replaced", "withdrawn"])("excludes %s references from verified prescriptions", (validity_status) => {
    expect(canCiteAsVerified({ ...reference, validity_status }, link)).toBe(false);
  });
});
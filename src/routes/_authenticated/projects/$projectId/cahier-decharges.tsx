import { createFileRoute } from "@tanstack/react-router";
import { CahierDeCharges } from "@/components/cahier-decharges/CahierDeCharges";

export const Route = createFileRoute("/_authenticated/projects/$projectId/cahier-decharges")({
  head: () => ({
    meta: [
      { title: "Cahier des charges — BATI DOC AI" },
      { name: "description", content: "Cahier des charges du projet BTP." },
      { property: "og:title", content: "Cahier des charges — BATI DOC AI" },
      { property: "og:description", content: "Cahier des charges du projet BTP." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CahierDeCharges,
});

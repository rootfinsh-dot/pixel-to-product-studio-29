import { createFileRoute } from "@tanstack/react-router";
import { SubscriptionManager } from "@/components/subscriptions/SubscriptionManager";

export const Route = createFileRoute("/_authenticated/subscriptions")({
  head: () => ({
    meta: [
      { title: "Mes abonnements — BATI DOC AI" },
      { name: "description", content: "Gestion des abonnements BATI DOC AI." },
      { property: "og:title", content: "Mes abonnements — BATI DOC AI" },
      { property: "og:description", content: "Gestion des abonnements BATI DOC AI." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SubscriptionManager,
});

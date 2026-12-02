import { createFileRoute } from "@tanstack/react-router";
import { subscriptionInput } from "@/lib/subscription-payment";

export const Route = createFileRoute("/api/subscriptions")({
  server: { handlers: { POST: async ({ request }) => {
    const { authenticateSubscriptionRequest, createSubscription } = await import("@/lib/subscriptions.server");
    const auth = await authenticateSubscriptionRequest(request);
    if (!auth) return Response.json({ error: "Non authentifié" }, { status: 401 });
    const input = subscriptionInput.safeParse(await request.json().catch(() => null));
    if (!input.success) return Response.json({ error: "Abonnement ou moyen de paiement invalide" }, { status: 400 });
    try {
      return Response.json(await createSubscription(input.data, auth.userId, new URL(request.url).origin), { headers: { "Cache-Control": "no-store" } });
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "Impossible de créer l’abonnement" }, { status: 400 });
    }
  } } },
});

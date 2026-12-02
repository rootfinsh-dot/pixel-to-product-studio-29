import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/subscriptions/id")({
  server: { handlers: { GET: async ({ request }) => {
    const { authenticateSubscriptionRequest } = await import("@/lib/subscriptions.server");
    const auth = await authenticateSubscriptionRequest(request);
    if (!auth) return Response.json({ error: "Non authentifié" }, { status: 401 });
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return Response.json({ error: "ID manquant" }, { status: 400 });
    const { data, error } = await auth.client.from("subscriptions").select("*").eq("id", id).eq("user_id", auth.userId).maybeSingle();
    if (error) return Response.json({ error: "Impossible de récupérer l’abonnement" }, { status: 500 });
    return data ? Response.json(data, { headers: { "Cache-Control": "no-store" } }) : Response.json({ error: "Abonnement non trouvé" }, { status: 404 });
  } } },
});

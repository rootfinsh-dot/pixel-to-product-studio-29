import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/subscriptions/me")({
  server: { handlers: { GET: async ({ request }) => {
    const { authenticateSubscriptionRequest } = await import("@/lib/subscriptions.server");
    const auth = await authenticateSubscriptionRequest(request);
    if (!auth) return Response.json({ error: "Non authentifié" }, { status: 401 });
    const { data, error } = await auth.client.from("subscriptions").select("*").eq("user_id", auth.userId).order("created_at", { ascending: false });
    return error ? Response.json({ error: "Impossible de récupérer les abonnements" }, { status: 500 }) : Response.json(data, { headers: { "Cache-Control": "no-store" } });
  } } },
});

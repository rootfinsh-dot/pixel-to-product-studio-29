import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { authenticateSubscriptionRequest } from "@/lib/subscriptions.server";

export const Route = createFileRoute("/api/subscriptions/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const auth = await authenticateSubscriptionRequest(request);
        if (!auth) return Response.json({ error: "Veuillez vous reconnecter." }, { status: 401 });

        const parsedId = z.string().uuid().safeParse((params as { id: string }).id);
        if (!parsedId.success) {
          return Response.json({ error: "Identifiant d’abonnement invalide." }, { status: 400 });
        }

        const { data, error } = await auth.client
          .from("subscriptions")
          .select("*")
          .eq("id", parsedId.data)
          .eq("user_id", auth.userId)
          .maybeSingle();

        if (error) {
          return Response.json({ error: "Impossible de récupérer l’abonnement." }, { status: 500 });
        }
        if (!data) return Response.json({ error: "Abonnement non trouvé." }, { status: 404 });
        return Response.json(data);
      },
    },
  },
});

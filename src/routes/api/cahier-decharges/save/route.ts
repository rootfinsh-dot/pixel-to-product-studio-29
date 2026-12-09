import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { authenticateSubscriptionRequest } from "@/lib/subscriptions.server";

const saveSchema = z.object({ projectId: z.string().uuid(), cahierId: z.string().uuid() });

export const Route = createFileRoute("/api/cahier-decharges/save")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const auth = await authenticateSubscriptionRequest(request);
        if (!auth) return Response.json({ error: "Veuillez vous reconnecter." }, { status: 401 });

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "La demande n’est pas un JSON valide." }, { status: 400 });
        }
        const parsed = saveSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Identifiants de projet ou de cahier invalides." }, { status: 400 });
        }

        const { data: row, error } = await auth.client
          .from("cahiers_decharges")
          .update({
            project_id: parsed.data.projectId,
            updated_at: new Date().toISOString(),
          })
          .eq("id", parsed.data.cahierId)
          .eq("user_id", auth.userId)
          .select("id, project_id, analysis_status, title")
          .maybeSingle();

        if (error) {
          return Response.json(
            { error: "Impossible de sauvegarder. Réessayez plus tard." },
            { status: 500 },
          );
        }
        if (!row) return Response.json({ error: "Cahier de charges introuvable." }, { status: 404 });

        return Response.json({
          id: row.id,
          projectId: row.project_id,
          analysisStatus: row.analysis_status,
          title: row.title,
        });
      },
    },
  },
});

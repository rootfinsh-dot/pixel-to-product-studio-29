import { createFileRoute } from "@tanstack/react-router";
import { ChatRequestError, readChatBody } from "@/lib/chat-request";
import {
  analysisQuotaMessage,
  authenticateAiRequest,
  consumeAiAnalysis,
} from "@/lib/ai-access";
import { buildChatInput } from "@/lib/chat-input";

const SYSTEM = `Tu es l'Assistant IA de BATI DOC AI, expert BTP (architecture, génie civil, bureaux d'études, administration de chantier).
Tu analyses plans, PDF, devis, CCTP, métrés, permis, PV. Tu calcules surfaces et quantités en montrant tes calculs, tu extrais les informations clés, compares les documents, détectes incohérences et pièces manquantes, rédiges fiches techniques, lettres administratives et rapports.
Réponds dans la langue de l'utilisateur (français par défaut), en Markdown structuré (titres, tableaux).
Règles de citation :
- After any factual assertion, include EXACTLY one citation marker: [[source:UUID]] for text/images, or [[source:UUID:page:N]] for a PDF with a real page number N.
- NEVER invent a UUID or a page number. If no reliable page is known for a PDF, use [[source:UUID]] without :page:N.
- The UUID and document name are shown in the text block just before each PDF/image/text.
- Present citations as coming from the provided documents only — never as general knowledge.
- If information is unreadable or absent, state it clearly rather than inventing.
- Respond in the user's language (French by default), in structured Markdown (headings, tables). Cite the source document. If information is ill-readable or absent, state it clearly rather than inventing. Remember that results must be verified by a qualified professional when they involve safety or regulations.`;
Rappelle que les résultats doivent être vérifiés par un professionnel qualifié lorsqu'ils engagent la sécurité ou la réglementation.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const userId = await authenticateAiRequest(request);
        if (!userId)
          return Response.json({ error: "Veuillez vous reconnecter." }, { status: 401 });
        let body;
        try {
          body = await readChatBody(request);
        } catch (e) {
          if (e instanceof ChatRequestError)
            return Response.json({ error: e.message }, { status: e.status });
          return Response.json({ error: "La demande n’a pas pu être lue." }, { status: 400 });
        }
        const { messages, docs, project } = body;
        let allowance;
        try {
          allowance = await consumeAiAnalysis(userId);
        } catch {
          return Response.json(
            { error: "Impossible de vérifier votre quota d’analyses. Réessayez." },
            { status: 503 },
          );
        }
        if (!allowance.allowed) {
          return Response.json(
            { error: analysisQuotaMessage(allowance.plan, allowance.limit) },
            { status: 402 },
          );
        }
        const apiKey = process.env["LOVABLE_API_KEY"];
        if (!apiKey) return Response.json({ error: "Service IA non configuré." }, { status: 500 });

        const docParts: Record<string, unknown>[] = [];
        for (const d of docs) {
          const hasId = !!d.id;
          if (d.dataUrl && d.mime.startsWith("image/")) {
            const imageHeader = hasId
              ? `Document « ${d.name} » (${d.kind}) — image ci-dessous : [ID: ${d.id}]`
              : `Document « ${d.name} » (${d.kind}) — image ci-dessous :`;
            docParts.push({ type: "input_text", text: imageHeader });
            docParts.push({ type: "input_image", image_url: d.dataUrl });
          } else if (d.dataUrl && d.mime === "application/pdf") {
            const pdfHeader = hasId
              ? `Document « ${d.name} » (${d.kind}) — [ID: ${d.id}]`
              : `Document « ${d.name} » (${d.kind}) —`;
            docParts.push({ type: "input_text", text: pdfHeader });
            docParts.push({ type: "input_file", filename: d.name, file_data: d.dataUrl });
          } else if (d.text) {
            const textBody = hasId
              ? `Document « ${d.name} » (${d.kind}) :\n${d.text.slice(0, 60000)}`
              : `Document « ${d.name} » (${d.kind}) :\n${d.text.slice(0, 60000)}`;
            docParts.push({
              type: "input_text",
              text: textBody,
            });
          }
        }

        const input = buildChatInput(SYSTEM, project, messages, docParts);

        try {
          const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
            method: "POST",
            signal: request.signal,
            headers: {
              "Content-Type": "application/json",
              "Lovable-API-Key": apiKey,
              "X-Lovable-AIG-SDK": "fetch",
            },
            body: JSON.stringify({
              model: "openai/gpt-6-astra",
              input,
              stream: true,
              store: false,
              reasoning: { effort: "low", summary: "auto" },
              include: ["reasoning.encrypted_content"],
            }),
          });
          if (!res.ok || !res.body) {
            const t = await res.text().catch(() => "");
            let msg = "Le service IA a renvoyé une erreur.";
            if (res.status === 429) msg = "Trop de demandes, réessayez dans un instant.";
            else if (res.status === 402) msg = "Crédits IA épuisés pour cet espace de travail.";
            else {
              try {
                const j = JSON.parse(t);
                msg = j?.error?.message ?? j?.message ?? msg;
              } catch {
                /* keep default */
              }
            }
            return Response.json({ error: msg }, { status: res.status || 500 });
          }
          return new Response(res.body, {
            headers: {
              "Content-Type": "text/event-stream",
              "Cache-Control": "no-cache, no-transform",
            },
          });
        } catch (e) {
          if (request.signal.aborted) return new Response(null, { status: 499 });
          throw e;
        }
      },
    },
  },
});

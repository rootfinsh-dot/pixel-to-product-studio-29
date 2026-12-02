import { createFileRoute } from "@tanstack/react-router";

// A browser return is not proof of payment: never modify subscriptions here.
export const Route = createFileRoute("/api/subscriptions/success")({
  server: { handlers: { GET: async ({ request }) => Response.redirect(new URL("/pricing?payment=returned", request.url).href, 302) } },
});

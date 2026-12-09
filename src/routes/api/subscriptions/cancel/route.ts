import { createFileRoute } from "@tanstack/react-router";
import { paymentReturnRedirect } from "@/lib/subscription-payment";

export const Route = createFileRoute("/api/subscriptions/cancel")({
  server: {
    handlers: {
      GET: ({ request }) => paymentReturnRedirect(request.url, "cancelled"),
    },
  },
});

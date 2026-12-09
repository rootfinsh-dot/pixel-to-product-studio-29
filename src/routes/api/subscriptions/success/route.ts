import { createFileRoute } from "@tanstack/react-router";
import { paymentReturnRedirect } from "@/lib/subscription-payment";

export const Route = createFileRoute("/api/subscriptions/success")({
  server: {
    handlers: {
      GET: ({ request }) => paymentReturnRedirect(request.url, "returned"),
    },
  },
});

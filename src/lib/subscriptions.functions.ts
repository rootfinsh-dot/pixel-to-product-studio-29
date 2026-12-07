import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { subscriptionInput } from "./subscription-payment";

export const subscribe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => subscriptionInput.parse(input))
  .handler(async ({ data, context }) => {
    const { createSubscription } = await import("./subscriptions.server");
    try {
      return {
        result: await createSubscription(data, context.userId, new URL(getRequest().url).origin),
        error: null,
      };
    } catch (error) {
      return {
        result: null,
        error: error instanceof Error ? error.message : "Impossible de créer l’abonnement.",
      };
    }
  });

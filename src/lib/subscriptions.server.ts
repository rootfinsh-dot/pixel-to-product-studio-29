import type { SubscriptionInput } from "./subscription-payment";
import { approvedPaymentOrigin, paypalCheckout } from "./subscription-payment";

export async function createSubscription(input: SubscriptionInput, userId: string, origin: string) {
  if (input.plan !== "free" && input.paymentProvider === "redotpay") {
    throw new Error(
      "Le paiement automatique RedotPay n’est pas configuré. Aucun paiement n’a été lancé.",
    );
  }
  // Reject unapproved request hosts before creating any pending payment.
  if (input.plan !== "free") approvedPaymentOrigin(origin);
  const email = process.env["PAYPAL_EMAIL"];
  if (input.plan !== "free" && !email)
    throw new Error("Le paiement PayPal n’est pas encore configuré.");
  // Only this verified server operation can create an entitlement or pending payment.
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  if (input.plan === "free") {
    const { data: existing, error } = await supabaseAdmin
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .eq("plan", "free")
      .eq("status", "active")
      .limit(1)
      .maybeSingle();
    if (error) throw new Error("Impossible de vérifier votre abonnement.");
    if (existing) return { subscription: existing, checkoutUrl: null };
  }
  const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .insert({
      user_id: userId,
      plan: input.plan,
      payment_provider: input.paymentProvider,
      status: input.plan === "free" ? "active" : "pending",
      ends_at: new Date(Date.now() + 30 * 86400000).toISOString(),
    })
    .select()
    .single();
  if (error || !data) throw new Error("Impossible de créer l’abonnement.");
  return {
    subscription: data,
    checkoutUrl: input.plan === "free" ? null : paypalCheckout(input, email ?? "", origin, data.id),
  };
}

export async function authenticateSubscriptionRequest(request: Request) {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: header } },
  });
  const { data, error } = await client.auth.getUser(header.slice(7));
  return error || !data.user ? null : { client, userId: data.user.id };
}

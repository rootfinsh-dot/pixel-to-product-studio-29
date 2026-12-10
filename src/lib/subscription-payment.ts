import { z } from "zod";

export const subscriptionInput = z.object({
  plan: z.enum(["free", "basic", "pro", "enterprise"]),
  paymentProvider: z.enum(["paypal", "redotpay"]),
});
export type SubscriptionInput = z.infer<typeof subscriptionInput>;
const amounts = { free: "0.00", basic: "9.99", pro: "24.99", enterprise: "49.99" };

export const PAYMENT_APP_ORIGIN = "https://pixel-to-product-studio-29.lovable.app";
const paymentOrigins = new Set([
  PAYMENT_APP_ORIGIN,
  "https://id-preview--a679fc34-d973-40a4-9899-189061cee430.lovable.app",
  "http://localhost:8080",
]);

export function approvedPaymentOrigin(value: string) {
  // Exact origins only: no wildcard hosts, credentials, paths or forwarded headers.
  if (!paymentOrigins.has(value)) {
    throw new Error("Adresse de retour du paiement non autorisée. Utilisez le site BATI DOC AI.");
  }
  return value;
}

export function paypalCheckout(
  input: SubscriptionInput,
  email: string,
  origin: string,
  id: string,
) {
  const returnOrigin = approvedPaymentOrigin(origin);
  const params = new URLSearchParams({
    cmd: "_xclick",
    business: email,
    item_name: `Abonnement ${input.plan}`,
    currency_code: "EUR",
    amount: amounts[input.plan],
    no_shipping: "1",
    no_note: "1",
    custom: id,
    return: `${returnOrigin}/pricing?payment=returned`,
    cancel_return: `${returnOrigin}/pricing?payment=cancelled`,
  });
  return `https://www.paypal.com/cgi-bin/webscr?${params}`;
}

export function paymentReturnRedirect(requestUrl: string, outcome: "returned" | "cancelled") {
  const { origin } = new URL(requestUrl);
  // A browser return is navigation only, never proof of payment or cancellation.
  return Response.redirect(`${origin}/pricing?payment=${outcome}`, 302);
}

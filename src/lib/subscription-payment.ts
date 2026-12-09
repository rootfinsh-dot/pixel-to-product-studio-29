import { z } from "zod";

export const subscriptionInput = z.object({
  plan: z.enum(["free", "basic", "pro", "enterprise"]),
  paymentProvider: z.enum(["paypal", "redotpay"]),
});
export type SubscriptionInput = z.infer<typeof subscriptionInput>;
const amounts = { free: "0.00", basic: "9.99", pro: "24.99", enterprise: "49.99" };

export function paypalCheckout(
  input: SubscriptionInput,
  email: string,
  origin: string,
  id: string,
) {
  const params = new URLSearchParams({
    cmd: "_xclick",
    business: email,
    item_name: `Abonnement ${input.plan}`,
    currency_code: "EUR",
    amount: amounts[input.plan],
    no_shipping: "1",
    no_note: "1",
    custom: id,
    return: `${origin}/pricing?payment=returned`,
    cancel_return: `${origin}/pricing?payment=cancelled`,
  });
  return `https://www.paypal.com/cgi-bin/webscr?${params}`;
}

export function paymentReturnRedirect(requestUrl: string, outcome: "returned" | "cancelled") {
  const { origin } = new URL(requestUrl);
  // A browser return is navigation only, never proof of payment or cancellation.
  return Response.redirect(`${origin}/pricing?payment=${outcome}`, 302);
}

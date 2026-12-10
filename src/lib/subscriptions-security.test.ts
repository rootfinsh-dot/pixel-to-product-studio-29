import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSubscription } from "./subscriptions.server";
import { PAYMENT_APP_ORIGIN } from "./subscription-payment";

const insert = vi.fn();
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ insert }) },
}));

describe("Subscription security", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.unstubAllEnvs());

  it("returns only PayPal checkout with approved destinations for a pending payment", async () => {
    vi.stubEnv("PAYPAL_EMAIL", "merchant@example.com");
    insert.mockReturnValue({ select: () => ({ single: async () => ({
      data: { id: "payment-123", status: "pending" }, error: null,
    }) }) });
    const result = await createSubscription(
      { plan: "basic", paymentProvider: "paypal" }, "owner", PAYMENT_APP_ORIGIN,
    );
    expect(insert).toHaveBeenCalledWith(expect.objectContaining({
      user_id: "owner", status: "pending", plan: "basic",
    }));
    expect(result.checkoutUrl).not.toBeNull();
    const checkout = new URL(result.checkoutUrl!);
    expect(checkout.origin).toBe("https://www.paypal.com");
    expect(checkout.searchParams.get("return")).toBe(`${PAYMENT_APP_ORIGIN}/pricing?payment=returned`);
    expect(checkout.searchParams.get("cancel_return")).toBe(`${PAYMENT_APP_ORIGIN}/pricing?payment=cancelled`);
  });

  it.each(["https://attacker.example", "https://another-project.lovable.app"])(
    "rejects a caller-controlled host before creating a payment: %s", async (origin) => {
      await expect(createSubscription(
        { plan: "basic", paymentProvider: "paypal" }, "owner", origin,
      )).rejects.toThrow("Adresse de retour du paiement non autorisée");
      expect(insert).not.toHaveBeenCalled();
    },
  );
  it("does not treat a RedotPay UID as merchant credentials or create a paid subscription", async () => {
    await expect(
      createSubscription(
        { plan: "basic", paymentProvider: "redotpay" },
        "owner",
        "https://example.com",
      ),
    ).rejects.toThrow("RedotPay n’est pas configuré");
    expect(insert).not.toHaveBeenCalled();
  });
});

import { describe, expect, it, vi } from "vitest";
import { createSubscription } from "./subscriptions.server";

const insert = vi.fn();
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: () => ({ insert }) },
}));

describe("Subscription security", () => {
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

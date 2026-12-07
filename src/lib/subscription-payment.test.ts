import { describe, expect, it } from "vitest";
import { paypalCheckout, subscriptionInput } from "./subscription-payment";

describe("Subscription payments", () => {
  it.each([
    ["basic", "9.99"],
    ["pro", "24.99"],
    ["enterprise", "49.99"],
  ] as const)("charges %s in euros, not cents", (plan, amount) => {
    const url = new URL(
      paypalCheckout(
        { plan, paymentProvider: "paypal" },
        "merchant@example.com",
        "https://example.com",
        "123",
      ),
    );
    expect(url.searchParams.get("amount")).toBe(amount);
    expect(url.searchParams.get("currency_code")).toBe("EUR");
  });
  it("rejects invalid plans and payment providers", () => {
    expect(subscriptionInput.safeParse({ plan: "admin", paymentProvider: "paypal" }).success).toBe(
      false,
    );
    expect(subscriptionInput.safeParse({ plan: "basic", paymentProvider: "unknown" }).success).toBe(
      false,
    );
  });
  it("returns to pricing without an activation URL", () => {
    const url = new URL(
      paypalCheckout(
        { plan: "basic", paymentProvider: "paypal" },
        "merchant@example.com",
        "https://example.com",
        "123",
      ),
    );
    expect(url.searchParams.get("return")).toBe("https://example.com/pricing?payment=returned");
  });
});

import { describe, expect, it } from "vitest";
import { PAYMENT_APP_ORIGIN, paymentReturnRedirect, paypalCheckout, subscriptionInput } from "./subscription-payment";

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
        PAYMENT_APP_ORIGIN,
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
        PAYMENT_APP_ORIGIN,
        "123",
      ),
    );
    expect(url.searchParams.get("return")).toBe(`${PAYMENT_APP_ORIGIN}/pricing?payment=returned`);
  });

  it.each([
    PAYMENT_APP_ORIGIN,
    "https://id-preview--a679fc34-d973-40a4-9899-189061cee430.lovable.app",
    "http://localhost:8080",
  ])("keeps both PayPal returns on the approved origin %s", (origin) => {
    const checkout = new URL(paypalCheckout(
      { plan: "basic", paymentProvider: "paypal" }, "merchant@example.com", origin, "123",
    ));
    expect(checkout.origin).toBe("https://www.paypal.com");
    expect(checkout.pathname).toBe("/cgi-bin/webscr");
    expect(checkout.searchParams.get("return")).toBe(`${origin}/pricing?payment=returned`);
    expect(checkout.searchParams.get("cancel_return")).toBe(`${origin}/pricing?payment=cancelled`);
  });

  it.each([
    "https://attacker.example",
    `${PAYMENT_APP_ORIGIN}.attacker.example`,
    "https://pixel-to-product-studio-29.lovable.app@attacker.example",
    "https://attacker.example@pixel-to-product-studio-29.lovable.app",
    "https://another-project.lovable.app",
    "https://id-preview--another-project.lovable.app",
    "http://pixel-to-product-studio-29.lovable.app",
    `${PAYMENT_APP_ORIGIN}:8443`,
    `${PAYMENT_APP_ORIGIN}/redirect`,
    `${PAYMENT_APP_ORIGIN}?next=https://attacker.example`,
    "//attacker.example",
    "not-a-url",
  ])("rejects unapproved PayPal destinations: %s", (origin) => {
    expect(() => paypalCheckout(
      { plan: "basic", paymentProvider: "paypal" }, "merchant@example.com", origin, "123",
    )).toThrow("Adresse de retour du paiement non autorisée");
  });

  it.each(["returned", "cancelled"] as const)(
    "treats a %s browser return as navigation only",
    (outcome) => {
      const response = paymentReturnRedirect(
        `https://example.com/api/subscriptions/return?subscriptionId=another-user&paymentId=forged`,
        outcome,
      );
      expect(response.status).toBe(302);
      expect(response.headers.get("location")).toBe(
        `https://example.com/pricing?payment=${outcome}`,
      );
    },
  );
});

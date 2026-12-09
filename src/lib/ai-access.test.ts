// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  analysisPlanForSubscriptions,
  analysisQuotaMessage,
  consumeAiAnalysis,
} from "./ai-access";

let subscriptions: { plan: string; status: string; ends_at: string }[] = [];
let usageAllowed = true;
const rpc = vi.fn(() => Promise.resolve({ data: usageAllowed, error: null }));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => ({
      select: () => ({
        eq: () => Promise.resolve({ data: subscriptions, error: null }),
      }),
    }),
    rpc,
  },
}));

const active = { status: "active", ends_at: "2099-01-01T00:00:00Z" };

describe("AI analysis allowances", () => {
  beforeEach(() => {
    subscriptions = [];
    usageAllowed = true;
    rpc.mockClear();
  });

  it("defaults an account without an active paid plan to one free analysis", async () => {
    await consumeAiAnalysis("owner");
    expect(rpc).toHaveBeenCalledWith("consume_ai_analysis", { p_user_id: "owner", p_limit: 1 });
  });

  it("allows 25 monthly analyses for Basic", async () => {
    subscriptions = [{ ...active, plan: "basic" }];
    await consumeAiAnalysis("owner");
    expect(rpc).toHaveBeenCalledWith("consume_ai_analysis", { p_user_id: "owner", p_limit: 25 });
  });

  it("allows 100 monthly analyses for Pro", async () => {
    subscriptions = [{ ...active, plan: "pro" }];
    await consumeAiAnalysis("owner");
    expect(rpc).toHaveBeenCalledWith("consume_ai_analysis", { p_user_id: "owner", p_limit: 100 });
  });

  it("keeps Enterprise unlimited", async () => {
    subscriptions = [{ ...active, plan: "enterprise" }];
    const result = await consumeAiAnalysis("owner");
    expect(result).toEqual({ allowed: true, plan: "enterprise", limit: null });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("does not grant a paid allowance from an expired subscription", () => {
    expect(
      analysisPlanForSubscriptions(
        [{ plan: "pro", status: "active", ends_at: "2020-01-01T00:00:00Z" }],
        new Date("2026-01-01T00:00:00Z"),
      ),
    ).toBe("free");
  });

  it("returns the server denial when the monthly quota is reached", async () => {
    usageAllowed = false;
    const result = await consumeAiAnalysis("owner");
    expect(result.allowed).toBe(false);
    expect(analysisQuotaMessage(result.plan, result.limit)).toContain("1 analyse");
  });
});

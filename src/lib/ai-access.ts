export const ANALYSIS_LIMITS = {
  free: 1,
  basic: 25,
  pro: 100,
  enterprise: null,
} as const;

export type AnalysisPlan = keyof typeof ANALYSIS_LIMITS;

type SubscriptionAccessRow = {
  plan: string;
  status: string;
  ends_at: string;
};

export function analysisPlanForSubscriptions(
  subscriptions: readonly SubscriptionAccessRow[],
  now = new Date(),
): AnalysisPlan {
  const activePlans = new Set(
    subscriptions
      .filter((row) => row.status === "active" && Date.parse(row.ends_at) > now.getTime())
      .map((row) => row.plan),
  );
  if (activePlans.has("enterprise")) return "enterprise";
  if (activePlans.has("pro")) return "pro";
  if (activePlans.has("basic")) return "basic";
  return "free";
}

export async function authenticateAiRequest(request: Request): Promise<string | null> {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.getUser(token);
  return error || !data.user ? null : data.user.id;
}

export async function consumeAiAnalysis(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: subscriptions, error: subscriptionError } = await supabaseAdmin
    .from("subscriptions")
    .select("plan, status, ends_at")
    .eq("user_id", userId);
  if (subscriptionError) throw new Error("Impossible de vérifier votre abonnement.");

  const plan = analysisPlanForSubscriptions(subscriptions ?? []);
  const limit = ANALYSIS_LIMITS[plan];
  if (limit === null) return { allowed: true, plan, limit };

  const { data: allowed, error: usageError } = await supabaseAdmin.rpc("consume_ai_analysis", {
    p_user_id: userId,
    p_limit: limit,
  });
  if (usageError) throw new Error("Impossible de vérifier votre quota d’analyses.");
  return { allowed: allowed === true, plan, limit };
}

const planNames: Record<AnalysisPlan, string> = {
  free: "Gratuit",
  basic: "Basic",
  pro: "Pro",
  enterprise: "Entreprise",
};

export function analysisQuotaMessage(plan: AnalysisPlan, limit: number | null) {
  if (limit === null) return "Votre analyse n’a pas pu être comptabilisée. Réessayez.";
  return `Votre quota mensuel de ${limit} analyse${limit > 1 ? "s" : ""} pour l’offre ${planNames[plan]} est atteint. Choisissez une offre supérieure ou réessayez le mois prochain.`;
}

import { useServerFn } from "@tanstack/react-start";
import { subscribe } from "@/lib/subscriptions.functions";
import { subscriptionInput } from "@/lib/subscription-payment";
import { supabase } from "@/integrations/supabase/client";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Zap, DollarSign, Globe } from "lucide-react";
import { useState } from "react";
import { PLANS } from "@/components/subscriptions/Plans";

// Configuration PayPal (depuis miftah-quran)
export const PAYPAL_EMAIL = "dabalarbi@gmail.com";

// Configuration RedotPay (depuis miftah-quran)
export const REDOTPAY_CONFIG = {
  uid: "1471439889",
  surname: "larbiou",
};

// Plans disponibles
const PLANS_LIST = PLANS;

// Paiement types pour PayPal SDK
interface PayPalCreateOrderData {
  subscriptionId: string;
}

interface PayPalCreateOrderActions {
  order: {
    create: (data: PayPalCreateOrderRequest) => Promise<PayPalCreateOrderResponse>;
  };
}

interface PayPalCreateOrderRequest {
  purchase_units: Array<{
    amount: {
      value: string;
      currency: string;
    };
  }>;
  custom_id: string;
  description: string;
}

interface PayPalCreateOrderResponse {
  id: string;
}

interface PayPalOnApproveData {
  subscriptionId: string;
  orderID: string;
}

interface PayPalOnApproveActions {
  order: {
    capture: () => Promise<PayPalCaptureResponse>;
  };
}

interface PayPalCaptureResponse {
  id: string;
}

interface PayPalButtonOptions {
  createOrder?: (
    data: PayPalCreateOrderData,
    actions: PayPalCreateOrderActions,
  ) => Promise<PayPalCreateOrderResponse>;
  onApprove?: (data: PayPalOnApproveData, actions: PayPalOnApproveActions) => Promise<void>;
  onError?: (error: Error) => void;
}

interface Window {
  paypal?: {
    Button: {
      render: (container: string, options: PayPalButtonOptions) => Promise<void>;
    };
    ready: () => Promise<void>;
  };
}

export const Route = createFileRoute("/pricing")({
  component: PricingPage,
  head: () => ({
    meta: [
      { title: "Tarifs et Abonnements — BATI DOC AI" },
      { property: "og:title", content: "Tarifs et Abonnements — BATI DOC AI" },
      { property: "og:description", content: "Abonnements BATI DOC AI et options de paiement." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "description",
        content: "Choisissez votre abonnement et payez par PayPal ou RodotPay.",
      },
    ],
  }),
});

export function PricingPage() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [paymentProvider, setPaymentProvider] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const subscribeFn = useServerFn(subscribe);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const handleSubscribe = async (plan: string, provider: string) => {
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        setError("Connectez-vous pour choisir votre abonnement.");
        return;
      }
      const data = await subscribeFn({
        data: subscriptionInput.parse({ plan, paymentProvider: provider }),
      });
      if (data.error || !data.result) {
        setError(data.error ?? "Impossible de créer l’abonnement.");
      } else if (data.result.checkoutUrl) {
        window.location.assign(data.result.checkoutUrl);
      } else {
        setMessage("Votre abonnement gratuit est actif.");
      }
    } catch {
      setError("Impossible de créer l’abonnement. Vérifiez votre connexion et réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <Button asChild variant="outline">
        <Link to="/projects">Mes projets</Link>
      </Button>
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Choisissez votre abonnement</h1>
        <p className="text-muted-foreground mt-2">
          Découvrez les fonctionnalités disponibles pour chaque plan
        </p>
      </div>

      {/* Plans */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {PLANS_LIST.map((plan) => (
          <Card
            key={plan.id}
            className={`cursor-pointer transition hover:shadow-md ${
              selectedPlan === plan.id ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setSelectedPlan(selectedPlan === plan.id ? null : plan.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold">{plan.name}</span>
                <Badge variant={selectedPlan === plan.id ? "default" : "secondary"}>
                  {plan.price === 0 ? "Gratuit" : `${plan.price.toFixed(2)} €`}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Méthode de paiement */}
      {selectedPlan && (
        <Card>
          <CardHeader>
            <CardTitle>Choisissez votre méthode de paiement</CardTitle>
            <CardDescription>
              {selectedPlan === "free"
                ? "Activez votre abonnement gratuit."
                : "Choisissez comment vous souhaitez payer pour ce plan."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              {
                id: "paypal",
                name: "PayPal",
                icon: "🅿️",
                description: "Paiement sécurisé via PayPal Checkout",
              },
              {
                id: "redotpay",
                name: "RodotPay",
                icon: "💳",
                description: "Paiement via RodotPay",
                account: "1471439889 / larbiou",
              },
            ].map((provider) => (
              <Button
                key={provider.id}
                className="w-full"
                onClick={() =>
                  setPaymentProvider(paymentProvider === provider.id ? null : provider.id)
                }
                variant={paymentProvider === provider.id ? "default" : "outline"}
              >
                <span className="mr-2">{provider.icon}</span>
                {provider.name}
              </Button>
            ))}
          </CardContent>
        </Card>
      )}

      {error && (
        <div role="alert" className="text-destructive">
          {error}{" "}
          <Button asChild variant="link">
            <Link to="/auth">Connexion</Link>
          </Button>
        </div>
      )}
      {message && <p role="status">{message}</p>}
      {selectedPlan && (selectedPlan === "free" || paymentProvider) && (
        <Button
          disabled={loading}
          onClick={() => handleSubscribe(selectedPlan, paymentProvider ?? "paypal")}
        >
          {loading
            ? "Traitement…"
            : selectedPlan === "free"
              ? "Activer gratuitement"
              : "Continuer vers le paiement"}
        </Button>
      )}
      {/* Zone pour le bouton PayPal */}
      {paymentProvider === "paypal" && selectedPlan && (
        <Card>
          <CardContent className="p-6 text-center">
            <div id="paypal-button-container" className="min-h-[80px]"></div>
            <p className="text-xs text-muted-foreground mt-2">
              Vous allez être redirigé vers PayPal pour finaliser le paiement.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Instructions de paiement */}
      {selectedPlan && paymentProvider && (
        <Card>
          <CardHeader>
            <CardTitle>Instructions de paiement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {paymentProvider === "paypal" && (
              <div className="p-4 border rounded space-y-2">
                <p className="font-medium">💳 PayPal Standard</p>
                <p className="text-sm text-muted-foreground">
                  Vous serez redirigé vers PayPal pour finaliser le paiement de{" "}
                  <strong>
                    {selectedPlan === "free"
                      ? "votre abonnement gratuit"
                      : `l'abonnement ${selectedPlan}`}
                  </strong>
                  .
                </p>
                <div className="bg-muted p-3 rounded text-xs">
                  <p>
                    <strong>Email du bénéficiaire :</strong> {PAYPAL_EMAIL}
                  </p>
                </div>
              </div>
            )}

            {paymentProvider === "redotpay" && (
              <div className="p-4 border rounded space-y-2">
                <p className="font-medium">💳 RodotPay</p>
                <p className="text-sm text-muted-foreground">
                  Le paiement automatique RedotPay n’est pas encore configuré.
                </p>
                <div className="bg-muted p-3 rounded text-xs">
                  <p>
                    <strong>UID :</strong> {REDOTPAY_CONFIG.uid}
                  </p>
                  <p>
                    <strong>Surnom :</strong> {REDOTPAY_CONFIG.surname}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
